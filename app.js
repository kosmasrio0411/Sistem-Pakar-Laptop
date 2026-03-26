// ══════════════════════════════════════════════
//  app.js — UI Logic & Inference Engine
//  Requires: rules.js loaded before this file
// ══════════════════════════════════════════════

// ── STATE ──
let selectedGejala  = new Set();
let diagnosisResult = [];
let firedRules      = [];
let qaAnswers        = {};
let qaHistory        = [];
let qaCurrentSymptRom = null;
const CF_WEIGHT = {
  YES: 1.0,
  UNSURE: 0.3,
  NO: 0.0
};

// ── NAVIGATION ──
let currentPage = 1;

function goTo(n) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + n).classList.add('active');
  document.querySelectorAll('.step').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i + 1 === n) s.classList.add('active');
    else if (i + 1 < n) s.classList.add('done');
  });
  currentPage = n;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (n === 3 && qaHistory.length === 0) renderQA();
}

// ── BUILD KB TABLES ──
function buildKBTables() {
  const gt = document.getElementById('gejala-table');
  GEJALA.forEach(g => {
    gt.innerHTML += `<tr><td><span class="code">${g.id}</span></td><td style="font-size:13px">${g.label}</td><td><span class="tag tag-blue">${g.kategori}</span></td></tr>`;
  });
  const rt = document.getElementById('rules-table');
  RULES.forEach(r => {
    const conds = r.conditions.map(c => `<span class="code">${c}</span>`).join(' ∧ ');
    const neg = r.negCond.length ? ' ∧ ¬' + r.negCond.map(c => `<span class="code">${c}</span>`).join(' ∧ ¬') : '';
    rt.innerHTML += `<tr><td><span class="code">${r.id}</span></td><td style="font-size:12px">${conds}${neg}</td><td><span class="tag tag-green" style="font-size:11px">${r.diagnosis}</span><div style="font-size:11px;color:var(--gray-500);margin-top:2px">${DIAGNOSA[r.diagnosis].nama}</div></td><td style="font-weight:600;color:${r.cf >= 0.85 ? 'var(--red)' : r.cf >= 0.75 ? 'var(--amber)' : 'var(--gray-500)'}">${(r.cf * 100).toFixed(0)}%</td></tr>`;
  });
  const dt = document.getElementById('diagnosa-table');
  Object.entries(DIAGNOSA).forEach(([kode, d]) => {
    dt.innerHTML += `<tr><td><span class="code">${kode}</span></td><td style="font-size:13px;font-weight:500">${d.nama}</td><td style="font-size:12px;color:var(--gray-600)">${d.penyebab.slice(0, 2).join(', ')}</td></tr>`;
  });
}

