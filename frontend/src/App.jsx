import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ApiError,
  analyzeReport,
  checkHealth,
  fetchReports,
  fetchWardAnalytics,
  submitReview,
} from "./api";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import NewReport from "./pages/NewReport";
import Overview from "./pages/Overview";
import {
  buildOfflineReportRecord,
  computeOfflineWardSummaries,
  normalizeStoredReport,
} from "./utils/recordHelpers";
import { createSeedDemoReports } from "./utils/staticDemoEngine";
import "./App.css";

const STORAGE_KEY = "amr-pulse-reports";
const IS_STATIC_DEPLOY =
  typeof window !== "undefined" &&
  !["localhost", "127.0.0.1"].includes(window.location.hostname);

function loadStoredReports() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map(normalizeStoredReport);
    }
    return IS_STATIC_DEPLOY ? createSeedDemoReports() : [];
  } catch {
    return IS_STATIC_DEPLOY ? createSeedDemoReports() : [];
  }
}

function App() {
  const [activePage, setActivePage] = useState("overview");
  const [reports, setReports] = useState(loadStoredReports);
  const [remoteWardSummaries, setRemoteWardSummaries] = useState([]);
  const [backendOnline, setBackendOnline] = useState(IS_STATIC_DEPLOY ? false : null);
  const [healthInfo, setHealthInfo] = useState(null);
  const [loadingData, setLoadingData] = useState(!IS_STATIC_DEPLOY);

  useEffect(() => {
    if (backendOnline === false) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
      } catch {
        // storage unavailable; keep working in memory
      }
    }
  }, [reports, backendOnline]);

  const applyBackendSnapshot = useCallback((snapshot) => {
    setHealthInfo(snapshot.health);
    setBackendOnline(true);
    setReports(snapshot.remoteReports);
    setRemoteWardSummaries(snapshot.remoteWards);
  }, []);

  const applyOfflineFallback = useCallback(() => {
    setHealthInfo(null);
    setBackendOnline(false);
    setReports(loadStoredReports());
  }, []);

  useEffect(() => {
    if (IS_STATIC_DEPLOY) return;
    const controller = new AbortController();
    Promise.all([
      checkHealth(controller.signal),
      fetchReports(),
      fetchWardAnalytics(true),
    ])
      .then(([health, remoteReports, remoteWards]) => {
        if (controller.signal.aborted) return;
        applyBackendSnapshot({ health, remoteReports, remoteWards });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        applyOfflineFallback();
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingData(false);
        }
      });
    return () => controller.abort();
  }, [applyBackendSnapshot, applyOfflineFallback]);

  function handleNavigate(page) {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleRetryConnection() {
    setLoadingData(true);
    try {
      const [health, remoteReports, remoteWards] = await Promise.all([
        checkHealth(),
        fetchReports(),
        fetchWardAnalytics(true),
      ]);
      applyBackendSnapshot({ health, remoteReports, remoteWards });
    } catch {
      applyOfflineFallback();
    } finally {
      setLoadingData(false);
    }
  }

  const wardSummaries = useMemo(() => {
    if (backendOnline === true) return remoteWardSummaries;
    return computeOfflineWardSummaries(reports, true);
  }, [backendOnline, remoteWardSummaries, reports]);

  const pendingCount = useMemo(
    () => reports.filter((r) => r.audit_trail?.review_status === "pending_review").length,
    [reports]
  );

  async function refreshWardAnalytics() {
    try {
      const wards = await fetchWardAnalytics(true);
      setRemoteWardSummaries(wards);
    } catch {
      // ignore transient refresh failure
    }
  }

  async function addReport(formData) {
    if (backendOnline) {
      try {
        const record = await analyzeReport({
          worker_id: formData.workerId.trim(),
          household_code: formData.householdCode.trim() || "HH-001",
          ward: formData.ward.trim(),
          visit_week: formData.visitWeek.trim(),
          domain: formData.domain,
          subject_or_setting: formData.subjectOrSetting.trim(),
          language: formData.language,
          report_text: formData.reportText.trim(),
          consent: Boolean(formData.consent),
        });
        setReports((prev) => [record, ...prev]);
        await refreshWardAnalytics();
        return record;
      } catch (err) {
        if (!(err instanceof ApiError && err.isNetworkError)) {
          throw err;
        }
        setBackendOnline(false);
      }
    }

    const offlineRecord = buildOfflineReportRecord(formData, reports.length);
    setReports((prev) => [offlineRecord, ...prev]);
    return offlineRecord;
  }

  async function handleIntakeResult(record) {
    setReports((prev) => [record, ...prev]);
    if (backendOnline) {
      await refreshWardAnalytics();
    }
  }

  async function handleReviewReport(signalId, reviewPayload) {
    const target = reports.find((r) => r.visit_context?.signal_id === signalId);
    if (backendOnline && !target?._offline) {
      try {
        const updated = await submitReview(signalId, reviewPayload);
        setReports((prev) =>
          prev.map((item) =>
            item.visit_context?.signal_id === signalId ? updated : item
          )
        );
        await refreshWardAnalytics();
        return updated;
      } catch (err) {
        if (!(err instanceof ApiError && err.isNetworkError)) {
          throw err;
        }
        setBackendOnline(false);
      }
    }

    const updatedOffline = {
      ...target,
      audit_trail: {
        ...target.audit_trail,
        review_status: reviewPayload.review_status,
      },
      reviewed_by: reviewPayload.reviewed_by,
      reviewed_at: new Date().toISOString(),
      review_notes: reviewPayload.review_notes || null,
    };
    setReports((prev) =>
      prev.map((item) =>
        item.visit_context?.signal_id === signalId ? updatedOffline : item
      )
    );
    return updatedOffline;
  }

  return (
    <div className="app">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        backendOnline={backendOnline}
        healthInfo={healthInfo}
        isStaticDeploy={IS_STATIC_DEPLOY}
      />

      <main>
        {backendOnline === false && !IS_STATIC_DEPLOY && (
          <div className="offline-banner-wrap">
            <div className="offline-banner" role="status">
              <div>
                <strong>Local AI server offline.</strong> Running in browser fallback mode (cached demo clips, local rule classifier &amp; FHIR export). Start FastAPI on <strong>127.0.0.1:8000</strong> for live microphone Kannada ASR and Gemma 4 inference.
              </div>
              <button
                type="button"
                className="btn-editorial-secondary btn-editorial-small"
                onClick={handleRetryConnection}
              >
                Retry connection
              </button>
            </div>
          </div>
        )}

        {activePage === "overview" && (
          <Overview
            pendingCount={pendingCount}
            onLogReport={() => handleNavigate("intake")}
            onVerifyReports={() => handleNavigate("verify")}
          />
        )}

        {activePage === "intake" && (
          <NewReport
            onSubmit={addReport}
            onIntakeResult={handleIntakeResult}
            onBack={() => handleNavigate("verify")}
            backendOnline={backendOnline === true}
          />
        )}

        {activePage === "verify" && (
          <Dashboard
            reports={reports}
            wardSummaries={wardSummaries}
            backendOnline={backendOnline === true}
            loadingData={loadingData}
            onNewReport={() => handleNavigate("intake")}
            onReviewReport={handleReviewReport}
          />
        )}
      </main>
    </div>
  );
}

export default App;
