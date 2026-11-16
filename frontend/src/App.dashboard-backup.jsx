import "./App.css";

function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div>
            <h1>AMR Pulse</h1>
            <p>Community surveillance platform</p>
          </div>
        </div>

        <div className="status">
          <span className="status-dot"></span>
          Prototype mode
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">ASHA WORKER WORKSPACE</p>
            <h2>Welcome to AMR Pulse</h2>
            <p className="welcome-text">
              Record and review community medicine-use reports to identify
              possible antimicrobial misuse patterns.
            </p>
          </div>

          <button className="primary-button">+ New report</button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Total reports</p>
            <p className="stat-value">0</p>
            <p className="stat-note">No reports submitted yet</p>
          </div>

          <div className="stat-card">
            <p className="stat-label">Needs review</p>
            <p className="stat-value">0</p>
            <p className="stat-note">Human verification required</p>
          </div>

          <div className="stat-card">
            <p className="stat-label">Communities covered</p>
            <p className="stat-value">0</p>
            <p className="stat-note">Village or block codes</p>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">REPORTING WORKFLOW</p>
                <h3>Start with a community report</h3>
              </div>
            </div>

            <div className="workflow-list">
              <div className="workflow-item">
                <div className="step-number">01</div>
                <div>
                  <h4>Collect a report</h4>
                  <p>
                    Record a medicine-use observation after obtaining consent.
                  </p>
                </div>
              </div>

              <div className="workflow-item">
                <div className="step-number">02</div>
                <div>
                  <h4>Analyse possible risks</h4>
                  <p>
                    The system will classify possible misuse categories for
                    review.
                  </p>
                </div>
              </div>

              <div className="workflow-item">
                <div className="step-number">03</div>
                <div>
                  <h4>Support awareness planning</h4>
                  <p>
                    Aggregate patterns can guide community-level campaigns.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="panel safety-panel">
            <p className="eyebrow">IMPORTANT</p>
            <h3>Surveillance support, not diagnosis</h3>
            <p>
              AMR Pulse does not diagnose infections, prescribe medicines, or
              replace doctors, veterinarians, or public-health professionals.
            </p>

            <div className="safety-divider"></div>

            <p className="safety-note">
              Always obtain consent and avoid entering personally identifying
              information.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;