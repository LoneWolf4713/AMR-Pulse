import { useState } from "react";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import NewReport from "./pages/NewReport";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  function showDashboard() {
    setActivePage("dashboard");
  }

  function showNewReport() {
    setActivePage("new-report");
  }

  return (
    <div className="app">
      <Header />

      <main className="dashboard">
        {activePage === "dashboard" && (
          <Dashboard onNewReport={showNewReport} />
        )}

        {activePage === "new-report" && (
          <NewReport onBack={showDashboard} />
        )}
      </main>
    </div>
  );
}

export default App;
