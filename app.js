// 100% Client-Side CNN Inference using ONNX Runtime Web (Zero Backend Required)
if (window.ort) {
  ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  ort.env.wasm.numThreads = 1;
}

// =========================================================================
// AI Multi-Diagnosis Application Logic
// =========================================================================
const MODEL_SVG_ICONS = {
  pneumonia: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 4v9" />
    <path d="M12 9c-2 0-4-1.5-5.5-1.5C4.5 7.5 3 9.5 3 13c0 4 1.5 7 4 7 2 0 3-1.5 3-4v-5" />
    <path d="M12 9c2 0 4-1.5 5.5-1.5C19.5 7.5 21 9.5 21 13c0 4-1.5 7-4 7-2 0-3-1.5-3-4v-5" />
  </svg>`,
  diabetic_retinopathy: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>`,
  plantvillage: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 20A7 7 0 0 1 4 13C4 7 10 3 20 3c0 10-4 17-9 17z" />
    <path d="M4 20c3-3 7-7 13-11" />
  </svg>`,
};

const MODEL_META = [
  {
    key: "pneumonia",
    name: "Pneumonia Detection",
    subtitle: "Citra Rontgen Dada",
    task_type: "binary",
    description: "Deteksi Pneumonia atau kondisi paru normal dari citra rontgen dada.",
    upload_hint: "Unggah citra rontgen dada (JPG, JPEG, atau PNG)",
  },
  {
    key: "diabetic_retinopathy",
    name: "Diabetic Retinopathy",
    subtitle: "Fundus Retina (5 Stadium)",
    task_type: "multiclass",
    description: "Klasifikasi 5 stadium keparahan Diabetic Retinopathy dari citra fundus retina.",
    upload_hint: "Unggah gambar fundus retina berwarna (PNG atau JPG)",
  },
  {
    key: "plantvillage",
    name: "PlantVillage Disease",
    subtitle: "Penyakit Daun (38 Kelas)",
    task_type: "multiclass",
    description: "Identifikasi 38 kombinasi spesies tanaman dan penyakit daun dari foto daun RGB.",
    upload_hint: "Unggah foto daun tanaman berwarna (JPG atau PNG)",
  },
];

const state = {
  models: [],
  sessions: {},
  activeKey: "pneumonia",
  selectedFile: null,
  previewUrl: null,
  history: [],
  lastResult: null,
  lastWeather: null,
};

const INTEGRATIONS = window.AI_DIAGNOSIS_INTEGRATIONS || {
  BOTPRESS_CHAT_URL: "",
  DEFAULT_WEATHER_CITY: "Bandung",
};

const els = {
  globalStatus: document.getElementById("global-status"),
  modelCards: document.getElementById("model-cards"),
  activeTitle: document.getElementById("active-model-title"),
  activeDesc: document.getElementById("active-model-desc"),
  activeMeta: document.getElementById("active-model-meta"),
  dropzone: document.getElementById("dropzone"),
  fileInput: document.getElementById("file-input"),
  dropzoneEmpty: document.getElementById("dropzone-empty"),
  uploadHint: document.getElementById("upload-hint"),
  previewWrapper: document.getElementById("preview-wrapper"),
  imagePreview: document.getElementById("image-preview"),
  fileNameLabel: document.getElementById("file-name-label"),
  btnClearFile: document.getElementById("btn-clear-file"),
  btnPredict: document.getElementById("btn-predict"),
  errorBanner: document.getElementById("error-banner"),
  inferenceTime: document.getElementById("inference-time"),
  resultEmpty: document.getElementById("result-empty"),
  resultLoading: document.getElementById("result-loading"),
  loadingText: document.getElementById("loading-text"),
  resultContent: document.getElementById("result-content"),
  resultHero: document.getElementById("result-hero"),
  resultBadge: document.getElementById("result-badge"),
  resultInputInfo: document.getElementById("result-input-info"),
  resultLabel: document.getElementById("result-label"),
  resultConfidence: document.getElementById("result-confidence"),
  resultConfidenceBar: document.getElementById("result-confidence-bar"),
  extraMetricBox: document.getElementById("extra-metric-box"),
  extraMetricLabel: document.getElementById("extra-metric-label"),
  extraMetricValue: document.getElementById("extra-metric-value"),
  topkList: document.getElementById("topk-list"),
  interpSummary: document.getElementById("interp-summary"),
  interpRec: document.getElementById("interp-rec"),
  historyList: document.getElementById("history-list"),
  btnClearHistory: document.getElementById("btn-clear-history"),
  // Day 10 Integration elements
  weatherCard: document.getElementById("weather-agronomy-card"),
  weatherCityInput: document.getElementById("weather-city-input"),
  btnFetchWeather: document.getElementById("btn-fetch-weather"),
  weatherStatus: document.getElementById("weather-status"),
  weatherResult: document.getElementById("weather-result"),
  wTemp: document.getElementById("w-temp"),
  wHumidity: document.getElementById("w-humidity"),
  wCond: document.getElementById("w-cond"),
  wAdvice: document.getElementById("w-advice"),
  btnAskAssistant: document.getElementById("btn-ask-assistant"),
  followupStatus: document.getElementById("followup-status"),
  btnOpenAssistant: document.getElementById("btn-open-assistant"),
  assistantFab: document.getElementById("assistant-fab"),
  assistantDrawer: document.getElementById("assistant-drawer"),
  btnCloseAssistant: document.getElementById("btn-close-assistant"),
  assistantContextBar: document.getElementById("assistant-context-bar"),
  assistantContextLabel: document.getElementById("assistant-context-label"),
  btnCopyContext: document.getElementById("btn-copy-context"),
  botpressIframe: document.getElementById("botpress-iframe"),
  botpressSetupNotice: document.getElementById("botpress-setup-notice"),
  botpressTempUrl: document.getElementById("botpress-temp-url"),
  btnLoadBotpressTemp: document.getElementById("btn-load-botpress-temp"),
};

function getActiveModel() {
  return state.models.find((m) => m.key === state.activeKey) || state.models[0];
}

function showError(msg) {
  if (!msg) {
    els.errorBanner.classList.add("hidden");
    els.errorBanner.textContent = "";
    return;
  }
  els.errorBanner.textContent = msg;
  els.errorBanner.classList.remove("hidden");
}

function updatePredictButton() {
  const active = getActiveModel();
  els.btnPredict.disabled = !(active && active.ready && state.selectedFile);
}

function formatLabel(modelKey, rawLabel) {
  if (modelKey === "plantvillage") {
    return rawLabel.replace("___", ": ").replaceAll("_", " ").trim();
  }
  if (modelKey === "diabetic_retinopathy") {
    const map = {
      No_DR: "Stadium 0: No DR (Sehat)",
      Mild: "Stadium 1: Mild DR (Ringan)",
      Moderate: "Stadium 2: Moderate DR (Sedang)",
      Severe: "Stadium 3: Severe DR (Berat)",
      Proliferate_DR: "Stadium 4: Proliferative DR (Sangat Berat)",
    };
    return map[rawLabel] || rawLabel;
  }
  if (modelKey === "pneumonia") {
    return rawLabel.toUpperCase() === "PNEUMONIA"
      ? "Pneumonia (Terindikasi Infeksi)"
      : "Normal (Paru Sehat)";
  }
  return rawLabel;
}

function buildInterpretation(modelKey, topLabel, confidence, probsMap) {
  if (modelKey === "pneumonia") {
    const isHealthy = topLabel.toUpperCase() === "NORMAL";
    return {
      status: isHealthy ? "healthy" : "alert",
      badge: isHealthy ? "Kondisi Normal" : "Terindikasi Pneumonia",
      summary: isHealthy
        ? "Citra rontgen dada tidak menunjukkan indikasi infiltrat pneumonia yang signifikan menurut model CNN."
        : "Model mendeteksi pola yang konsisten dengan Pneumonia pada citra rontgen dada.",
      recommendation: isHealthy
        ? "Tetap konfirmasi dengan dokter atau radiologi bila pasien memiliki gejala klinis."
        : "Segera lakukan evaluasi klinis dan pemeriksaan lanjutan oleh dokter spesialis paru atau radiologi.",
    };
  }

  if (modelKey === "diabetic_retinopathy") {
    const isHealthy = topLabel === "No_DR";
    const drRisk = Math.max(0, Math.min(1, 1 - (probsMap["No_DR"] || 0)));
    const notes = {
      No_DR: "Tidak terdeteksi tanda retinopati diabetik pada citra fundus retina.",
      Mild: "Terindikasi stadium ringan (mikroaneurisma awal pada pembuluh darah retina).",
      Moderate: "Terindikasi stadium sedang (kerusakan atau penyumbatan pembuluh darah retina lebih terlihat).",
      Severe: "Terindikasi stadium berat (banyak pembuluh darah tersumbat dengan risiko komplikasi tinggi).",
      Proliferate_DR: "Terindikasi stadium proliferatif atau lanjut (pertumbuhan pembuluh darah abnormal yang rapuh).",
    };
    return {
      status: isHealthy ? "healthy" : (topLabel === "Mild" || topLabel === "Moderate" ? "warning" : "alert"),
      badge: isHealthy ? "Retina Sehat (No DR)" : `Terindikasi DR (${topLabel.replaceAll("_", " ")})`,
      summary: notes[topLabel] || `Prediksi kelas: ${topLabel}.`,
      recommendation: isHealthy
        ? "Lanjutkan kontrol gula darah rutin dan skrining fundus berkala setiap tahun."
        : "Disarankan berkonsultasi dengan dokter spesialis mata (oftalmolog) untuk pemeriksaan menyeluruh.",
      extra_metric: {
        label: "Probabilitas Skrining Biner (Ada Indikasi DR)",
        value: Number((drRisk * 100).toFixed(2)),
      },
    };
  }

  const isHealthy = topLabel.toLowerCase().includes("healthy");
  const parts = topLabel.split("___");
  const crop = (parts[0] || "Tanaman").replaceAll("_", " ");
  const condition = (parts[1] || topLabel).replaceAll("_", " ");
  return {
    status: isHealthy ? "healthy" : "warning",
    badge: isHealthy ? `${crop} (Sehat)` : `${crop}: ${condition}`,
    summary: isHealthy
      ? `Daun ${crop} terklasifikasi sehat dengan keyakinan ${(confidence * 100).toFixed(1)}%.`
      : `Terdeteksi gejala '${condition}' pada daun ${crop} dengan keyakinan ${(confidence * 100).toFixed(1)}%.`,
    recommendation: isHealthy
      ? "Pertahankan pemupukan berimbang, drainase baik, dan pemantauan rutin."
      : "Isolasi daun terinfeksi, kurangi kelembapan berlebih, dan lakukan pengendalian sesuai patogennya.",
  };
}

function renderModelCards() {
  els.modelCards.innerHTML = "";
  state.models.forEach((m) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "model-card" + (m.key === state.activeKey ? " active" : "");
    const cached = Boolean(state.sessions[m.key]);
    btn.innerHTML = `
      <div class="model-card-row">
        <span class="model-icon-box">${MODEL_SVG_ICONS[m.key] || ""}</span>
        <div class="model-card-info">
          <h3>${m.name}</h3>
          <div class="model-card-sub">${m.subtitle}</div>
        </div>
      </div>
      <div class="model-card-foot">
        <span>${m.labels.length} kls · ${m.height}×${m.width}</span>
        <span class="dot-ready">${cached ? "● Aktif" : `● ${m.size_mb} MB`}</span>
      </div>
    `;
    btn.addEventListener("click", () => {
      state.activeKey = m.key;
      renderModelCards();
      renderActiveModelPanel();
      showError("");
    });
    els.modelCards.appendChild(btn);
  });
}

function renderActiveModelPanel() {
  const m = getActiveModel();
  if (!m) return;
  els.activeTitle.textContent = m.name;
  els.activeDesc.textContent = m.description;
  els.activeMeta.textContent = `${m.labels.length} kelas · ${m.height}×${m.width}×${m.channels}`;
  els.uploadHint.textContent = m.upload_hint;
  updatePredictButton();
}

function setSelectedFile(file) {
  if (!file) {
    state.selectedFile = null;
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = null;
    els.fileInput.value = "";
    els.dropzoneEmpty.classList.remove("hidden");
    els.previewWrapper.classList.add("hidden");
    updatePredictButton();
    return;
  }

  state.selectedFile = file;
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
  state.previewUrl = URL.createObjectURL(file);
  els.imagePreview.src = state.previewUrl;
  els.fileNameLabel.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  els.dropzoneEmpty.classList.add("hidden");
  els.previewWrapper.classList.remove("hidden");
  showError("");
  updatePredictButton();
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("File yang diunggah bukan gambar yang valid."));
    };
    img.src = url;
  });
}

function preprocessImageToTensor(img, height, width, channels) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  const floatData = new Float32Array(height * width * channels);
  if (channels === 1) {
    for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
      floatData[p] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255.0;
    }
  } else {
    for (let i = 0, p = 0; i < data.length; i += 4, p += 3) {
      floatData[p] = data[i] / 255.0;
      floatData[p + 1] = data[i + 1] / 255.0;
      floatData[p + 2] = data[i + 2] / 255.0;
    }
  }
  return new ort.Tensor("float32", floatData, [1, height, width, channels]);
}

async function getOrCreateSession(modelSpec) {
  if (state.sessions[modelSpec.key]) {
    return state.sessions[modelSpec.key];
  }
  els.loadingText.textContent = `Menyiapkan model ${modelSpec.name} (${modelSpec.size_mb} MB)...`;
  const session = await ort.InferenceSession.create(modelSpec.onnx_url, {
    executionProviders: ["wasm"],
  });
  state.sessions[modelSpec.key] = session;
  renderModelCards();
  return session;
}

function renderResult(data) {
  els.resultEmpty.classList.add("hidden");
  els.resultLoading.classList.add("hidden");
  els.resultContent.classList.remove("hidden");

  els.inferenceTime.textContent = `${data.inference_time_ms} ms`;
  els.inferenceTime.classList.remove("hidden");

  const interp = data.interpretation || {};
  els.resultHero.className = `result-hero status-${interp.status || "healthy"}`;
  els.resultBadge.textContent = interp.badge || "Hasil Prediksi";
  els.resultInputInfo.textContent = `${data.image_info.original_size} → ${data.image_info.model_input}`;
  els.resultLabel.textContent = data.predicted_label;
  els.resultConfidence.textContent = `${data.confidence.toFixed(2)}%`;
  els.resultConfidenceBar.style.width = `${Math.min(100, data.confidence)}%`;

  if (interp.extra_metric) {
    els.extraMetricLabel.textContent = interp.extra_metric.label;
    els.extraMetricValue.textContent = `${interp.extra_metric.value.toFixed(2)}%`;
    els.extraMetricBox.classList.remove("hidden");
  } else {
    els.extraMetricBox.classList.add("hidden");
  }

  els.topkList.innerHTML = "";
  data.top_predictions.forEach((item) => {
    const row = document.createElement("div");
    row.className = "topk-item";
    row.innerHTML = `
      <div class="topk-row">
        <span>${item.label}</span>
        <strong class="mono">${item.probability.toFixed(2)}%</strong>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${Math.min(100, item.probability)}%"></div>
      </div>
    `;
    els.topkList.appendChild(row);
  });

  els.interpSummary.textContent = interp.summary || "";
  els.interpRec.textContent = interp.recommendation ? `Rekomendasi: ${interp.recommendation}` : "";

  // Simpan hasil terakhir untuk Botpress dan Tool Cuaca PlantVillage
  state.lastResult = data;
  state.lastWeather = null;
  if (els.followupStatus) {
    els.followupStatus.classList.add("hidden");
    els.followupStatus.textContent = "";
  }

  // Update konteks bar di Botpress Drawer
  if (els.assistantContextBar && els.assistantContextLabel) {
    els.assistantContextLabel.textContent = `${data.model_name}: ${data.predicted_label} (${data.confidence.toFixed(1)}%)`;
    els.assistantContextBar.classList.remove("hidden");
  }

  // Tampilkan Kartu Cuaca Agronomi khusus saat modul PlantVillage aktif
  if (els.weatherCard) {
    if (data.model_key === "plantvillage") {
      els.weatherCard.classList.remove("hidden");
      if (els.weatherResult) els.weatherResult.classList.add("hidden");
      if (els.weatherStatus) {
        els.weatherStatus.textContent = "Cek cuaca lokal untuk saran perawatan tanaman yang kontekstual.";
        els.weatherStatus.classList.remove("hidden");
      }
      if (els.weatherCityInput && !els.weatherCityInput.value.trim()) {
        els.weatherCityInput.value = INTEGRATIONS.DEFAULT_WEATHER_CITY || "Bandung";
      }
    } else {
      els.weatherCard.classList.add("hidden");
    }
  }
}

function renderHistory() {
  if (state.history.length === 0) {
    els.historyList.innerHTML = '<p class="muted small">Belum ada riwayat analisis.</p>';
    return;
  }
  els.historyList.innerHTML = "";
  state.history.forEach((entry) => {
    const card = document.createElement("div");
    card.className = "history-item";
    card.innerHTML = `
      <img src="${entry.thumb}" alt="${entry.predicted_label}" />
      <div class="history-meta">
        <strong>${entry.predicted_label}</strong>
        <span>${entry.confidence.toFixed(1)}% · ${entry.time}</span>
        <span>${entry.model_name}</span>
      </div>
    `;
    els.historyList.appendChild(card);
  });
}

async function runPrediction() {
  const active = getActiveModel();
  if (!active || !active.ready || !state.selectedFile) return;

  showError("");
  els.btnPredict.disabled = true;
  els.resultEmpty.classList.add("hidden");
  els.resultContent.classList.add("hidden");
  els.resultLoading.classList.remove("hidden");

  try {
    if (!window.ort) {
      throw new Error("ONNX Runtime Web belum termuat. Pastikan koneksi internet aktif.");
    }

    const session = await getOrCreateSession(active);
    els.loadingText.textContent = "Menjalankan inferensi CNN di browser...";

    const img = await loadImageElement(state.selectedFile);
    const t0 = performance.now();
    const inputTensor = preprocessImageToTensor(img, active.height, active.width, active.channels);

    const feeds = { [active.input_name]: inputTensor };
    const results = await session.run(feeds);
    const outputData = results[active.output_name].data;
    const elapsedMs = Number((performance.now() - t0).toFixed(1));

    let probsList = [];
    if (active.task_type === "binary" && outputData.length === 1) {
      const pClass1 = Math.max(0, Math.min(1, Number(outputData[0])));
      probsList = [1 - pClass1, pClass1];
    } else {
      const arr = Array.from(outputData, (v) => Number(v));
      const sum = arr.reduce((a, b) => a + b, 0);
      if (sum > 0 && Math.abs(sum - 1) > 0.02) {
        const maxV = Math.max(...arr);
        const exps = arr.map((v) => Math.exp(v - maxV));
        const expSum = exps.reduce((a, b) => a + b, 0);
        probsList = exps.map((v) => v / expSum);
      } else {
        probsList = arr;
      }
    }

    const probsMap = {};
    active.labels.forEach((lbl, idx) => {
      probsMap[lbl] = probsList[idx] ?? 0;
    });

    const ranked = Object.entries(probsMap).sort((a, b) => b[1] - a[1]);
    const [topRawLabel, topConf] = ranked[0];
    const topK = ranked.slice(0, 5);

    const resultPayload = {
      model_key: active.key,
      model_name: active.name,
      raw_label: topRawLabel,
      predicted_label: formatLabel(active.key, topRawLabel),
      confidence: Number((topConf * 100).toFixed(2)),
      inference_time_ms: elapsedMs,
      image_info: {
        original_size: `${img.naturalWidth}×${img.naturalHeight}`,
        model_input: `${active.width}×${active.height}×${active.channels}`,
      },
      top_predictions: topK.map(([lbl, prob]) => ({
        raw_label: lbl,
        label: formatLabel(active.key, lbl),
        probability: Number((prob * 100).toFixed(2)),
      })),
      interpretation: buildInterpretation(active.key, topRawLabel, topConf, probsMap),
    };

    renderResult(resultPayload);

    const reader = new FileReader();
    reader.onload = () => {
      state.history.unshift({
        thumb: reader.result,
        model_name: active.name,
        predicted_label: resultPayload.predicted_label,
        confidence: resultPayload.confidence,
        time: new Date().toLocaleTimeString("id-ID"),
      });
      if (state.history.length > 12) state.history.pop();
      renderHistory();
    };
    reader.readAsDataURL(state.selectedFile);
  } catch (err) {
    els.resultLoading.classList.add("hidden");
    els.resultEmpty.classList.remove("hidden");
    showError(err.message || "Gagal menjalankan inferensi di browser.");
  } finally {
    updatePredictButton();
  }
}

async function initApp() {
  try {
    const res = await fetch("./models/manifest.json");
    if (!res.ok) throw new Error("Gagal memuat ./models/manifest.json");
    const manifest = await res.json();

    state.models = MODEL_META.map((meta) => {
      const m = manifest[meta.key];
      return {
        ...meta,
        ready: Boolean(m),
        onnx_url: m ? m.onnx_url : "",
        labels: m ? m.labels : [],
        input_name: m ? m.input_name : "input",
        output_name: m ? m.output_name : "Identity:0",
        height: m ? m.height : 150,
        width: m ? m.width : 150,
        channels: m ? m.channels : 3,
        size_mb: m ? m.size_mb : 0,
      };
    });

    const readyCount = state.models.filter((m) => m.ready).length;
    els.globalStatus.textContent = `${readyCount} / ${state.models.length} Model Siap`;
    els.globalStatus.className = "status-pill " + (readyCount === state.models.length ? "status-ready" : "status-partial");

    renderModelCards();
    renderActiveModelPanel();
  } catch (err) {
    els.globalStatus.textContent = "Gagal memuat model";
    els.globalStatus.className = "status-pill status-partial";
    showError("Gagal memuat manifest model: " + err.message);
  }
}

els.btnPredict.addEventListener("click", runPrediction);

els.dropzone.addEventListener("click", (e) => {
  if (e.target === els.btnClearFile) return;
  els.fileInput.click();
});

els.fileInput.addEventListener("change", (e) => {
  if (e.target.files && e.target.files[0]) setSelectedFile(e.target.files[0]);
});

els.dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  els.dropzone.classList.add("dragover");
});

els.dropzone.addEventListener("dragleave", () => {
  els.dropzone.classList.remove("dragover");
});

els.dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  els.dropzone.classList.remove("dragover");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    setSelectedFile(e.dataTransfer.files[0]);
  }
});

els.btnClearFile.addEventListener("click", (e) => {
  e.stopPropagation();
  setSelectedFile(null);
});

els.btnClearHistory.addEventListener("click", () => {
  state.history = [];
  renderHistory();
});

// =========================================================================
// Day 10 Integrations: Weather Tool (Module 35) & Botpress AI Assistant
// =========================================================================
function setFollowupStatus(msg) {
  if (!els.followupStatus) return;
  els.followupStatus.textContent = msg;
  els.followupStatus.classList.remove("hidden");
}

function buildDiagnosisPrompt() {
  const r = state.lastResult;
  if (!r) {
    return "Halo AI Diagnosis Assistant, saya ingin bertanya tentang modul Pneumonia, Diabetic Retinopathy, atau PlantVillage pada aplikasi AI Multi-Diagnosis.";
  }
  const weatherLine = state.lastWeather
    ? ` Kondisi cuaca lokal di ${state.lastWeather.city}: ${state.lastWeather.tempC}°C, kelembapan ${state.lastWeather.humidity}%, ${state.lastWeather.desc}.`
    : "";
  return (
    `Halo AI Assistant, saya baru saja menjalankan analisis di AI Multi-Diagnosis.\n` +
    `- Modul: ${r.model_name}\n` +
    `- Hasil Prediksi: ${r.predicted_label}\n` +
    `- Tingkat Keyakinan: ${r.confidence.toFixed(2)}%${weatherLine}\n` +
    `Bisa jelaskan arti hasil ini, gejala utama, dan langkah tindak lanjut yang disarankan?`
  );
}

async function copyTextSafe(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

// --- 1. Botpress AI Diagnosis Assistant Drawer ---
function loadBotpressUrl(url) {
  const cleanUrl = (url || "").trim();
  if (!cleanUrl || !els.botpressIframe || !els.botpressSetupNotice) return false;
  els.botpressIframe.src = cleanUrl;
  els.botpressIframe.classList.remove("hidden");
  els.botpressSetupNotice.classList.add("hidden");
  return true;
}

function toggleAssistantDrawer(forceOpen) {
  if (!els.assistantDrawer || !els.assistantFab) return;
  const shouldOpen = typeof forceOpen === "boolean"
    ? forceOpen
    : els.assistantDrawer.classList.contains("hidden");
  if (shouldOpen) {
    els.assistantDrawer.classList.remove("hidden");
    els.assistantFab.classList.add("hidden");
  } else {
    els.assistantDrawer.classList.add("hidden");
    els.assistantFab.classList.remove("hidden");
  }
}

if (els.btnOpenAssistant) {
  els.btnOpenAssistant.addEventListener("click", () => toggleAssistantDrawer(true));
}
if (els.assistantFab) {
  els.assistantFab.addEventListener("click", () => toggleAssistantDrawer(true));
}
if (els.btnCloseAssistant) {
  els.btnCloseAssistant.addEventListener("click", () => toggleAssistantDrawer(false));
}
if (els.btnLoadBotpressTemp) {
  els.btnLoadBotpressTemp.addEventListener("click", () => {
    const url = els.botpressTempUrl ? els.botpressTempUrl.value.trim() : "";
    if (!url.startsWith("http")) {
      alert("Masukkan URL Botpress yang valid (diawali https://).");
      return;
    }
    loadBotpressUrl(url);
  });
}
if (els.btnCopyContext) {
  els.btnCopyContext.addEventListener("click", async () => {
    const ok = await copyTextSafe(buildDiagnosisPrompt());
    els.btnCopyContext.textContent = ok ? "Tersalin!" : "Gagal Salin";
    setTimeout(() => {
      els.btnCopyContext.textContent = "Salin Prompt";
    }, 2000);
  });
}
if (els.btnAskAssistant) {
  els.btnAskAssistant.addEventListener("click", async () => {
    await copyTextSafe(buildDiagnosisPrompt());
    toggleAssistantDrawer(true);
    setFollowupStatus("Prompt hasil diagnosis disalin ke clipboard — langsung paste di chat AI Assistant.");
  });
}

// --- 2. Tool Cuaca Agronomi (Pola Module 35: wttr.in + fallback Open-Meteo) ---
function buildAgronomyAdvice(rawLabel, weather) {
  const lbl = (rawLabel || "").toLowerCase();
  const temp = Number(weather.tempC);
  const hum = Number(weather.humidity);
  const descLower = (weather.desc || "").toLowerCase();
  const isRainy = /(rain|drizzle|shower|storm|thunder|hujan|gerimis)/.test(descLower);
  const isFungal = /(blight|rust|mold|mildew|spot|scab|rot|scorch|esca)/.test(lbl);
  const isBacterial = /(bacterial|haunglongbing|greening)/.test(lbl);
  const isMite = /(mite|spider)/.test(lbl);
  const isHealthy = lbl.includes("healthy");

  if (isHealthy) {
    if (hum >= 80 || isRainy) {
      return `Daun terpantau sehat, namun kelembapan tinggi (${hum}%) / hujan di ${weather.city} meningkatkan risiko jamur preventif. Pastikan drainase baik dan hindari penyiraman daun di sore/malam hari.`;
    }
    if (temp >= 32) {
      return `Daun terpantau sehat. Suhu cukup panas (${temp}°C) di ${weather.city} — jaga kelembapan tanah dengan penyiraman pagi/sore dan mulsa organik.`;
    }
    return `Daun terpantau sehat dan cuaca di ${weather.city} (${temp}°C, RH ${hum}%) cukup kondusif. Lanjutkan pemupukan berimbang dan inspeksi rutin mingguan.`;
  }

  if (isFungal) {
    if (hum >= 75 || isRainy) {
      return `Waspada tinggi! Penyakit jamur berkembang cepat pada kelembapan ${hum}%${isRainy ? " dan kondisi hujan/gerimis" : ""} di ${weather.city}. Pangkas daun terinfeksi, perbaiki sirkulasi udara, dan aplikasikan fungisida setelah hujan reda agar tidak tercuci.`;
    }
    return `Cuaca relatif lebih kering (RH ${hum}%, ${temp}°C) di ${weather.city}, membantu memperlambat spora jamur. Waktu yang baik untuk memangkas daun sakit dan melakukan penyemprotan fungisida preventif pagi/sore hari.`;
  }

  if (isBacterial) {
    if (isRainy || hum >= 75) {
      return `Percikan air hujan & kelembapan tinggi (${hum}%) mempercepat penularan bakteri antar daun. Hindari aktivitas pemangkasan saat daun basah dan pisahkan tanaman terinfeksi.`;
    }
    return `Lakukan sanitasi alat kebun, buang daun terinfeksi, dan hindari penyiraman dari atas tajuk (overhead watering) agar bakteri tidak menyebar.`;
  }

  if (isMite) {
    if (temp >= 30 && hum <= 60) {
      return `Cuaca panas (${temp}°C) dan kering (RH ${hum}%) di ${weather.city} memicu ledakan hama tungau. Semprot bagian bawah daun dengan air lembut atau neem oil/akarisida di sore hari.`;
    }
    return `Periksa permukaan bawah daun secara berkala dan aplikasikan minyak nimba (neem oil) atau akarisida sesuai dosis anjuran.`;
  }

  return `Dengan cuaca ${weather.desc} (${temp}°C, RH ${hum}%) di ${weather.city}, isolasi bagian tanaman yang bergejala, kendalikan serangga vektor, dan konsultasikan langkah pengendalian ke penyuluh pertanian.`;
}

async function fetchWeatherFromWttr(city) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const cur = data.current_condition && data.current_condition[0];
    if (!cur) throw new Error("Data wttr.in kosong");
    return {
      city,
      source: "wttr.in",
      tempC: cur.temp_C,
      feelsLikeC: cur.FeelsLikeC,
      humidity: cur.humidity,
      desc: (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value) || "Clear",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWeatherFromOpenMeteo(city) {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );
  if (!geoRes.ok) throw new Error("Geocoding gagal");
  const geo = await geoRes.json();
  if (!geo.results || !geo.results.length) throw new Error(`Kota "${city}" tidak ditemukan.`);
  const loc = geo.results[0];
  const wxRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code`
  );
  if (!wxRes.ok) throw new Error("Forecast Open-Meteo gagal");
  const wx = await wxRes.json();
  const c = wx.current;
  const codeMap = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    80: "Rain showers",
    95: "Thunderstorm",
  };
  return {
    city: loc.name,
    source: "Open-Meteo",
    tempC: Math.round(c.temperature_2m),
    feelsLikeC: Math.round(c.apparent_temperature),
    humidity: Math.round(c.relative_humidity_2m),
    desc: codeMap[c.weather_code] || "Cloudy",
  };
}

