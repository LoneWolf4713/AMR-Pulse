/**
 * Static browser runtime mirroring backend/app/demo_cache.json, ontology.py,
 * and fhir.py so the 4 verified demo audio clips, CM clinical coding, human
 * verification workflow, and HL7 FHIR R4 export work end-to-end on static hosting.
 */

const BASE_SAMPLES = {
  "AMR-CM-01": {
    sampleId: "AMR-CM-01",
    sha256: "84a2ee225ed1c5581cb5e9e10766fe28604f57c7203ad6ceef9c68b82c546247",
    asrMeta: {
      transcript:
        "ಹಿಂದಿನ ಸಲ ಉಳಿದ ಅಮೋಕ್ಸಿಸಿಲಿನ್ ಮಾತ್ರೆಗಳು ಇನ್ನೂ ಮನೆಯಲ್ಲಿವೆ ಈ ಸಲ ಕೆಮ್ಮು ಬಂದಾಗ ಡಾಕ್ಟರ್ ಕೇಳದೆ ಅದನ್ನೇ ತೆಗೆದುಕೊಂಡೆ",
      detected_language: "kn",
      duration_s: 7.802,
      speech_s: 7.802,
      model: "indic-transcribe-core (cached RTX 3050)",
      latency_s: 4.472,
    },
    llmOutput: {
      reasoning: "The patient self-administered leftover antibiotics for a cough.",
      domain: "Human",
      drug_name: "amoxicillin",
      drug_class: "Antibacterial",
      access_source: "Self-medication",
      risk_behaviour: "Inappropriate use",
      stated_belief: "reported",
      exposure_or_disposal_route: "Self-medication",
      event_timing: "past",
      assertion_status: "reported",
      symptoms: ["cough"],
      dose_unit: null,
      duration_days: null,
      supporting_quote:
        "ಹಿಂದಿನ ಸಲ ಉಳಿದ ಅಮೋಕ್ಸಿಸಿಲಿನ್ ಮಾತ್ರೆಗಳು ಇನ್ನೂ ಮನೆಯಲ್ಲಿವೆ ಈ ಸಲ ಕೆಮ್ಮು ಬಂದಾಗ ಡಾಕ್ಟರ್ ಕೇಳದೆ ಅದನ್ನೇ ತೆಗೆದುಕೊಂಡೆ",
      uncertainty_flag: false,
      categories: ["Antimicrobial Use", "Self-Medication"],
    },
  },
  "AMR-CM-02": {
    sampleId: "AMR-CM-02",
    sha256: "8add219c4ec43a05908fa8c95f588ec893cd8fde8e11894dbe775ad1d8f7c377",
    asrMeta: {
      transcript:
        "ಜ್ವರ ಮತ್ತು ಗಂಟಲು ನೋವು ಇದ್ದಿದ್ದಕ್ಕೆ ಮೆಡಿಕಲ್ ಶಾಪ್ ಇಂದ ನೇರವಾಗಿ ಆಝಿಥ್ರೋಮೈಸಿನ್ ತಗೊಂಡು ಬಂದೆ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಇರಲಿಲ್ಲ",
      detected_language: "kn",
      duration_s: 8.29,
      speech_s: 8.29,
      model: "indic-transcribe-core (cached RTX 3050)",
      latency_s: 2.143,
    },
    llmOutput: {
      reasoning:
        "The report explicitly mentions taking azithromycin for fever and sore throat.",
      domain: "Human",
      drug_name: "azithromycin",
      drug_class: "Antibacterial",
      access_source: "Medical Shop",
      risk_behaviour: "Self-medication",
      stated_belief: "reported",
      exposure_or_disposal_route: "ingestion",
      event_timing: null,
      assertion_status: "reported",
      symptoms: ["fever", "sore throat"],
      dose_unit: null,
      duration_days: null,
      supporting_quote:
        "ಜ್ವರ ಮತ್ತು ಗಂಟಲು ನೋವು ಇದ್ದಿದ್ದಕ್ಕೆ ಮೆಡಿಕಲ್ ಶಾಪ್ ಇಂದ ನೇರವಾಗಿ ಆಝಿಥ್ರೋಮೈಸಿನ್ ತಗೊಂಡು ಬಂದೆ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಇರಲಿಲ್ಲ",
      uncertainty_flag: false,
      categories: ["Antimicrobial Use", "Self-Medication"],
    },
  },
  "AMR-CM-05": {
    sampleId: "AMR-CM-05",
    sha256: "fb49678335d1700d12e2f55b7901bbcf1d328b69cf849cb925b8dcb8aa5608d3",
    asrMeta: {
      transcript:
        "ನಮ್ಮ ಹಸುವಿಗೆ ಜ್ವರ ಬಂದಾಗ ವೆಟರ್ನರಿ ಡಾಕ್ಟರ್ ಕೇಳದೆ ಹಳೆ ಡಾಕ್ಸಿಸೈಕ್ಲಿನ್ ಇಂಜೆಕ್ಷನ್ ಕೊಟ್ಟೆವು",
      detected_language: "kn",
      duration_s: 7.279,
      speech_s: 7.279,
      model: "indic-transcribe-core (cached RTX 3050)",
      latency_s: 1.846,
    },
    llmOutput: {
      reasoning: "The report mentions administering doxycycline injection to a cow.",
      domain: "Animal",
      drug_name: "doxycycline",
      drug_class: "Antibacterial",
      access_source: "Veterinary",
      risk_behaviour: "Misuse",
      stated_belief: "reported",
      exposure_or_disposal_route: "Injection",
      event_timing: "past",
      assertion_status: "reported",
      symptoms: ["fever"],
      dose_unit: null,
      duration_days: null,
      supporting_quote:
        "ನಮ್ಮ ಹಸುವಿಗೆ ಜ್ವರ ಬಂದಾಗ ವೆಟರ್ನರಿ ಡಾಕ್ಟರ್ ಕೇಳದೆ ಹಳೆ ಡಾಕ್ಸಿಸೈಕ್ಲಿನ್ ಇಂಜೆಕ್ಷನ್ ಕೊಟ್ಟೆವು",
      uncertainty_flag: false,
      categories: ["Antimicrobial Use", "Animal Health"],
    },
  },
  "AMR-CM-07": {
    sampleId: "AMR-CM-07",
    sha256: "72a423170f8e92c263b259873ab4184ccb1777f512a3289e3aa36f19c73df089",
    asrMeta: {
      transcript:
        "ಮನೆಯಲ್ಲಿ ಹಳೆ ಅಮಾಕ್ಸಿಸಿಲಿನ್ ಇತ್ತು ಆದರೆ ನಾನು ಅದನ್ನು ತಗೊಂಡಿಲ್ಲ ಡಾಕ್ಟರ್ ವೈರಲ್ ಜ್ವರಕ್ಕೆ ಆಂತಿಬಯೋಟಿಕ್ ಬೇಡ ಅಂತ ಹೇಳಿದರು",
      detected_language: "kn",
      duration_s: 9.3,
      speech_s: 9.3,
      model: "indic-transcribe-core (cached RTX 3050)",
      latency_s: 1.867,
    },
    llmOutput: {
      reasoning: "The speaker explicitly stated they did not take the old amoxicillin.",
      domain: "Human",
      drug_name: "amoxicillin",
      drug_class: "Antibacterial",
      access_source: "Household stock",
      risk_behaviour: "Non-use/Non-prescription",
      stated_belief: "No antibiotic needed for viral fever",
      exposure_or_disposal_route: "None",
      event_timing: null,
      assertion_status: "denied",
      symptoms: ["fever"],
      dose_unit: null,
      duration_days: null,
      supporting_quote:
        "ಮನೆಯಲ್ಲಿ ಹಳೆ ಅಮಾಕ್ಸಿಸಿಲಿನ್ ಇತ್ತು ಆದರೆ ನಾನು ಅದನ್ನು ತಗೊಂಡಿಲ್ಲ ಡಾಕ್ಟರ್ ವೈರಲ್ ಜ್ವರಕ್ಕೆ ಆಂತಿಬಯೋಟಿಕ್ ಬೇಡ ಅಂತ ಹೇಳಿದರು",
      uncertainty_flag: false,
      categories: ["Antibiotic Misuse/Non-use", "Antibiotic Awareness"],
    },
  },
};

