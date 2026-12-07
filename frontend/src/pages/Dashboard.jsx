import { useState } from "react";
import ReportRecordDetails from "../components/ReportRecordDetails";
import SafetyPanel from "../components/SafetyPanel";
import StatCard from "../components/StatCard";
import WorkflowPanel from "../components/WorkflowPanel";

const QUEUE_TABS = [
  { id: "pending_review", label: "Pending Review" },
  { id: "all", label: "All Reports" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

const ASSERTION_LABELS = {
  reported: "Reported",
  denied: "Denied",
  uncertain: "Uncertain",
  unmentioned: "Unmentioned",
};

const REVIEW_LABELS = {
  pending_review: "Pending Review",
  approved: "Approved",
  rejected: "Rejected",
};

function Dashboard({
  reports,
  wardSummaries,
  backendOnline,
  loadingData,
  onNewReport,
  onReviewReport,
}) {
  const [activeTab, setActiveTab] = useState("pending_review");
  const [expandedIds, setExpandedIds] = useState({});
  const [reviewerName, setReviewerName] = useState("PHC-Reviewer-01");
  const [notesById, setNotesById] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [reviewError, setReviewError] = useState("");

  const total = reports.length;
  const pendingCount = reports.filter(
    (r) => r.audit_trail?.review_status === "pending_review"
  ).length;
  const approvedReports = reports.filter(
    (r) => r.audit_trail?.review_status === "approved"
  );
  const approvedCount = approvedReports.length;
  const communities = new Set(
    reports
      .map((r) => (r.visit_context?.ward || "").trim().toUpperCase())
      .filter(Boolean)
  ).size;

  const filteredReports = reports.filter((r) => {
    if (activeTab === "all") return true;
    return r.audit_trail?.review_status === activeTab;
  });

  // Slide 8 gating: community pattern trends reflect approved reports only.
  const patternCounts = {};
  approvedReports.forEach((r) => {
    (r.categories || []).forEach((cat) => {
      patternCounts[cat] = (patternCounts[cat] || 0) + 1;
    });
  });
  const patterns = Object.entries(patternCounts).sort((a, b) => b[1] - a[1]);

  function toggleExpand(signalId) {
    setExpandedIds((prev) => ({ ...prev, [signalId]: !prev[signalId] }));
  }

  async function handleDecision(signalId, status) {
    const reviewer = reviewerName.trim() || "PHC-Reviewer-01";
    const note = (notesById[signalId] || "").trim() || null;
    setBusyId(signalId);
    setReviewError("");
    try {
      await onReviewReport(signalId, {
        review_status: status,
        reviewed_by: reviewer,
        review_notes: note,
      });
    } catch (err) {
      setReviewError(err?.message || "Failed to update review status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">ASHA WORKER &amp; PHC REVIEW WORKSPACE</p>
          <h2>Welcome to AMR Pulse</h2>
          <p className="welcome-text">
            Capture Kannada and code-mixed community reports, inspect
            quote-grounded 18-field evidence, and gate ward surveillance metrics
            through human review.
          </p>
        </div>

        <button className="primary-button" onClick={onNewReport}>
          + New report
        </button>
      </section>

      <section className="stats-grid stats-grid-4">
        <StatCard
          label="Total reports"
          value={total}
          note={
            loadingData
              ? "Loading reports..."
              : backendOnline
                ? "Persisted in local SQLite"
                : "Saved on this device"
          }
        />
        <StatCard
          label="Pending human review"
          value={pendingCount}
          note="Excluded from ward rates until approved"
        />
        <StatCard
          label="Approved reports"
          value={approvedCount}
          note="Included in ward surveillance"
        />
        <StatCard
          label="Communities / Wards"
          value={communities}
          note="Active surveillance wards"
        />
      </section>

      <section className="panel queue-panel">
        <div className="panel-header-row">
          <div>
            <p className="eyebrow">HUMAN-IN-THE-LOOP VERIFICATION</p>
            <h3>Human Review &amp; Verification Queue</h3>
          </div>

          <div className="queue-tabs" role="tablist" aria-label="Review queue filter">
            {QUEUE_TABS.map((tab) => {
              const count =
                tab.id === "all"
                  ? reports.length
                  : reports.filter((r) => r.audit_trail?.review_status === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`tab-button ${activeTab === tab.id ? "tab-active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="reviewer-bar">
          <label className="reviewer-input-label">
            Reviewer ID
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="PHC-Reviewer-01"
            />
          </label>
          {reviewError && <p className="inline-error">{reviewError}</p>}
        </div>

        {filteredReports.length === 0 ? (
          <p className="stat-note" style={{ marginTop: 18 }}>
            No reports in this queue view. Submit a new report or switch filter tabs.
          </p>
        ) : (
          <div className="queue-list">
            {filteredReports.map((record) => {
              const vc = record.visit_context || {};
              const ev = record.reported_evidence || {};
              const audit = record.audit_trail || {};
              const signalId = vc.signal_id;
              const isExpanded = Boolean(expandedIds[signalId]);
              const assertion = ev.assertion_status || "unmentioned";
              const reviewStatus = audit.review_status || "pending_review";
              const rxnorm = record.terminology?.rxnorm;

              return (
                <article className="queue-card" key={signalId}>
                  <div className="queue-card-summary">
                    <div className="queue-card-main">
                      <div className="queue-card-top">
                        <strong className="signal-id-text">{signalId}</strong>
                        <span className={`review-badge review-${reviewStatus}`}>
                          {REVIEW_LABELS[reviewStatus] || reviewStatus}
                        </span>
                        <span className={`assertion-badge assertion-${assertion}`}>
                          {ASSERTION_LABELS[assertion] || assertion}
                        </span>
                        <span className="meta-pill">{vc.ward}</span>
                        <span className="meta-pill">{vc.domain}</span>
                        {rxnorm && (
                          <span className="ontology-badge ontology-rxnorm">
                            RxNorm {rxnorm.code}
                          </span>
                        )}
                      </div>

                      <p className="queue-card-excerpt">
                        <strong>{ev.drug_name || "No specific drug named"}</strong>
                        {" · "}
                        {audit.supporting_quote || record.transcript}
                      </p>
                    </div>

                    <div className="queue-card-actions">
                      <button
                        type="button"
                        className="secondary-button small-button"
                        onClick={() => toggleExpand(signalId)}
                      >
                        {isExpanded ? "Collapse" : "Inspect & Review"}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="queue-card-body">
                      <ReportRecordDetails
                        record={record}
                        backendOnline={backendOnline}
                      />

                      <div className="review-decision-bar">
                        <input
                          type="text"
                          className="review-note-input"
                          value={notesById[signalId] ?? record.review_notes ?? ""}
                          onChange={(e) =>
                            setNotesById((prev) => ({
                              ...prev,
                              [signalId]: e.target.value,
                            }))
                          }
                          placeholder="Optional verification note (e.g., confirmed quote & RxNorm code)"
                        />

                        <div className="review-decision-buttons">
                          <button
                            type="button"
                            className="approve-button"
                            disabled={busyId === signalId}
                            onClick={() => handleDecision(signalId, "approved")}
                          >
                            {busyId === signalId ? "Saving..." : "Approve"}
                          </button>

                          <button
                            type="button"
                            className="reject-button"
                            disabled={busyId === signalId}
                            onClick={() => handleDecision(signalId, "rejected")}
                          >
                            {busyId === signalId ? "Saving..." : "Reject"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel ward-panel">
        <div className="panel-header-row">
          <div>
            <p className="eyebrow">APPROVED-ONLY SURVEILLANCE AGGREGATION</p>
            <h3>Ward-Level Summary</h3>
          </div>
          <span className="meta-pill">Gated to human-approved reports</span>
        </div>

        {wardSummaries.length === 0 ? (
          <p className="stat-note" style={{ marginTop: 18 }}>
            Ward metrics will appear once reports are recorded.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="ward-table">
              <thead>
                <tr>
                  <th>Ward</th>
                  <th>Approved</th>
                  <th>Pending</th>
                  <th>Flagged (Approved)</th>
                  <th>Signal Rate</th>
                  <th>Drug Class Breakdown (Approved)</th>
                </tr>
              </thead>
              <tbody>
                {wardSummaries.map((row) => {
                  const signalRate =
                    row.approved_reports > 0
                      ? `${Math.round((row.flagged_count / row.approved_reports) * 100)}%`
                      : "—";
                  const drugClasses = Object.entries(row.drug_class_counts || {});
                  return (
                    <tr key={row.ward}>
                      <td>
                        <strong>{row.ward}</strong>
                      </td>
                      <td>{row.approved_reports}</td>
                      <td>{row.pending_reports}</td>
                      <td>{row.flagged_count}</td>
                      <td>{signalRate}</td>
                      <td>
                        {drugClasses.length === 0 ? (
                          <span className="stat-note">No approved signals</span>
                        ) : (
                          <div className="tag-row">
                            {drugClasses.map(([cls, cnt]) => (
                              <span className="meta-pill" key={cls}>
                                {cls}: {cnt}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="content-grid">
        <WorkflowPanel />
        <SafetyPanel />
      </section>

      <section className="panel patterns-panel">
        <p className="eyebrow">FLAGGED PATTERNS (APPROVED REPORTS)</p>
        <h3>Most common possible misuse behaviours</h3>

        {patterns.length === 0 ? (
          <p className="stat-note" style={{ marginTop: 18 }}>
            Approved misuse patterns will appear here after human verification.
          </p>
        ) : (
          <div className="pattern-list">
            {patterns.map(([name, count]) => (
              <div className="pattern-row" key={name}>
                <span>{name}</span>
                <div className="pattern-bar">
                  <div
                    style={{
                      width: `${approvedCount > 0 ? (count / approvedCount) * 100 : 0}%`,
                    }}
                  />
                </div>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default Dashboard;
