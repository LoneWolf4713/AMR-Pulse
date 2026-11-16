import StatCard from "../components/StatCard";
import WorkflowPanel from "../components/WorkflowPanel";
import SafetyPanel from "../components/SafetyPanel";

function Dashboard({ reports, onNewReport }) {
  const total = reports.length;
  const needsReview = reports.filter((r) => r.needsReview).length;
  const communities = new Set(
    reports.map((r) => r.location.trim().toUpperCase())
  ).size;

  const counts = {};
  reports.forEach((r) =>
    r.categories.forEach((c) => {
      counts[c] = (counts[c] || 0) + 1;
    })
  );
  const patterns = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">ASHA WORKER WORKSPACE</p>
          <h2>Welcome to AMR Pulse</h2>
          <p className="welcome-text">
            Record and review community medicine-use reports to identify
            possible antimicrobial misuse patterns.
          </p>
        </div>

        <button className="primary-button" onClick={onNewReport}>
          + New report
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          label="Total reports"
          value={total}
          note={total === 0 ? "No reports submitted yet" : "Saved on this device"}
        />
        <StatCard
          label="Needs review"
          value={needsReview}
          note="Human verification required"
        />
        <StatCard
          label="Communities covered"
          value={communities}
          note="Village or block codes"
        />
      </section>

      <section className="content-grid">
        <WorkflowPanel />
        <SafetyPanel />
      </section>

      <section className="panel patterns-panel">
        <p className="eyebrow">FLAGGED PATTERNS</p>
        <h3>Most common possible misuse behaviours</h3>

        {patterns.length === 0 ? (
          <p className="stat-note" style={{ marginTop: 18 }}>
            Patterns will appear here after reports are analysed.
          </p>
        ) : (
          <div className="pattern-list">
            {patterns.map(([name, count]) => (
              <div className="pattern-row" key={name}>
                <span>{name}</span>
                <div className="pattern-bar">
                  <div style={{ width: `${(count / total) * 100}%` }} />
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