function switchKB(panel, btn) {
  document.querySelectorAll('.kb-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.kb-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('kb-' + panel).classList.add('active');
}

// ── INFERENCE HELPERS ──
function getActiveRules(answers) {
  return RULES.filter(rule => {
    for (const sym of rule.conditions) { if (answers[sym] === false) return false; }
    return true;
  });
}

function getNextSymptom(answers) {
  for (const g of GEJALA) { if (!(g.id in answers)) return g.id; }
  return null;
}

function getMatchingRules(answers) {
  return RULES.filter(rule => {
    const posOK = rule.conditions.every(c => answers[c] === true);
    const negOK = rule.negCond.every(c => answers[c] !== true);
    return posOK && negOK;
  });
}

function getWhyText(symptomId) {
  const related = RULES.filter(r => r.conditions.includes(symptomId));
  if (related.length === 0) return `Gejala ini ditanyakan untuk kelengkapan data diagnosis sistem.`;
  let text = `<strong>Pertanyaan ini penting karena jawabannya membantu sistem mengevaluasi kemungkinan berikut:</strong><br><br>`;
  const uniqueNames = [...new Set(related.map(r => DIAGNOSA[r.diagnosis].nama))];
  uniqueNames.forEach(nama => { text += `• <em>${nama}</em><br>`; });
  text += `<br>Jawaban Anda akan membantu mempersempit diagnosis.`;
  return text;
}

// ── Q&A RENDERING ──
function renderQA() {
  const chatEl = document.getElementById('qa-chat');
  const questionEl = document.getElementById('qa-current-question');
  const answerRow = document.getElementById('qa-answer-row');
  const progressFill = document.getElementById('qa-progress-fill');
  const progressText = document.getElementById('qa-progress-text');
  const nextSym = getNextSymptom(qaAnswers);
  const totalQuestions = GEJALA.length;
  const answeredCount = qaHistory.length;
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 100;
  progressFill.style.width = progress + '%';
  progressText.textContent = `Progress: ${answeredCount} dari ${totalQuestions} pertanyaan`;

  chatEl.innerHTML = '';
  qaHistory.forEach((entry, i) => {
    const g = GEJALA.find(x => x.id === entry.id);
    const label = g ? g.label : entry.id;
    chatEl.innerHTML += `<div class="qa-msg assistant"><div class="qa-avatar">🤖</div><div class="qa-bubble"><div class="qa-question-num">Pertanyaan #${i + 1}</div>Apakah Anda mengalami: <strong>${label}</strong>?</div></div>`;
    const aIcon = 
      entry.weight === CF_WEIGHT.YES ? '✅' :
      entry.weight === CF_WEIGHT.UNSURE ? '🤔' :
      entry.weight === CF_WEIGHT.NO ? '❌' : '❓';
    const aClass = 
      entry.weight === CF_WEIGHT.YES ? 'yes' :
      entry.weight === CF_WEIGHT.UNSURE ? 'unsure' :
      entry.weight === CF_WEIGHT.NO ? 'no' : 'unknown';
    const aText =
      entry.weight === CF_WEIGHT.YES ? 'Ya, saya mengalami ini' :
      entry.weight === CF_WEIGHT.UNSURE ? 'Ragu-ragu / tidak yakin' :
      entry.weight === CF_WEIGHT.NO ? 'Tidak, saya tidak mengalami ini' : 'Tidak diketahui';
    chatEl.innerHTML += `<div class="qa-msg user"><div class="qa-avatar">${aIcon}</div><div class="qa-bubble ${aClass}">${aText}</div></div>`;
  });

  if (nextSym === null) {
    answerRow.style.display = 'none';
    selectedGejala.clear();
    Object.entries(qaAnswers).forEach(([sym, weight]) => { if (weight > 0) selectedGejala.add(sym); });
    questionEl.innerHTML = `<div class="qa-done-msg">✅ Analisis selesai! Menampilkan hasil...</div>`;
    setTimeout(() => { runDiagnosis(); goTo(4); }, 600);
    return;
  }

  qaCurrentSymptom = nextSym;
  const g = GEJALA.find(x => x.id === nextSym);
  const gLabel = g ? g.label : nextSym;
  const whyId = 'why-' + qaHistory.length;
  questionEl.innerHTML = `<div class="qa-msg assistant"><div class="qa-avatar">🤖</div><div class="qa-bubble"><div class="qa-question-num">❓ Pertanyaan #${qaHistory.length + 1}</div><div class="qa-question-text">Apakah Anda mengalami gejala berikut?<br><br><strong>${gLabel}</strong></div><button class="qa-why-toggle" onclick="document.getElementById('${whyId}').classList.toggle('open');this.querySelector('span').textContent=document.getElementById('${whyId}').classList.contains('open')?'▲':'▼'">🤔 Mengapa pertanyaan ini? <span>▼</span></button><div class="qa-why-body" id="${whyId}">${getWhyText(nextSym)}</div></div></div>`;
  answerRow.style.display = 'flex';
  setTimeout(() => { const container = document.getElementById('qa-container'); container.scrollTop = container.scrollHeight; }, 50);
}

function answerQuestion(type) {
  let weight;

  if (type === 'yes') weight = CF_WEIGHT.YES;
  else if (type === 'unsure') weight = CF_WEIGHT.UNSURE;
  else weight = CF_WEIGHT.NO;

  qaAnswers[qaCurrentSymptom] = weight;

  qaHistory.push({
    id: qaCurrentSymptom,
    weight
  });

  qaCurrentSymptom = null;
  renderQA();
}

function resetQA() {
  qaAnswers = {}; qaHistory = []; qaCurrentSymptom = null;
  selectedGejala.clear();
  renderQA();
}

// ── FORWARD CHAINING ──
function runDiagnosis() {
  const cfAccum = {};
  firedRules = [];
  RULES.forEach(rule => {
    const condWeights = rule.conditions.map(c => qaAnswers[c] || 0);
    const allPositive = condWeights.every(w => w > 0);
    const negOK = rule.negCond.every(c => (qaAnswers[c] || 0) === 0);
    if (allPositive && negOK) {
      const minWeight = Math.min(...condWeights);
      const effectiveCF = rule.cf * minWeight;
      firedRules.push({ ...rule, effectiveCF, minWeight });
      if (!cfAccum[rule.diagnosis]) cfAccum[rule.diagnosis] = [];
      cfAccum[rule.diagnosis].push(effectiveCF);
    }
  });
  diagnosisResult = [];
  Object.entries(cfAccum).forEach(([diag, cfs]) => {
    let combined = cfs[0];
    for (let i = 1; i < cfs.length; i++) combined = combined + cfs[i] * (1 - combined);
    diagnosisResult.push({ diag, cf: combined, cfs, d: DIAGNOSA[diag] });
  });
  diagnosisResult.sort((a, b) => b.cf - a.cf);
  renderResults();
  goTo(4);
}

// ── RENDER RESULTS ──
function renderResults() {
  const container = document.getElementById('results-container');
  container.innerHTML = '';
  if (diagnosisResult.length === 0) {
    container.innerHTML = `<div class="no-result"><div class="big">🔍</div><p>Tidak ada diagnosa yang cocok dengan gejala yang dipilih.<br>Coba pilih lebih banyak gejala yang sesuai.</p></div>`;
    return;
  }
  container.innerHTML += `<div class="card" style="border-left:4px solid var(--blue);padding:1rem 1.25rem;margin-bottom:1.5rem"><div style="font-size:12px;color:var(--gray-500);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">Gejala yang Dilaporkan (${selectedGejala.size})</div><div style="display:flex;flex-wrap:wrap;gap:6px">${[...selectedGejala].map(id => `<span class="tag tag-blue">${id}: ${GEJALA.find(g => g.id === id).label.substring(0, 30)}...</span>`).join('')}</div><div style="margin-top:.75rem;font-size:12.5px;color:var(--gray-600)">Rule yang aktif: <strong>${firedRules.length}</strong> dari ${RULES.length} rule | Diagnosa teridentifikasi: <strong>${diagnosisResult.length}</strong></div></div>`;

  diagnosisResult.forEach((res, i) => {
    const level = res.cf >= 0.80 ? 'high' : res.cf >= 0.60 ? 'medium' : 'low';
    const levelText = res.cf >= 0.80 ? 'Keyakinan Tinggi' : res.cf >= 0.60 ? 'Keyakinan Sedang' : 'Keyakinan Rendah';
    const firedForThis = firedRules.filter(r => r.diagnosis === res.diag);
    const symsHtml = firedForThis.flatMap(r => r.conditions).filter((v, idx, a) => a.indexOf(v) === idx).map(gid => { const g = GEJALA.find(x => x.id === gid); return g ? `<li><span class="code">${gid}</span> ${g.label.substring(0, 28)}…</li>` : ''; }).join('');
    const traceHtml = firedForThis.map(r => `<div class="rule-trace"><span style="font-weight:500;color:var(--gray-700)">[${r.id}]</span><span class="op"> IF </span><span class="fact">${r.conditions.map(c => { const w = qaAnswers[c] || 0; return c + (w >= 1 ? ' ✓' : w > 0 ? ' ~' : ''); }).join(' AND ')}</span>${r.negCond.length ? `<span class="op"> AND NOT </span><span class="fact">${r.negCond.join(' AND NOT ')}</span>` : ''}<span class="op"> → THEN </span><span class="then">${res.diag} (${res.d.nama})</span><span class="cf"> [CF_rule=${(r.cf * 100).toFixed(0)}% × bobot=${(r.minWeight * 100).toFixed(0)}% = ${(r.effectiveCF * 100).toFixed(0)}%]</span><br><span style="color:var(--gray-500);font-size:11px">// ${r.desc}</span></div>`).join('');
    const combineHtml = res.cfs.length > 1 ? `<div style="background:var(--amber-lt);border:1px solid #FDE68A;border-radius:6px;padding:8px 12px;font-size:12px;margin-top:6px"><strong>Kombinasi CF:</strong> ${res.cfs.map(cf => (cf * 100).toFixed(0) + '%').join(' + ')} → CF_final = <strong>${(res.cf * 100).toFixed(0)}%</strong><br><span style="color:var(--gray-500)">Formula: CF_n = CF_n-1 + CF_n × (1 − CF_n-1)</span></div>` : '';

    container.innerHTML += `<div class="diagnosa-card ${level}"><div class="diagnosa-header"><div class="diagnosa-rank">${i + 1}</div><div><div class="diagnosa-name">${res.d.nama}</div><div style="font-size:12px;color:var(--gray-500);margin-top:2px">${levelText} • ${firedForThis.length} rule aktif</div></div><div class="diagnosa-cf-bar"><div class="cf-value">${(res.cf * 100).toFixed(0)}%</div><div class="cf-label">CERTAINTY FACTOR</div><div class="progress-bar" style="margin-top:4px"><div class="progress-fill" style="width:${res.cf * 100}%"></div></div></div></div><div class="detail-sections"><div class="detail-box"><div class="detail-box-title" style="color:var(--red)">⚡ Penyebab</div><ul>${res.d.penyebab.map(p => `<li>${p}</li>`).join('')}</ul></div><div class="detail-box"><div class="detail-box-title" style="color:var(--green)">🔧 Solusi Perbaikan</div><ul>${res.d.solusi.map(s => `<li>${s}</li>`).join('')}</ul></div><div class="detail-box"><div class="detail-box-title" style="color:var(--blue)">📋 Gejala Terkait</div><ul>${symsHtml}</ul></div></div><div class="exp-container" style="margin-top:1rem"><div class="exp-header" onclick="toggleExp(this)"><span style="font-size:16px">💬</span><h4>Explanation Facility — Bagaimana sistem menyimpulkan ini?</h4><span class="exp-arrow">▼</span></div><div class="exp-body"><div class="why-box"><h5>❓ WHY — Mengapa diagnosa ini muncul?</h5><p>Sistem mengidentifikasi <strong>${res.d.nama}</strong> karena terdapat <strong>${firedForThis.length} aturan (rule)</strong> dalam basis pengetahuan yang terpenuhi oleh gejala yang Anda laporkan. Certainty Factor gabungan sebesar <strong>${(res.cf * 100).toFixed(0)}%</strong> diperoleh dengan mengkombinasikan CF dari setiap rule yang aktif menggunakan formula: <em>CF_combined = CF₁ + CF₂×(1−CF₁)</em>.</p></div><div class="how-box"><h5>⚙️ HOW — Trace Rule yang Aktif</h5>${traceHtml}${combineHtml}</div></div></div></div>`;
  });
}

function toggleExp(header) {
  const arrow = header.querySelector('.exp-arrow');
  const body = header.nextElementSibling;
  arrow.classList.toggle('open');
  body.classList.toggle('open');
}

// ── INIT ──
buildKBTables();