const RXNORM_MAP = {
  amoxicillin: {
    system: "http://www.nlm.nih.gov/research/umls/rxnorm",
    code: "723",
    display: "amoxicillin",
    drugClass: "Antibacterial",
  },
  azithromycin: {
    system: "http://www.nlm.nih.gov/research/umls/rxnorm",
    code: "18631",
    display: "azithromycin",
    drugClass: "Antibacterial",
  },
  doxycycline: {
    system: "http://www.nlm.nih.gov/research/umls/rxnorm",
    code: "3640",
    display: "doxycycline",
    drugClass: "Antibacterial",
  },
};

const SYMPTOM_MAP = {
  cough: {
    term: "cough",
    snomed: { system: "http://snomed.info/sct", code: "49727002", display: "Cough" },
    icd10cm: {
      system: "http://hl7.org/fhir/sid/icd-10-cm",
      code: "R05.9",
      display: "Cough, unspecified",
    },
  },
  fever: {
    term: "fever",
    snomed: { system: "http://snomed.info/sct", code: "386661006", display: "Fever" },
    icd10cm: {
      system: "http://hl7.org/fhir/sid/icd-10-cm",
      code: "R50.9",
      display: "Fever, unspecified",
    },
  },
  "sore throat": {
    term: "sore throat",
    snomed: {
      system: "http://snomed.info/sct",
      code: "267102003",
      display: "Sore throat",
    },
    icd10cm: {
      system: "http://hl7.org/fhir/sid/icd-10-cm",
      code: "R07.0",
      display: "Pain in throat",
    },
  },
};

