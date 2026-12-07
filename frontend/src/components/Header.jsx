function Header({ backendOnline, healthInfo, onNavigateDashboard }) {
  let statusText = "Checking local AI...";
  let statusClass = "status-checking";

  if (backendOnline === true) {
    statusText = "Local AI Online";
    statusClass = "status-online";
  } else if (backendOnline === false) {
    statusText = "Offline Fallback Mode";
    statusClass = "status-offline";
  }

  const titleHint =
    backendOnline && healthInfo
      ? `ASR: ${healthInfo.asr_backend || "local"} | LLM: ${healthInfo.llm_model || "local"}`
      : statusText;

  return (
    <header className="topbar">
      <button
        type="button"
        className="brand brand-button"
        onClick={onNavigateDashboard}
      >
        <div className="brand-mark">A</div>

        <div>
          <h1>AMR Pulse</h1>
          <p>Community surveillance platform</p>
        </div>
      </button>

      <div className={`status ${statusClass}`} title={titleHint}>
        <span className="status-dot"></span>
        <span>{statusText}</span>
      </div>
    </header>
  );
}

export default Header;
