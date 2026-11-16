import StatCard from "../components/StatCard";
import WorkflowPanel from "../components/WorkflowPanel";
import SafetyPanel from "../components/SafetyPanel";

function Dashboard({ onNewReport }) {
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
          value="0"
          note="No reports submitted yet"
        />

        <StatCard
          label="Needs review"
          value="0"
          note="Human verification required"
        />

        <StatCard
          label="Communities covered"
          value="0"
          note="Village or block codes"
        />
      </section>

      <section className="content-grid">
        <WorkflowPanel />
        <SafetyPanel />
      </section>
    </>
  );
}

export default Dashboard;
