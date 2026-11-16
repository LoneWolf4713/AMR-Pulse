import { useState, useEffect } from "react";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import NewReport from "./pages/NewReport";
import { classifyReport } from "./utils/classifier";
import "./App.css";

const STORAGE_KEY = "amr-pulse-reports";

function loadReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [reports, setReports] = useState(loadReports);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // storage unavailable; keep working in memory
    }
  }, [reports]);

  function addReport(formData) {
    const { categories, needsReview } = classifyReport(formData);

    const report = {
      id: `AMP-${String(reports.length + 1).padStart(3, "0")}`,
      createdAt: new Date().toISOString(),
      ...formData,
      categories,
      needsReview,
    };

    setReports((previous) => [report, ...previous]);
    return report;
  }

  return (
    <div className="app">
      <Header />

      <main className="dashboard">
        {activePage === "dashboard" && (
          <Dashboard
            reports={reports}
            onNewReport={() => setActivePage("new-report")}
          />
        )}

        {activePage === "new-report" && (
          <NewReport
            onSubmit={addReport}
            onBack={() => setActivePage("dashboard")}
          />
        )}
      </main>
    </div>
  );
}

export default App;