async function handleFetchWeather() {
  const city = (els.weatherCityInput && els.weatherCityInput.value.trim()) || INTEGRATIONS.DEFAULT_WEATHER_CITY || "Bandung";
  if (els.btnFetchWeather) els.btnFetchWeather.disabled = true;
  if (els.weatherResult) els.weatherResult.classList.add("hidden");
  if (els.weatherStatus) {
    els.weatherStatus.textContent = `Mengambil data cuaca real-time untuk ${city} (wttr.in)...`;
    els.weatherStatus.classList.remove("hidden");
  }

  try {
    let weather;
    try {
      weather = await fetchWeatherFromWttr(city);
    } catch {
      weather = await fetchWeatherFromOpenMeteo(city);
    }
    state.lastWeather = weather;
    if (els.wTemp) els.wTemp.textContent = `${weather.tempC}°C`;
    if (els.wHumidity) els.wHumidity.textContent = `${weather.humidity}%`;
    if (els.wCond) els.wCond.textContent = weather.desc;
    if (els.wAdvice) {
      const rawLabel = state.lastResult ? state.lastResult.raw_label : "";
      els.wAdvice.textContent = buildAgronomyAdvice(rawLabel, weather);
    }
    if (els.weatherStatus) els.weatherStatus.classList.add("hidden");
    if (els.weatherResult) els.weatherResult.classList.remove("hidden");
  } catch (err) {
    if (els.weatherStatus) {
      els.weatherStatus.textContent = `Gagal memuat cuaca: ${err.message}`;
      els.weatherStatus.classList.remove("hidden");
    }
  } finally {
    if (els.btnFetchWeather) els.btnFetchWeather.disabled = false;
  }
}

if (els.btnFetchWeather) {
  els.btnFetchWeather.addEventListener("click", handleFetchWeather);
}
if (els.weatherCityInput) {
  els.weatherCityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleFetchWeather();
    }
  });
}

function initIntegrations() {
  if (INTEGRATIONS.BOTPRESS_CHAT_URL) {
    loadBotpressUrl(INTEGRATIONS.BOTPRESS_CHAT_URL);
  }
  if (els.weatherCityInput && INTEGRATIONS.DEFAULT_WEATHER_CITY) {
    els.weatherCityInput.value = INTEGRATIONS.DEFAULT_WEATHER_CITY;
  }
}

initIntegrations();
initApp();
