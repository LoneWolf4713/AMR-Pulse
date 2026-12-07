import { useEffect, useRef, useState } from "react";
import { ApiError, intakeAudio, transcribeAudio } from "../api";
import ReportRecordDetails from "../components/ReportRecordDetails";
import { DEMO_AUDIO_SAMPLES } from "../utils/demoAudioSamples";
import {
  DOMAIN_DEFAULT_SETTINGS,
  DOMAIN_OPTIONS,
  LANGUAGE_OPTIONS,
  getCurrentIsoWeek,
} from "../utils/recordHelpers";
import "./NewReport.css";

function createInitialForm() {
  return {
    workerId: "",
    ward: "",
    householdCode: "",
    visitWeek: getCurrentIsoWeek(),
    domain: "Human",
    subjectOrSetting: DOMAIN_DEFAULT_SETTINGS.Human,
    language: "Kannada-English (Code-mixed)",
    reportText: "",
    consent: false,
  };
}

function formatTimer(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function pickSupportedMimeType() {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) {
    return "";
  }
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

function NewReport({ onSubmit, onIntakeResult, onBack, backendOnline }) {
  const [formData, setFormData] = useState(createInitialForm);
  const [settingEdited, setSettingEdited] = useState(false);

  const [audioBlob, setAudioBlob] = useState(null);
  const [audioName, setAudioName] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [asrMeta, setAsrMeta] = useState(null);
  const [selectedSample, setSelectedSample] = useState(null);
  const [loadingSampleId, setLoadingSampleId] = useState("");
  const [transcribing, setTranscribing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [submittedRecord, setSubmittedRecord] = useState(null);

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  function attachAudio(blobOrFile, displayName) {
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(blobOrFile);
    });
    setAudioBlob(blobOrFile);
    setAudioName(displayName);
    setAsrMeta(null);
    setErrorMessage("");
  }

  function clearAudio() {
    setAudioBlob(null);
    setAudioName("");
    setAsrMeta(null);
    setSelectedSample(null);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setErrorMessage("");

    if (name === "domain") {
      setFormData((prev) => ({
        ...prev,
        domain: value,
        subjectOrSetting: settingEdited
          ? prev.subjectOrSetting
          : DOMAIN_DEFAULT_SETTINGS[value] || prev.subjectOrSetting,
      }));
      return;
    }

    if (name === "subjectOrSetting") {
      setSettingEdited(true);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function startRecording() {
    setErrorMessage("");
    setSelectedSample(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setErrorMessage("Browser audio recording is unavailable. Please upload an audio file instead.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (evt) => {
        if (evt.data && evt.data.size > 0) {
          chunksRef.current.push(evt.data);
        }
      };

      recorder.onstop = () => {
        const finalType = recorder.mimeType || "audio/webm";
        const recordedBlob = new Blob(chunksRef.current, { type: finalType });
        const stampedName = `asha-voice-${new Date().toISOString().slice(11, 19).replace(/:/g, "")}.webm`;
        attachAudio(recordedBlob, stampedName);
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setRecordSeconds((sec) => sec + 1);
      }, 1000);
    } catch (err) {
      setErrorMessage(
        err?.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow mic access or upload an audio file."
          : `Could not start recording: ${err?.message || "Unknown error"}`
      );
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedSample(null);
    attachAudio(file, file.name);
  }

  async function handleSelectDemoSample(sample) {
    setErrorMessage("");
    setLoadingSampleId(sample.id);
    try {
      const response = await fetch(sample.url);
      if (!response.ok) {
        throw new Error(`Could not load demo audio ${sample.filename} (HTTP ${response.status}).`);
      }
      const wavBlob = await response.blob();
      const wavFile = new File([wavBlob], sample.filename, { type: "audio/wav" });
      setSelectedSample(sample);
      attachAudio(wavFile, sample.filename);
      setFormData((prev) => ({
        ...prev,
        domain: sample.domain,
        language: sample.language,
        subjectOrSetting: settingEdited
          ? prev.subjectOrSetting
          : DOMAIN_DEFAULT_SETTINGS[sample.domain] || prev.subjectOrSetting,
      }));
    } catch (err) {
      setErrorMessage(err?.message || "Failed to load demo TTS sample.");
    } finally {
      setLoadingSampleId("");
    }
  }

  async function handleTranscribeVoice() {
    if (!audioBlob) return;
    if (!backendOnline) {
      setErrorMessage("Local AI backend is offline. Start the server to transcribe Kannada/English audio.");
      return;
    }
    setTranscribing(true);
    setErrorMessage("");
    try {
      const res = await transcribeAudio(audioBlob, formData.language);
      setAsrMeta(res);
      setFormData((prev) => ({
        ...prev,
        reportText: res.transcript || prev.reportText,
      }));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError && err.isNetworkError
          ? "Local AI server went offline while transcribing audio."
          : err?.message || "Transcription failed."
      );
    } finally {
      setTranscribing(false);
    }
  }

  function validateMetadataFields() {
    if (!formData.workerId.trim()) return "ASHA Worker ID is required.";
    if (!formData.ward.trim()) return "Ward / Location Code is required.";
    if (!formData.visitWeek.trim()) return "Visit Week is required.";
    if (!formData.consent) return "Participant consent confirmation is required before analysis.";
    return "";
  }

  function buildNormalizedPayload() {
    const domain = formData.domain;
    return {
      worker_id: formData.workerId.trim(),
      household_code: formData.householdCode.trim() || "HH-001",
      ward: formData.ward.trim(),
      visit_week: formData.visitWeek.trim() || getCurrentIsoWeek(),
      domain,
      subject_or_setting:
        formData.subjectOrSetting.trim() || DOMAIN_DEFAULT_SETTINGS[domain],
      language: formData.language,
      report_text: formData.reportText.trim(),
      consent: Boolean(formData.consent),
    };
  }

  async function handleRecordAndAnalyse() {
    if (!audioBlob) return;
    const validationError = validateMetadataFields();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    if (!backendOnline) {
      setErrorMessage("Local AI backend is offline. Please type the report text for offline rule analysis.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const metadata = buildNormalizedPayload();
      const response = await intakeAudio(audioBlob, metadata);
      const { asr_meta: returnedAsr, ...record } = response;
      setAsrMeta(returnedAsr || null);
      if (onIntakeResult) {
        onIntakeResult(record);
      }
      setSubmittedRecord(record);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError && err.isNetworkError
          ? "Local AI server unreachable during audio intake."
          : err?.message || "Audio intake and analysis failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateMetadataFields();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    if (!formData.reportText.trim()) {
      setErrorMessage("Please enter or transcribe a medicine-use report before analysing.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const saved = await onSubmit({
        ...formData,
        householdCode: formData.householdCode.trim() || "HH-001",
        visitWeek: formData.visitWeek.trim() || getCurrentIsoWeek(),
        subjectOrSetting:
          formData.subjectOrSetting.trim() || DOMAIN_DEFAULT_SETTINGS[formData.domain],
      });
      setSubmittedRecord(saved);
    } catch (err) {
      setErrorMessage(err?.message || "Failed to analyse report.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForAnother() {
    clearAudio();
    setSubmittedRecord(null);
    setSettingEdited(false);
    setErrorMessage("");
    setFormData((prev) => ({
      ...createInitialForm(),
      workerId: prev.workerId,
      ward: prev.ward,
      language: prev.language,
    }));
  }

  if (submittedRecord) {
    const signalId = submittedRecord.visit_context?.signal_id;
    return (
      <section className="report-page">
        <div className="result-panel">
          <div className="result-header">
            <div className="result-header-left">
              <div className="success-icon">✓</div>
              <div>
                <p className="eyebrow" style={{ marginBottom: 6 }}>
                  REPORT {signalId} SAVED
                </p>
                <h3>Structured 18-Field Signal &amp; Terminology Audit</h3>
              </div>
            </div>

            <div className="result-header-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={handleResetForAnother}
              >
                + Record another
              </button>
              <button type="button" className="primary-button" onClick={onBack}>
                Return to dashboard
              </button>
            </div>
          </div>

          {selectedSample && (
            <div className="sample-ground-truth-banner">
              <div className="sample-gt-header">
                <span className="sample-gt-badge">Expected Demo Result</span>
                <strong>{selectedSample.filename}</strong>
              </div>
              <div className="sample-gt-metrics">
                <span>
                  Antibiotic: <strong>{selectedSample.expectedDrug}</strong> ({selectedSample.expectedDrugClass}, RxCUI {selectedSample.expectedRxCui})
                </span>
                <span>
                  Domain: <strong>{selectedSample.domain}</strong>
                </span>
                <span>
                  Assertion: <strong>{selectedSample.expectedAssertion}</strong>
                </span>
                <span>
                  Flagged: <strong>{selectedSample.expectedFlagged ? "Yes" : "No"}</strong>
                </span>
              </div>
              <p className="sample-gt-meaning">{selectedSample.textEn}</p>
            </div>
          )}

          <ReportRecordDetails
            record={submittedRecord}
            asrMeta={asrMeta}
            backendOnline={backendOnline}
          />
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
            Capture Kannada, code-mixed, or English community reports via voice
            or text. This tool supports public-health surveillance and does not
            diagnose or prescribe.
          </p>
        </div>

        <button type="button" className="secondary-button" onClick={onBack}>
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
            Ward / Location Code
            <input
              name="ward"
              value={formData.ward}
              onChange={handleChange}
              placeholder="Example: WARD-07"
              required
            />
          </label>

          <label>
            Household Code (optional)
            <input
              name="householdCode"
              value={formData.householdCode}
              onChange={handleChange}
              placeholder="Defaults to HH-001 if blank"
            />
          </label>

          <label>
            Visit Week (ISO)
            <input
              name="visitWeek"
              value={formData.visitWeek}
              onChange={handleChange}
              placeholder="Example: 2026-W49"
              required
            />
          </label>

          <label>
            One Health Domain
            <select
              name="domain"
              value={formData.domain}
              onChange={handleChange}
            >
              {DOMAIN_OPTIONS.map((domain) => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </label>

          <label>
            Subject or Setting
            <input
              name="subjectOrSetting"
              value={formData.subjectOrSetting}
              onChange={handleChange}
              placeholder={DOMAIN_DEFAULT_SETTINGS[formData.domain]}
            />
          </label>

          <label className="form-span-2">
            Report Language
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="voice-panel">
          <div className="voice-panel-header">
            <div>
              <p className="eyebrow" style={{ marginBottom: 4 }}>
                VOICE CAPTURE &amp; KANNADA ASR
              </p>
              <h4>Record field audio or upload a clip</h4>
            </div>
            <span className="voice-status-tag">
              {backendOnline ? "Local indic-transcribe-core ready" : "Requires Local AI Online"}
            </span>
          </div>

          <div className="voice-controls">
            {!isRecording ? (
              <button
                type="button"
                className="secondary-button voice-record-btn"
                onClick={startRecording}
                disabled={transcribing || submitting}
              >
                ● Record Audio
              </button>
            ) : (
              <button
                type="button"
                className="danger-button"
                onClick={stopRecording}
              >
                ■ Stop Recording ({formatTimer(recordSeconds)})
              </button>
            )}

            <label className="upload-button">
              Upload Audio (.wav, .mp3, .webm, .m4a, .ogg)
              <input
                ref={fileInputRef}
                type="file"
                accept=".wav,.mp3,.webm,.m4a,.ogg,audio/*"
                onChange={handleFileUpload}
                disabled={isRecording || transcribing || submitting}
              />
            </label>

            {audioBlob && (
              <>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleTranscribeVoice}
                  disabled={!backendOnline || transcribing || submitting || isRecording}
                >
                  {transcribing ? "Transcribing..." : "Transcribe Voice"}
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={handleRecordAndAnalyse}
                  disabled={!backendOnline || transcribing || submitting || isRecording}
                >
                  {submitting ? "Analysing audio..." : "Record & Analyse"}
                </button>

                <button
                  type="button"
                  className="ghost-button"
                  onClick={clearAudio}
                  disabled={transcribing || submitting}
                >
                  Clear audio
                </button>
              </>
            )}
          </div>

          <div className="demo-samples-section">
            <div className="demo-samples-header">
              <span className="demo-samples-title">Demo TTS Audio Samples (indic-parler-tts Kannada)</span>
              <span className="demo-samples-hint">Click a clip to load audio + expected antibiotic check</span>
            </div>
            <div className="demo-samples-grid">
              {DEMO_AUDIO_SAMPLES.map((sample) => {
                const isActive = selectedSample?.id === sample.id;
                const isBusy = loadingSampleId === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    className={`demo-sample-card ${isActive ? "demo-sample-card-active" : ""}`}
                    onClick={() => handleSelectDemoSample(sample)}
                    disabled={isRecording || transcribing || submitting || Boolean(loadingSampleId)}
                  >
                    <div className="demo-sample-top">
                      <strong>{sample.shortLabel}</strong>
                      <span className="demo-sample-id">{isBusy ? "Loading..." : sample.id}</span>
                    </div>
                    <span className="demo-sample-meta">
                      {sample.expectedDrug} · RxCUI {sample.expectedRxCui} · {sample.domain} · {sample.expectedAssertion}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedSample && (
            <div className="sample-ground-truth-banner">
              <div className="sample-gt-header">
                <span className="sample-gt-badge">Selected Sample Ground Truth</span>
                <strong>{selectedSample.filename}</strong>
              </div>
              <div className="sample-gt-metrics">
                <span>
                  Antibiotic: <strong>{selectedSample.expectedDrug}</strong> ({selectedSample.expectedDrugClass}, RxCUI {selectedSample.expectedRxCui})
                </span>
                <span>
                  Domain: <strong>{selectedSample.domain}</strong>
                </span>
                <span>
                  Assertion: <strong>{selectedSample.expectedAssertion}</strong>
                </span>
                <span>
                  Flagged: <strong>{selectedSample.expectedFlagged ? "Yes" : "No"}</strong>
                </span>
              </div>
              <p className="sample-gt-meaning">Spoken meaning: {selectedSample.textEn}</p>
            </div>
          )}

          {audioUrl && (
            <div className="audio-preview-row">
              <span className="audio-file-label">
                {audioName} ({Math.max(1, Math.round((audioBlob?.size || 0) / 1024))} KB)
              </span>
              <audio controls src={audioUrl} className="audio-player" />
            </div>
          )}

          {asrMeta && (
            <div className="asr-meta-banner" style={{ marginTop: 14 }}>
              <span className="asr-badge-title">ASR Transcript Ready</span>
              <span>Model: {asrMeta.model}</span>
              <span>Lang: {asrMeta.detected_language}</span>
              <span>Duration: {Number(asrMeta.duration_s).toFixed(1)}s</span>
              <span>Latency: {Number(asrMeta.latency_s).toFixed(2)}s</span>
            </div>
          )}
        </div>

        <label>
          Medicine-use report (transcript / observation)
          <textarea
            name="reportText"
            value={formData.reportText}
            onChange={handleChange}
            placeholder="Example: ಮನೆಯವರು ಡಾಕ್ಟರ್ ಕೇಳದೆ ಮೆಡಿಕಲ್ ಶಾಪ್ ಇಂದ amoxicillin ತಂದು ಎರಡು ದಿನಕ್ಕೆ ನಿಲ್ಲಿಸಿದರು."
            rows="6"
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

        {errorMessage && <p className="inline-error">{errorMessage}</p>}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onBack}
            disabled={submitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={submitting || isRecording}
          >
            {submitting ? "Analysing..." : "Analyse report"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default NewReport;
