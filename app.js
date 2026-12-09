// 100% Client-Side CNN Inference using ONNX Runtime Web (Zero Backend Required)
if (window.ort) {
  ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  ort.env.wasm.numThreads = 1;
}

// =========================================================================
// Interactive Minimalist Neural Constellation Background (Adobe .ase Theme)
// =========================================================================
(function initInteractiveBackground() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let particles = [];
  let ripples = [];
  const pointer = { x: -9999, y: -9999, active: false };

  const COLORS = {
    teal: "47, 108, 128",       // #2F6C80
    terracotta: "128, 71, 43",  // #80472B
    sky: "245, 252, 255",       // #F5FCFF
    mint: "245, 255, 251",      // #F5FFFB
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.max(24, Math.min(54, Math.floor((width * height) / 28000)));
    if (particles.length !== targetCount) {
      particles = Array.from({ length: targetCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1.8 + Math.random() * 2.2,
        tone: i % 3 === 0 ? COLORS.terracotta : COLORS.teal,
      }));
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  });
  window.addEventListener("mouseleave", () => {
    pointer.active = false;
  });
  window.addEventListener("click", (e) => {
    ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 130, alpha: 0.24 });
    if (ripples.length > 6) ripples.shift();
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Soft ambient cursor glow in sky/mint palette
    if (pointer.active) {
      const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 190);
      grad.addColorStop(0, `rgba(${COLORS.teal}, 0.08)`);
      grad.addColorStop(0.5, `rgba(${COLORS.terracotta}, 0.03)`);
      grad.addColorStop(1, "rgba(255, 249, 246, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 190, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 2.6;
      rp.alpha *= 0.96;
      if (rp.r >= rp.maxR || rp.alpha < 0.01) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${COLORS.teal}, ${rp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Update & draw neural particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Gentle magnetic response near cursor
      if (pointer.active) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 20 && dist < 170) {
          p.x += (dx / dist) * 0.25;
          p.y += (dy / dist) * 0.25;
        }
        if (dist < 155) {
          const a = (1 - dist / 155) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(${COLORS.terracotta}, ${a.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      // Connect nearby nodes
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 135) {
          const a = (1 - dist / 135) * 0.14;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${COLORS.teal}, ${a.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.tone}, 0.28)`;
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }

  resize();
  animate();
})();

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
    subtitle: "Chest X-Ray Radiograph",
    task_type: "binary",
    description: "Deteksi Pneumonia atau paru-paru Normal dari citra Chest X-Ray.",
    upload_hint: "Unggah gambar Chest X-Ray (JPG, JPEG, atau PNG)",
  },
  {
    key: "diabetic_retinopathy",
    name: "Diabetic Retinopathy",
    subtitle: "Fundus Retina — 5 Stadium",
    task_type: "multiclass",
    description: "Klasifikasi 5 stadium keparahan Diabetic Retinopathy dari citra fundus retina.",
    upload_hint: "Unggah gambar Fundus Retina berwarna (PNG atau JPG)",
  },
  {
    key: "plantvillage",
    name: "PlantVillage Disease",
    subtitle: "Penyakit Daun — 38 Kelas",
    task_type: "multiclass",
    description: "Identifikasi 38 kombinasi spesies tanaman & penyakit daun dari foto daun RGB.",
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
    return rawLabel.replace("___", " — ").replaceAll("_", " ").trim();
  }
  if (modelKey === "diabetic_retinopathy") {
    const map = {
      No_DR: "0 - No DR (Sehat)",
      Mild: "1 - Mild DR (Ringan)",
      Moderate: "2 - Moderate DR (Sedang)",
      Severe: "3 - Severe DR (Berat)",
      Proliferate_DR: "4 - Proliferative DR (Sangat Berat)",
    };
    return map[rawLabel] || rawLabel;
  }
  if (modelKey === "pneumonia") {
    return rawLabel.toUpperCase() === "PNEUMONIA"
      ? "Pneumonia (Terindikasi Infeksi)"
      : "Normal (Paru-paru Sehat)";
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
        ? "Citra X-Ray tidak menunjukkan indikasi infiltrat pneumonia yang signifikan menurut model CNN."
        : "Model mendeteksi pola yang konsisten dengan Pneumonia pada citra X-Ray dada.",
      recommendation: isHealthy
        ? "Tetap konfirmasi dengan dokter atau radiologi bila pasien memiliki gejala klinis."
        : "Segera lakukan evaluasi klinis dan pemeriksaan lanjutan oleh dokter spesialis paru / radiologi.",
    };
  }

  if (modelKey === "diabetic_retinopathy") {
    const isHealthy = topLabel === "No_DR";
    const drRisk = Math.max(0, Math.min(1, 1 - (probsMap["No_DR"] || 0)));
    const notes = {
      No_DR: "Tidak terdeteksi tanda retinopati diabetik pada citra fundus retina.",
      Mild: "Terindikasi stadium ringan (mikroaneurisma awal pada pembuluh darah retina).",
      Moderate: "Terindikasi stadium sedang (kerusakan/penyumbatan pembuluh darah retina lebih terlihat).",
      Severe: "Terindikasi stadium berat (banyak pembuluh darah tersumbat, risiko komplikasi tinggi).",
      Proliferate_DR: "Terindikasi stadium proliferatif / lanjut (pertumbuhan pembuluh darah abnormal yang rapuh).",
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
    badge: isHealthy ? `${crop} — Sehat` : `${crop} — ${condition}`,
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

initApp();
