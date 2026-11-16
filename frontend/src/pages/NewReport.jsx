import { useState } from "react";

const initialFormData = {
  workerId: "",
  location: "",
  subjectType: "Human",
  language: "English",
  reportText: "",
  consent: false,
};

function NewReport({ onBack }) {
  const [formData, setFormData] = useState(initialFormData);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!formData.consent) {
      alert("Please confirm that consent has been obtained.");
      return;
    }

    console.log("Report submitted:", formData);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <section className="report-page">
        <div className="success-panel">
          <div className="success-icon">✓</div>

          <p className="eyebrow">REPORT RECEIVED</p>

          <h3>Your report is ready for analysis</h3>

          <p>
            The next version will send this report to the backend for speech
            processing and possible misuse classification.
          </p>

          <button className="primary-button" onClick={onBack}>
            Return to dashboard
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="report-page">
      <div className="report-heading">
        <div>
          <p className="eyebrow">NEW COMMUNITY REPORT</p>

          <h2>Record medicine-use information</h2>

          <p className="welcome-text">
            Enter anonymized information only. This prototype does not diagnose
            or recommend treatment.
          </p>
        </div>

        <button className="secondary-button" onClick={onBack}>
          Back to dashboard
        </button>
      </div>

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            ASHA Worker ID
            <input
              name="workerId"
              value={formData.workerId}
              onChange={handleChange}
              placeholder="Example: ASHA-001"
              required
            />
          </label>

          <label>
            Village or Block Code
            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Example: BLOCK-07"
              required
            />
          </label>

          <label>
            Report relates to
            <select
              name="subjectType"
              value={formData.subjectType}
              onChange={handleChange}
            >
              <option>Human</option>
              <option>Animal</option>
            </select>
          </label>

          <label>
            Report language
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Marathi</option>
              <option>Other</option>
            </select>
          </label>
        </div>

        <label>
          Medicine-use report
          <textarea
            name="reportText"
            value={formData.reportText}
            onChange={handleChange}
            placeholder="Example: The family used leftover antibiotics for a child's cough and stopped after two days."
            rows="7"
            required
          />
        </label>

        <label className="consent-row">
          <input
            type="checkbox"
            name="consent"
            checked={formData.consent}
            onChange={handleChange}
          />

          <span>
            Consent has been obtained, and this report does not contain
            personally identifying information.
          </span>
        </label>

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onBack}>
            Cancel
          </button>

          <button type="submit" className="primary-button">
            Analyse report
          </button>
        </div>
      </form>
    </section>
  );
}

export default NewReport;