async function computeSha256Hex(blobOrFile) {
  if (!blobOrFile || !globalThis.crypto?.subtle) return "";
  const buffer = await blobOrFile.arrayBuffer();
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function matchCachedDemoSample(selectedSample, audioBlob) {
  if (selectedSample?.id && BASE_SAMPLES[selectedSample.id]) {
    return BASE_SAMPLES[selectedSample.id];
  }
  const digest = await computeSha256Hex(audioBlob);
  if (!digest) return null;
  return Object.values(BASE_SAMPLES).find((entry) => entry.sha256 === digest) || null;
}

function buildTerminologyBindings(llmOut) {
  const rx = llmOut.drug_name ? RXNORM_MAP[llmOut.drug_name] || null : null;
  const symptoms = (llmOut.symptoms || []).map(
    (s) => SYMPTOM_MAP[s] || { term: s, snomed: null, icd10cm: null }
  );
  return {
    canonical_drug_name: rx ? rx.display : llmOut.drug_name || null,
    drug_class: rx ? rx.drugClass : llmOut.drug_class,
    rxnorm: rx ? { system: rx.system, code: rx.code, display: rx.display } : null,
    symptoms,
    dose_unit_ucum: null,
    duration_ucum: null,
    duration_days: null,
  };
}

export function buildStaticDemoIntakeResponse(cachedEntry, formData, existingCount = 0) {
  const { asrMeta, llmOutput } = cachedEntry;
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const seq = String(existingCount + 1).padStart(4, "0");
  const signalId = `AMP-${dateTag}-${seq}`;

  const safetyFlags = [];
  if (!asrMeta.transcript.normalize("NFC").includes(llmOutput.supporting_quote.normalize("NFC"))) {
    safetyFlags.push("ungrounded_quote");
  }
  if (llmOutput.assertion_status === "denied") {
    safetyFlags.push("negated_or_denied");
  }
  if (llmOutput.assertion_status === "uncertain" || llmOutput.uncertainty_flag) {
    safetyFlags.push("uncertain_claim");
  }
  safetyFlags.push("unverified_human_review_required");

  const terminology = buildTerminologyBindings(llmOutput);
  const record = {
    visit_context: {
      signal_id: signalId,
      household_code: (formData.householdCode || "").trim() || "HH-104",
      ward: (formData.ward || "").trim() || "WARD-07",
      visit_week: (formData.visitWeek || "").trim() || "2026-W50",
      domain: formData.domain || llmOutput.domain,
      subject_or_setting: (formData.subjectOrSetting || "").trim() || "Adult patient",
    },
    reported_evidence: {
      drug_name: terminology.canonical_drug_name || llmOutput.drug_name,
      drug_class: terminology.drug_class || llmOutput.drug_class,
      access_source: llmOutput.access_source,
      risk_behaviour: llmOutput.risk_behaviour,
      stated_belief: llmOutput.stated_belief,
      exposure_or_disposal_route: llmOutput.exposure_or_disposal_route,
      event_timing: llmOutput.event_timing,
      assertion_status: llmOutput.assertion_status,
    },
    audit_trail: {
      supporting_quote: llmOutput.supporting_quote,
      uncertainty_flag: Boolean(llmOutput.uncertainty_flag),
      review_status: "pending_review",
      model_schema_version: "amr-pulse-v1",
    },
    worker_id: (formData.workerId || "").trim() || "ASHA-04",
    language: formData.language || "Kannada-English (Code-mixed)",
    transcript: asrMeta.transcript,
    symptoms: [...llmOutput.symptoms],
    categories: [...llmOutput.categories],
    dose_unit: null,
    duration_days: null,
    created_at: new Date().toISOString(),
    reviewed_by: null,
    reviewed_at: null,
    review_notes: null,
    terminology,
    safety_flags: safetyFlags,
    _offline: true,
    _cachedDemo: true,
  };

  return { record, asrMeta: { ...asrMeta } };
}

export function createSeedDemoReports() {
  const recApproved = buildStaticDemoIntakeResponse(
    BASE_SAMPLES["AMR-CM-01"],
    {
      workerId: "ASHA-04",
      householdCode: "HH-104",
      ward: "WARD-07",
      visitWeek: "2026-W50",
      domain: "Human",
      subjectOrSetting: "Adult patient",
      language: "Kannada-English (Code-mixed)",
    },
    0
  ).record;
  recApproved.visit_context.signal_id = "AMP-20261211-0001";
  recApproved.audit_trail.review_status = "approved";
  recApproved.reviewed_by = "PHC-Reviewer-01";
  recApproved.reviewed_at = new Date(Date.now() - 3600_000).toISOString();
  recApproved.review_notes = "Verified verbatim Kannada quote matches leftover amoxicillin use.";

  const recPending = buildStaticDemoIntakeResponse(
    BASE_SAMPLES["AMR-CM-02"],
    {
      workerId: "ASHA-04",
      householdCode: "HH-108",
      ward: "WARD-07",
      visitWeek: "2026-W50",
      domain: "Human",
      subjectOrSetting: "Adult patient",
      language: "Kannada-English (Code-mixed)",
    },
    1
  ).record;
  recPending.visit_context.signal_id = "AMP-20261211-0002";

  return [recPending, recApproved];
}

const COMPLETED_TIMING_KEYWORDS = [
  "completed",
  "finished",
  "stopped",
  "discontinued",
  "past",
  "ago",
  "previous",
  "last week",
  "earlier",
];

function mapMedicationStatus(record) {
  const assertion = record.reported_evidence?.assertion_status;
  if (assertion === "denied") return "not-taken";
  if (assertion === "uncertain" || assertion === "unmentioned") return "unknown";
  const timingText = `${record.reported_evidence?.event_timing || ""} ${
    record.reported_evidence?.risk_behaviour || ""
  }`.toLowerCase();
  if (COMPLETED_TIMING_KEYWORDS.some((kw) => timingText.includes(kw))) return "completed";
  return "active";
}

/** Generate an HL7 FHIR R4 collection Bundle in-browser matching backend/app/fhir.py. */
export function buildClientFhirBundle(record) {
  const vc = record.visit_context || {};
  const ev = record.reported_evidence || {};
  const audit = record.audit_trail || {};
  const term = record.terminology || {};
  const subjectRef = {
    display: `${vc.domain || "Human"} (${vc.subject_or_setting || "Patient"}) - Household ${
      vc.household_code || "HH-001"
    }, Ward ${vc.ward || "WARD-01"}`,
  };
  const note = audit.supporting_quote?.trim() ? [{ text: audit.supporting_quote.trim() }] : [];
  const entries = [];

  if (ev.drug_name || term.rxnorm) {
    const medRes = {
      resourceType: "MedicationStatement",
      id: `med-${vc.signal_id}`,
      status: mapMedicationStatus(record),
      medicationCodeableConcept: {
        text: ev.drug_name || term.rxnorm?.display || "",
        ...(term.rxnorm ? { coding: [term.rxnorm] } : {}),
      },
      subject: subjectRef,
      ...(ev.event_timing ? { effectiveString: ev.event_timing } : {}),
      ...(note.length ? { note } : {}),
    };
    entries.push({ fullUrl: `urn:uuid:${medRes.id}`, resource: medRes });
  }

  const symptoms = term.symptoms?.length
    ? term.symptoms
    : (record.symptoms || []).map((t) => ({ term: t }));
  symptoms.forEach((sym, idx) => {
    const coding = [];
    if (sym.snomed) coding.push(sym.snomed);
    if (sym.icd10cm) coding.push(sym.icd10cm);
    const condRes = {
      resourceType: "Condition",
      id: `cond-${vc.signal_id}-${idx + 1}`,
      clinicalStatus: {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
            code: "active",
          },
        ],
      },
      verificationStatus: {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/condition-ver-status",
            code: ev.assertion_status === "denied" ? "refuted" : "unconfirmed",
          },
        ],
      },
      code: {
        text: sym.term,
        ...(coding.length ? { coding } : {}),
      },
      subject: subjectRef,
      ...(note.length ? { note } : {}),
    };
    entries.push({ fullUrl: `urn:uuid:${condRes.id}`, resource: condRes });
  });

  const obsStatusMap = {
    pending_review: "preliminary",
    approved: "final",
    rejected: "entered-in-error",
  };
  const obsRes = {
    resourceType: "Observation",
    id: `obs-${vc.signal_id}`,
    status: obsStatusMap[audit.review_status || "pending_review"] || "preliminary",
    code: {
      coding: [
        {
          system: "http://snomed.info/sct",
          code: "418799008",
          display: "Finding reported by subject or history provider",
        },
      ],
      text: "Community AMR Surveillance Signal",
    },
    subject: subjectRef,
    component: [
      { code: { text: "domain" }, valueString: vc.domain || "Human" },
      { code: { text: "ward" }, valueString: vc.ward || "WARD-01" },
      { code: { text: "drug_class" }, valueString: ev.drug_class || "Unknown" },
      { code: { text: "access_source" }, valueString: ev.access_source || "unmentioned" },
      { code: { text: "risk_behaviour" }, valueString: ev.risk_behaviour || "none_reported" },
      { code: { text: "review_status" }, valueString: audit.review_status || "pending_review" },
    ],
    valueString: ev.risk_behaviour || "none_reported",
    ...(note.length ? { note } : {}),
  };
  entries.push({ fullUrl: `urn:uuid:${obsRes.id}`, resource: obsRes });

  return {
    resourceType: "Bundle",
    type: "collection",
    entry: entries,
  };
}
