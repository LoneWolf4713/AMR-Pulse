import { useState } from "react";
import { fetchFhirBundle } from "../api";
import { downloadJsonFile, splitQuoteParts } from "../utils/recordHelpers";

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

function formatValue(val) {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  return String(val);
}

function ReportRecordDetails({ record, asrMeta = null, backendOnline = false }) {
  const [fhirBundle, setFhirBundle] = useState(null);
  const [fhirOpen, setFhirOpen] = useState(false);
  const [fhirLoading, setFhirLoading] = useState(false);
  const [fhirError, setFhirError] = useState("");

  if (!record) return null;

  const vc = record.visit_context || {};
  const ev = record.reported_evidence || {};
  const audit = record.audit_trail || {};
  const term = record.terminology || {};

  const assertion = ev.assertion_status || "unmentioned";
  const reviewStatus = audit.review_status || "pending_review";
  const quoteParts = splitQuoteParts(record.transcript, audit.supporting_quote);

  async function handleFhirExport() {
    if (record._offline || !backendOnline) {
      setFhirError("HL7 FHIR R4 export requires the local AI backend server to be online.");
      return;
    }
    if (fhirBundle) {
      setFhirOpen((prev) => !prev);
      return;
    }
    setFhirLoading(true);
    setFhirError("");
    try {
      const bundle = await fetchFhirBundle(vc.signal_id);
      setFhirBundle(bundle);
      setFhirOpen(true);
    } catch (err) {
      setFhirError(err?.message || "Failed to export HL7 FHIR R4 bundle.");
    } finally {
      setFhirLoading(false);
    }
  }

  const visitFields = [
    ["Signal ID", vc.signal_id],
    ["Household Code", vc.household_code],
    ["Ward", vc.ward],
    ["Visit Week", vc.visit_week],
    ["Domain", vc.domain],
    ["Subject / Setting", vc.subject_or_setting],
  ];

  const evidenceFields = [
    ["Drug Name", ev.drug_name],
    ["Drug Class", ev.drug_class],
    ["Access Source", ev.access_source],
    ["Risk Behaviour", ev.risk_behaviour],
    ["Stated Belief", ev.stated_belief],
    ["Exposure / Disposal", ev.exposure_or_disposal_route],
    ["Event Timing", ev.event_timing],
    ["Assertion Status", ASSERTION_LABELS[assertion] || assertion],
  ];

  const auditFields = [
    ["Supporting Quote", audit.supporting_quote],
    ["Uncertainty Flag", audit.uncertainty_flag],
    ["Review Status", REVIEW_LABELS[reviewStatus] || reviewStatus],
    ["Schema Version", audit.model_schema_version],
  ];

  return (
    <div className="record-details">
      <div className="record-badges-row">
        <span className="meta-pill meta-pill-id">{vc.signal_id}</span>
        <span className={`review-badge review-${reviewStatus}`}>
          {REVIEW_LABELS[reviewStatus] || reviewStatus}
        </span>
        <span className={`assertion-badge assertion-${assertion}`}>
          Assertion: {ASSERTION_LABELS[assertion] || assertion}
        </span>
        {record.language && <span className="meta-pill">{record.language}</span>}
        {record.worker_id && <span className="meta-pill">Worker: {record.worker_id}</span>}
      </div>

      {asrMeta && (
        <div className="asr-meta-banner">
          <span className="asr-badge-title">Local ASR</span>
          <span>Model: {asrMeta.model}</span>
          <span>Lang: {asrMeta.detected_language}</span>
          <span>Duration: {Number(asrMeta.duration_s).toFixed(1)}s</span>
          <span>Latency: {Number(asrMeta.latency_s).toFixed(2)}s</span>
        </div>
      )}

      <div className="transcript-box">
        <div className="transcript-box-header">
          <span className="eyebrow" style={{ margin: 0 }}>
            TRANSCRIPT &amp; VERBATIM QUOTE GROUNDING
          </span>
          {audit.supporting_quote ? (
            <span className={quoteParts.grounded ? "ground-ok" : "ground-warn"}>
              {quoteParts.grounded ? "Verbatim quote grounded" : "Quote not found verbatim"}
            </span>
          ) : (
            <span className="ground-muted">No supporting quote</span>
          )}
        </div>
        <p className="transcript-text">
          {quoteParts.grounded ? (
            <>
              {quoteParts.before}
              <mark className="quote-highlight">{quoteParts.match}</mark>
              {quoteParts.after}
            </>
          ) : (
            record.transcript
          )}
        </p>
      </div>

      {(record.categories?.length > 0 || record.safety_flags?.length > 0) && (
        <div className="tags-section">
          {record.categories?.length > 0 && (
            <div className="tag-group">
              <span className="tag-group-label">Misuse Categories</span>
              <div className="tag-row">
                {record.categories.map((cat) => (
                  <span className="chip" key={cat}>
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {record.safety_flags?.length > 0 && (
            <div className="tag-group">
              <span className="tag-group-label">Safety &amp; Audit Flags</span>
              <div className="tag-row">
                {record.safety_flags.map((flag) => (
                  <span className="safety-flag-badge" key={flag}>
                    {flag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="terminology-section">
        <span className="tag-group-label">C4M Clinical Terminology Bindings</span>
        <div className="tag-row">
          {term.rxnorm ? (
            <span className="ontology-badge ontology-rxnorm">
              RxNorm {term.rxnorm.code}: {term.rxnorm.display}
            </span>
          ) : (
            <span className="ontology-badge ontology-muted">RxNorm: None mapped</span>
          )}

          {term.symptoms?.map((sym) => (
            <span className="ontology-group" key={sym.term}>
              {sym.snomed && (
                <span className="ontology-badge ontology-snomed">
                  SNOMED CT {sym.snomed.code}: {sym.snomed.display}
                </span>
              )}
              {sym.icd10cm && (
                <span className="ontology-badge ontology-icd">
                  ICD-10-CM {sym.icd10cm.code}: {sym.icd10cm.display}
                </span>
              )}
              {!sym.snomed && !sym.icd10cm && (
                <span className="ontology-badge ontology-muted">
                  Symptom: {sym.term}
                </span>
              )}
            </span>
          ))}

          {term.dose_unit_ucum && (
            <span className="ontology-badge ontology-ucum">
              UCUM Dose: {term.dose_unit_ucum.code} ({term.dose_unit_ucum.display})
            </span>
          )}

          {term.duration_ucum && (
            <span className="ontology-badge ontology-ucum">
              UCUM Duration: {term.duration_days ?? ""} {term.duration_ucum.code}
            </span>
          )}
        </div>
      </div>

      <div className="fields-18-container">
        <div className="field-section-card">
          <h5>Visit Context (6)</h5>
          <dl className="field-dl">
            {visitFields.map(([label, val]) => (
              <div className="field-pair" key={label}>
                <dt>{label}</dt>
                <dd>{formatValue(val)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="field-section-card">
          <h5>Reported Evidence (8)</h5>
          <dl className="field-dl">
            {evidenceFields.map(([label, val]) => (
              <div className="field-pair" key={label}>
                <dt>{label}</dt>
                <dd>{formatValue(val)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="field-section-card">
          <h5>Audit Trail (4)</h5>
          <dl className="field-dl">
            {auditFields.map(([label, val]) => (
              <div className="field-pair" key={label}>
                <dt>{label}</dt>
                <dd>{formatValue(val)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {record.reviewed_by && (
        <div className="review-meta-line">
          Reviewed by <strong>{record.reviewed_by}</strong>
          {record.reviewed_at ? ` on ${new Date(record.reviewed_at).toLocaleString()}` : ""}
          {record.review_notes ? ` — "${record.review_notes}"` : ""}
        </div>
      )}

      <div className="fhir-actions-row">
        <button
          type="button"
          className="secondary-button small-button"
          onClick={handleFhirExport}
          disabled={fhirLoading}
        >
          {fhirLoading
            ? "Loading FHIR R4..."
            : fhirBundle
              ? fhirOpen
                ? "Hide HL7 FHIR R4 JSON"
                : "View HL7 FHIR R4 JSON"
              : "Export HL7 FHIR R4 JSON"}
        </button>

        {fhirBundle && (
          <button
            type="button"
            className="secondary-button small-button"
            onClick={() =>
              downloadJsonFile(fhirBundle, `fhir-${vc.signal_id || "report"}.json`)
            }
          >
            Download FHIR .json
          </button>
        )}
      </div>

      {fhirError && <p className="inline-error">{fhirError}</p>}

      {fhirOpen && fhirBundle && (
        <pre className="fhir-json-preview">
          {JSON.stringify(fhirBundle, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default ReportRecordDetails;
