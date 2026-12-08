/* Zero2Tofel — التوفل في أربعة أشهر — موقع تعلم تفاعلي (المرحلة 1) */
(function () {
"use strict";
const CFG = window.APP_CONFIG || {};
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const D = { days: [], words: [], weeks: [], rules: [], a1: [] };
const RULE = {}, RULE_BY_DAY = {};
const LEVELS = [
  { id: "a1", name: "A1", title: "مراجعة الأساسيات", eq: "1 – 1.5", color: "var(--lv-a1)", weeks: [], optional: true },
  { id: "a2", name: "A2", title: "الأساس", eq: "2 – 2.5", color: "var(--lv-a2)", weeks: [1, 2, 3, 4] },
  { id: "b1", name: "B1", title: "الجملة الأكاديمية", eq: "3 – 3.5", color: "var(--lv-b1)", weeks: [5, 6, 7, 8] },
  { id: "b2", name: "B2", title: "إتقان المهام", eq: "4", color: "var(--lv-b2)", weeks: [9, 10, 11, 12] },
  { id: "b2p", name: "B2+", title: "هدف 4.5", eq: "4.5", color: "var(--lv-b2p)", weeks: [13, 14, 15, 16] },
];
const CAT = { R: "قراءة", L: "استماع", W: "كتابة", S: "محادثة", V: "مفردات", G: "قواعد", P: "نطق", T: "اختبار وخطة" };
const POS = { n: "اسم", v: "فعل", adj: "صفة", adv: "ظرف", phr: "عبارة", prep: "حرف جر", conj: "أداة ربط" };
const SRS_DAYS = [0, 1, 3, 7, 14, 30, 30];

/* ---------------- helpers ---------------- */
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = s => String(s ?? "").replace(/`([^`]+)`/g, '<span class="en">$1</span>');
const plain = s => String(s ?? "").replace(/<[^>]+>/g, "").replace(/`/g, "");
const norm = s => String(s ?? "").toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:"]/g, "").replace(/\s+/g, " ").trim();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = () => ymd(new Date());
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5);
const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const AR_MON = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const dateAr = iso => { const d = new Date(iso + "T00:00:00"); return `${AR_DAYS[d.getDay()]} ${d.getDate()} ${AR_MON[d.getMonth()]}`; };

const ICON = {
  hand:'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6.5 6.5 0 0 1-6.5 6.5h-.6a6 6 0 0 1-4.6-2.2L4.6 15a1.6 1.6 0 0 1 2.4-2.1L9 15"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  path:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17v-5a4 4 0 0 1 4-4h6"/><path d="M8 19h6a4 4 0 0 0 4-4v-1"/>',
  review:'<path d="M20 11a8 8 0 0 0-14.9-4"/><path d="M4 3v4h4"/><path d="M4 13a8 8 0 0 0 14.9 4"/><path d="M20 21v-4h-4"/>',
  book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H20v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H20"/><path d="M9 7h7"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.6 2-5 .7 1.1 1.4 1.7 2.4 2C11.5 7.5 11 5.5 12 3z"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>', check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  flag:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4"/>',
  play:'<path d="M8 5.5v13l11-6.5z"/>', pause:'<path d="M9 5v14M15 5v14"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  fwd:'<path d="M19 12H5M11 6l-6 6 6 6"/>', back:'<path d="m9 6 6 6-6 6"/>', chev:'<path d="m15 6-6 6 6 6"/>',
  ext:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  text:'<path d="M4 6h16M4 12h11M4 18h7"/>', cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
  out:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  share:'<path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
};
const ic = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;
const CATC = { R: "#2E90FA", L: "#12B76A", W: "#9B5DE5", S: "#F0567A", V: "#FF8A00", G: "#5B5BF6", P: "#06AED4", T: "#667085" };
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2200); }
let TTS = null, speakSeq = 0;
let ttsKnown = !(window.claude && typeof window.claude.use === "function");
const ttsReady = ttsKnown ? Promise.resolve() : Promise.race([
  window.claude.use("tts").then(t => { TTS = t; }).catch(() => { TTS = null; }),
  new Promise(r => setTimeout(r, 4000)),
]).then(() => { ttsKnown = true; });
const GOOD_VOICE = /(Google US English|Natural|Neural|Enhanced|Premium|Samantha|Aria|Jenny|Guy|Microsoft (Aria|Jenny|Guy))/i;
function bestVoice() {
  try {
    const vs = speechSynthesis.getVoices().filter(v => /^en[-_](US|GB)/i.test(v.lang));
    return vs.find(v => GOOD_VOICE.test(v.name) && /US/i.test(v.lang)) || vs.find(v => GOOD_VOICE.test(v.name)) || vs.find(v => /en[-_]US/i.test(v.lang) && !v.localService) || vs.find(v => /en[-_]US/i.test(v.lang)) || vs[0];
  } catch (e) { return null; }
}
let curText = "";
function deviceSpeak(t, rate) {
  curText = t;
  try {
    const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = 0.95 * rate; u.pitch = 1;
    const v = bestVoice(); if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { toast("الصوت غير متاح في هذا المتصفح"); }
}
let lastSpeak = { t: "", at: 0 };
/* ملفات صوتية احترافية جاهزة (حامد للعربي، Ava للإنجليزي)، وإلا صوت الجهاز */
const cyrb53 = (str, seed = 0) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); };
const clipNorm = t => String(t ?? "").replace(/<[^>]+>/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();
const CLIPS = { ar: new Set(), en: new Set() };
fetch("audio/index.json").then(r => r.ok ? r.json() : null).then(j => { if (j) for (const l in CLIPS) (j[l] || []).forEach(h => CLIPS[l].add(h)); }).catch(() => {});
let curAudio = null;
/* عنصرا صوت ثابتان: يُفتحان بأول لمسة (فلا يمنع المتصفح التشغيل التلقائي لاحقاً)، ويُحمَّل المقطع التالي في الثاني مسبقاً */
const AUD = [new Audio(), new Audio()]; AUD.forEach(a => { a.preload = "auto"; a.preservesPitch = true; });
let audUnlocked = false, audSlot = 0;
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
function unlockAudio() { if (audUnlocked) return; audUnlocked = true; AUD.forEach(a => { if (a.src) return; try { a.src = SILENT; const p = a.play(); if (p) p.then(() => a.pause()).catch(() => {}); } catch (e) {} }); }
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
const AUDIO_VER = 2;
function clipUrl(lang, text) { const h = cyrb53(lang + "|" + clipNorm(text)).toString(36); return CLIPS[lang] && CLIPS[lang].has(h) ? `audio/${lang}/${h}.mp3?v=${AUDIO_VER}` : null; }
function stopClip() { AUD.forEach(a => { try { a.onended = a.onerror = null; a.pause(); } catch (e) {} const r = a._res; a._res = null; r && r(false); }); curAudio = null; }
function preloadClip(lang, text) { const url = clipUrl(lang, text); if (!url) return; const a = AUD[(audSlot + 1) % 2]; if (a === curAudio) return; const abs = new URL(url, location.href).href; if (a.src !== abs) { a.src = url; try { a.load(); } catch (e) {} } }
function playClip(lang, text, rate) {
  const url = clipUrl(lang, text); if (!url) return null;
  try { speechSynthesis.cancel(); } catch (e) {} try { if (TTS && TTS.stop) TTS.stop(); } catch (e) {}
  const abs = new URL(url, location.href).href;
  let k = AUD.findIndex(a => a.src === abs && a !== curAudio); if (k < 0) k = (audSlot + 1) % 2;
  AUD.forEach((x, j) => { if (j !== k) { try { x.onended = x.onerror = null; x.pause(); } catch (e) {} const r = x._res; x._res = null; r && r(false); } });
  audSlot = k; const a = AUD[k];
  return new Promise(res => {
    if (a.src !== abs) a.src = url; else { try { a.currentTime = 0; } catch (e) {} }
    a.playbackRate = rate || (S && S.rate) || 1; a._res = res; curAudio = a;
    a.onended = () => { if (curAudio === a) curAudio = null; a._res = null; res(true); };
    a.onerror = () => { if (curAudio === a) curAudio = null; a._res = null; res(null); };
    const p = a.play(); if (p) p.catch(err => { if (curAudio === a) curAudio = null; a._res = null; res(err && err.name === "NotAllowedError" ? "blocked" : null); });
  });
}
function speak(text) {
  const t = plain(text), rate = (S && S.rate) || 1, now = Date.now();
  if (!ttsKnown) { ttsReady.then(() => speak(text)); return; }
  if (t === lastSpeak.t && now - lastSpeak.at < 700) return;
  lastSpeak = { t, at: now };
  const pc = playClip("en", t); if (pc) { pc.then(r => { if (r === null || r === "blocked") { lastSpeak.at = 0; TTS ? TTS.speak(t, { language: "en", rate, voice: (S && S.voice) || "airy" }).catch(() => {}) : deviceSpeak(t, rate); } }); return; }
  if (TTS) {
    try { speechSynthesis.cancel(); } catch (e) {}
    const my = ++speakSeq;
    TTS.speak(t, { language: "en", rate, voice: (S && S.voice) || "airy" }).catch(err => {
      const c = err && err.code;
      if (c === "not_granted") TTS = null;
      // صوت الجهاز فقط إذا لم يبدأ صوت Claude أصلاً، ولم يأتِ طلب أحدث
      if (my === speakSeq && c === "not_granted") deviceSpeak(t, rate);
    });
    return;
  }
  deviceSpeak(t, rate);
}
const RATES = [0.75, 1, 1.25];
const rateLbl = r => (r === 1 ? "1×" : r + "×");
function setRate(r) {
  S.rate = r; save(false);
  if (curAudio) { try { curAudio.playbackRate = r; } catch (e) {} }
  document.querySelectorAll(".rate-pill").forEach(b => { b.innerHTML = ic("timer") + " " + rateLbl(r); b.classList.toggle("on", r !== 1); });
  if (TTS && TTS.setRate) { try { TTS.setRate(r); } catch (e) {} }
  else { try { if (speechSynthesis.speaking && curText) { lastSpeak.at = 0; deviceSpeak(curText, r); } } catch (e) {} }
  toast(r < 1 ? "نطق أبطأ" : r > 1 ? "نطق أسرع" : "سرعة عادية");
}
const ratePill = () => `<button class="rate-pill ${(S.rate || 1) !== 1 ? "on" : ""}" aria-label="سرعة النطق">${ic("timer")} ${rateLbl(S.rate || 1)}</button>`;
document.addEventListener("click", e => { if (e.target.closest(".rate-pill")) { const r = S.rate || 1, i = RATES.indexOf(r); setRate(RATES[(i + 1) % RATES.length] ?? 1); } });
const spk = (t, small) => `<button class="spk ${small ? "s" : ""}" data-say="${esc(plain(t))}" aria-label="استمع">${ic("vol")}</button>`;

/* ---------------- state + sync ---------------- */
const KEY = "toefl45_state_v1";
const blank = () => ({ v: 1, updated: 0, start: today(), path: "B1", days: {}, a1: {}, words: {}, rules: {}, quizzes: {}, xp: 0, streak: { n: 0, last: null }, a1skip: false, pos: {} });
let S = load();
function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return blank(); } }
let sb = null, user = null, pushT = null, syncState = "local";
function save(push = true) {
  S.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (push && sb && user) { clearTimeout(pushT); pushT = setTimeout(pushRemote, 1200); }
}
async function pushRemote() {
  if (!sb || !user) return;
  syncState = "syncing";
  const { error } = await sb.from("progress").upsert({ user_id: user.id, data: S, updated_at: new Date(S.updated).toISOString() });
  syncState = error ? "error" : "synced";
}
async function pullRemote() {
  if (!sb || !user) return;
  const { data, error } = await sb.from("progress").select("data,updated_at").eq("user_id", user.id).maybeSingle();
  if (error) { syncState = "error"; return; }
  if (data && data.data && (data.data.updated || 0) > (S.updated || 0)) { S = Object.assign(blank(), data.data); save(false); }
  else await pushRemote();
  syncState = "synced";
}
function addXP(n) { S.xp += n; const t = today(); if (S.streak.last !== t) { S.streak.n = S.streak.last === addDays(t, -1) ? S.streak.n + 1 : 1; S.streak.last = t; } }

/* ---------------- derived ---------------- */
const dayDone = n => !!(S.days[n] && S.days[n].done);
const weekDays = w => D.days.filter(d => d.week === w);
const quizDone = w => !!S.quizzes[w];
const planDay = () => Math.min(112, Math.max(1, diffDays(S.start, today()) + 1));
function nextDay() { for (const n of ORDER) if (!dayDone(n)) return n; return 112; }
function weekUnlocked(w) { if (w === 1) return true; return quizDone(w - 1) || weekDays(w - 1).every(d => dayDone(d.n)); }
function dayUnlocked(n) { const p = pos(n); if (p === 1 || dayDone(n)) return true; if (!chapUnlocked(chapOf(n))) return false; return dayDone(bookOf(p - 1)) || p <= pos(nextDay()); }
function levelOfWeek(w) { return LEVELS.find(l => l.weeks.includes(w)); }
function levelProgress(l) {
  if (l.id === "a1") { const n = D.a1.filter(x => S.a1[x.id]).length; return [n, D.a1.length]; }
  const ds = D.days.filter(d => l.weeks.includes(d.week)); return [ds.filter(d => dayDone(d.n)).length, ds.length];
}
const learned = () => Object.keys(S.words).length;
const dueWords = () => Object.entries(S.words).filter(([, w]) => w.due <= today()).map(([n]) => +n);
const W = n => D.words[n - 1];

/* ---------------- router ---------------- */
let route = "home";
function go(h) { if (location.hash !== "#" + h) location.hash = h; else render(); }
(() => { const mark = () => { if (document.getElementById("nl-badge-frame") || document.querySelector("netlify-badge")) { document.body.classList.add("has-badge"); return true; } };
  if (!mark()) { const mo = new MutationObserver(() => { if (mark()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); setTimeout(() => mo.disconnect(), 20000); } })();
window.addEventListener("hashchange", () => {
  document.querySelectorAll(".player.tour").forEach(t => { t.dataset.abort = "1"; const x = t.querySelector("#tx"); if (x) x.click(); else t.remove(); });
  const pl = document.querySelector(".player");
  if (pl) { try { if (P) progressSave(); } catch (e) {} pl.remove(); P = null; document.body.style.overflow = ""; try { stopVoice(); } catch (e) {} }
  render();
});
function nav(on) {
  const it = [["home", "home", "الرئيسية"], ["path", "path", "المسار"], ["practice", "target", "التدريب"], ["review", "review", "المراجعة"], ["profile", "user", "حسابي"]];
  return `<button class="fab" id="askbtn" aria-label="اسأل المساعد">${ic("spark")}<span>اسأل</span></button><nav class="nav">${it.map(([h, i, t]) => `<button class="${on === h ? "on" : ""}" data-go="${h}" aria-label="${t}">${ic(i)}${t}</button>`).join("")}</nav>`;
}
function topbar(title, hi = "", book = false) {
  return `<div class="top"><div>${hi ? `<div class="hi">${hi}</div>` : ""}<h1>${title}</h1></div><div class="chips">${book ? `<button class="bookC bookT" aria-label="تحميل الكتاب كاملاً">${ic("dl")}<span>تنزيل<br>الكتاب</span></button>` : ""}<button class="thm" id="thmT" aria-label="تبديل الوضع الداكن والفاتح">${ic(isDark() ? "sun" : "moon")}</button><span class="chip fire">${ic("flame")} ${S.streak.n}</span><span class="chip xp">${ic("bolt")} ${S.xp}</span></div></div>`;
}
function render() {
  const h = (location.hash || "#home").slice(1);
  const [r, a] = h.split("/");
  route = r;
  if (!booted) return;
  if (needAuth()) return renderAuth();
  if (!S.tourOffered && r !== "welcome") { renderWelcome(); return; }
  const map = { home: renderHome, plan: renderPlan, path: () => renderPath(a), review: renderReview, practice: renderPractice, task: () => renderTask(a), listen: renderListen, read: renderReadLad, speak: renderSpeak, write: renderWriteLad, day: () => renderDay(a), grammar: renderGrammar, rule: () => renderRule(a), profile: renderProfile, words: renderWords, scores: renderScores };
  try { (map[r] || renderHome)(); } catch (e) { console.error(e); app.innerHTML = `<div class="screen"><div class="card">حدث خطأ في هذه الصفحة. <a href="#home">ارجع إلى الرئيسية</a></div></div>` + nav(r); }
  window.scrollTo(0, 0);
  try { firstTip(r || "home"); } catch (e) {}
}
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]"); if (g) { go(g.dataset.go); return; }
  const s = e.target.closest("[data-say]"); if (s) { e.stopPropagation(); speak(s.dataset.say); }
});

/* ---------------- auth ---------------- */
let booted = false, authMode = "login", localOK = localStorage.getItem("toefl45_local") === "1";
const needAuth = () => !!sb && !user && !localOK;
function renderAuth(msg = "") {
  const ready = !!sb;
  const T = { login: "تسجيل الدخول", signup: "إنشاء حساب", reset: "استعادة كلمة السر" }[authMode];
  app.innerHTML = `<div class="auth">
  <div class="brand"><div class="logo">4.5</div><h1 class="en" dir="ltr">Zero2Tofel</h1><p style="margin:2px 0 4px;font-weight:600">من الصفر إلى التوفل… ببساطة، في 4 أشهر</p><p class="muted">من A2 إلى 4.5 في كل قسم، درساً بعد درس</p></div>
  <div class="card">
   <h2 style="margin:0 0 12px;font-size:19px">${T}</h2>
   ${ready ? "" : `<div class="note">تسجيل الدخول غير مفعّل بعد: أضف بيانات Supabase في ملف <span class="en">config.js</span>. يمكنك الآن البدء على هذا الجهاز، وتقدمك ينتقل إلى حسابك عندما تسجّل لاحقاً.</div>`}
   <form id="af">
    <div class="field"><label>البريد الإلكتروني</label><input type="email" id="em" class="en" autocomplete="email" placeholder="name@example.com" required></div>
    ${authMode !== "reset" ? `<div class="field"><label>كلمة السر</label><input type="password" id="pw" class="en" autocomplete="${authMode === "signup" ? "new-password" : "current-password"}" minlength="6" placeholder="6 أحرف على الأقل" required></div>` : ""}
    <div class="err" id="aerr">${esc(msg)}</div>
    <button class="btn" type="submit" ${ready ? "" : "disabled"}>${T}</button>
   </form>
   ${authMode === "login" ? `<button class="linkbtn" data-am="signup">ليس لديك حساب؟ أنشئ حساباً</button><button class="linkbtn small" data-am="reset">نسيت كلمة السر؟</button>` : `<button class="linkbtn" data-am="login">لديك حساب؟ سجّل الدخول</button>`}
  </div>
  <button class="btn sec" id="local">ابدأ دون حساب (على هذا الجهاز)</button>
 </div>`;
  app.querySelectorAll("[data-am]").forEach(b => b.onclick = () => { authMode = b.dataset.am; renderAuth(); });
  $("#local").onclick = () => { localOK = true; localStorage.setItem("toefl45_local", "1"); go("home"); render(); };
  $("#af").onsubmit = async ev => {
    ev.preventDefault(); if (!sb) return;
    const em = $("#em").value.trim(), pw = $("#pw") ? $("#pw").value : "";
    const er = $("#aerr"); er.textContent = "";
    if (!/^\S+@\S+\.\S+$/.test(em)) { er.textContent = "اكتب بريداً صحيحاً."; return; }
    if (authMode !== "reset" && pw.length < 6) { er.textContent = "كلمة السر 6 أحرف على الأقل."; return; }
    try {
      if (authMode === "login") { const { error } = await sb.auth.signInWithPassword({ email: em, password: pw }); if (error) throw error; }
      else if (authMode === "signup") {
        const { data, error } = await sb.auth.signUp({ email: em, password: pw }); if (error) throw error;
        if (!data.session) { authMode = "login"; renderAuth(); toast("أرسلنا رابط تأكيد إلى بريدك. افتحه ثم سجّل الدخول."); return; }
      } else { const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }); if (error) throw error; toast("أرسلنا رابط استعادة كلمة السر إلى بريدك."); authMode = "login"; renderAuth(); }
    } catch (e) {
      const m = String(e.message || e);
      er.textContent = /Invalid login/i.test(m) ? "البريد أو كلمة السر غير صحيحة." : /already registered/i.test(m) ? "هذا البريد مسجل. سجّل الدخول." : /confirm/i.test(m) ? "أكّد بريدك أولاً من الرسالة التي وصلتك." : "تعذر الاتصال. حاول مرة أخرى.";
    }
  };
}

/* ---------------- home ---------------- */
function renderHome() {
  const nd = nextDay(), d = D.days[nd - 1], lv = levelOfDay(nd), ch = chapOf(nd), wk = { theme: ch.title };
  const prevCh = CHAPTERS[CHAPTERS.indexOf(ch) - 1], gate = !dayUnlocked(nd) && prevCh && !cpPassed(prevCh.id);
  const st = S.days[nd] || {}, total = STEPS ? STEPS[nd - 1].steps.length : 6, at = Object.keys(st.st || {}).length;
  const segs = 8, on = Math.round(segs * at / Math.max(1, total));
  const pd = planDay(), late = pos(nd) < pd ? pd - pos(nd) : 0;
  const a1n = levelProgress(LEVELS[0]);
  const [la, lb] = levelProgress(lv);
  const h = new Date().getHours(), hi = h < 12 ? "صباح الخير" : h < 18 ? "مساء الخير" : "مساء النور";
  const week = ch.days.map(n => `<button class="c ${dayDone(n) ? "done" : ""} ${n === nd ? "today" : ""}" data-lesson="${n}"><b>${dayDone(n) ? ic("check") : pos(n)}</b>${AR_DAYS[new Date(addDays(S.start, pos(n) - 1) + "T00:00:00").getDay()].slice(0, 3)}</button>`).join("")
    + (chapNeedsCp(ch) ? `<button class="c ${cpPassed(ch.id) ? "done" : ""}" data-cp="${ch.id}" aria-label="نقطة التفتيش"><b>${ic("flag")}</b>تفتيش</button>` : "");
  const due = dueWords().length, rule = RULE_BY_DAY[nd];
  app.innerHTML = topbar(user ? esc(user.email.split("@")[0]) : "أهلاً بك", hi, true) + `<div class="screen">
   ${gate ? `<div class="hero" style="--lvc:${prevCh.lv.color}">
    <div class="lbl"><span class="pill">${ic("flag")} نقطة تفتيش</span><span>الفصل ${prevCh.id}</span></div>
    <h2 style="margin-top:14px">أنهيت دروس الفصل ${prevCh.id}. اختبار قصير يفتح لك الفصل التالي</h2>
    <p class="hgoal">${cpScore(prevCh.id) != null ? `آخر نتيجة ${cpScore(prevCh.id)}%، والمطلوب ${PASS}%` : `من كلمات الفصل وقواعده، والنجاح ${PASS}%`}</p>
    <button class="btn" data-cp="${prevCh.id}">ابدأ نقطة التفتيش ${ic("fwd")}</button></div>`
   : `<div class="hero" style="--lvc:${lv.color}">
    <div class="lbl"><span class="pill">${lv.name} · يعادل ${lv.eq}</span><span>الفصل ${ch.id}</span></div>
    <div class="big">${String(pos(nd)).padStart(2, "0")}<small>من 112</small></div>
    <h2>${fmt(d.title)}</h2>
    <div class="seg">${Array.from({ length: segs }, (_, i) => `<i class="${i < on ? "on" : ""}"></i>`).join("")}</div>
    <button class="btn" data-lesson="${nd}">${at ? "أكمل الدرس" : "ابدأ الدرس"} ${ic("fwd")}</button>
   </div>`}
   <p class="small muted" style="margin:10px 6px 0">${late ? `حسب التقويم أنت في اليوم ${pd}. متأخر ${late === 1 ? "يوماً واحداً" : late === 2 ? "يومين" : late <= 10 ? late + " أيام" : late + " يوماً"}، أكمل من حيث توقفت.` : (today() < S.start ? `تبدأ خطتك ${dateAr(S.start)}، ويمكنك البدء الآن إن أردت · تنتهي ${dateAr(addDays(S.start, 111))}` : `${dateAr(addDays(S.start, pos(nd) - 1))} في خطتك · تنتهي ${dateAr(addDays(S.start, 111))}`)}</p>
   <div class="sec-h">الفصل ${ch.id}: ${fmt(wk.theme)}</div><div class="card"><div class="week chw">${week}</div></div>
   <div class="bento">
    ${focusTile()}
    <button class="tile wide" data-go="path/${lv.id}" style="--c:${lv.color}"><span class="ib">${ic("target")}</span><div class="t"><span>المستوى ${lv.name}: ${lv.title}</span><div class="mini-bar"><i style="width:${lb ? 100 * la / lb : 0}%"></i></div><span class="tiny">${la} من ${lb} درساً</span></div></button>
    <button class="tile" data-go="review" style="--c:#9B5DE5"><span class="ib">${ic("review")}</span><b>${due}</b><span>كلمة للمراجعة</span></button>
    <button class="tile" data-go="words" style="--c:#FF8A00"><span class="ib">${ic("layers")}</span><b>${learned()}</b><span>من 730 كلمة</span><div class="mini-bar"><i style="width:${100 * learned() / 730}%"></i></div></button>
    ${recapDate() ? `<button class="tile wide" id="recapH" style="--c:#0FA996"><span class="ib">${ic("spark")}</span><div class="t"><div style="font-weight:600">مراجعة ما تعلمته ${recapDate() === today() ? "اليوم" : "أمس"}</div><span>${dayLog(recapDate()).words.length} كلمة · ${dayLog(recapDate()).mistakes.length} خطأ لتصحيحه</span></div>${ic("chev")}</button>` : ""}
    <button class="tile wide" data-go="scores" style="--c:#2E90FA"><span class="ib">${ic("trophy")}</span><div class="t"><div style="font-weight:600">نتائجي وخطة العلاج</div><span>${(() => { const fd = fullsDone(); const f = fd.length && SC().f[fd[fd.length - 1]]; return f && overall(f) ? `آخر درجة كلية: ${overall(f)} · الهدف ${TARGET}` : "درجاتك ونقاط التفتيش وتقدمك"; })()}</span></div>${ic("chev")}</button>
    ${!a1n[0] && !S.a1skip ? `<button class="tile wide" data-go="path/a1" style="--c:#64748B"><span class="ib">${ic("spark")}</span><div class="t"><div style="font-weight:600">مراجعة A1 (اختيارية)</div><span>5 دروس قصيرة للأساسيات قبل البدء</span></div>${ic("chev")}</button>` : ""}
    <button class="tile wide" id="tourH" style="--c:#5B5BF6"><span class="ib">${ic("play")}</span><div class="t"><div style="font-weight:600">تعلم كيف تتعلم</div><span>${S.tourDone ? "أعد الجولة بالصوت متى أردت" : "جولة بالصوت: 3 دقائق"}</span></div>${ic("chev")}</button>
    <button class="tile wide" data-go="plan" style="--c:#0FA996"><span class="ib">${ic("timer")}</span><div class="t"><div style="font-weight:600">خطة الدراسة</div><span>112 يوماً بالدقيقة · ملف PDF</span></div>${ic("chev")}</button>
    ${installTile()}
   </div>
  </div>` + nav("home");
  app.querySelectorAll("[data-lesson]").forEach(b => b.onclick = () => openLesson(+b.dataset.lesson));
  app.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => openCheckpoint(+b.dataset.cp));
  if ($("#recapH")) $("#recapH").onclick = () => openRecap();
  if ($("#tourH")) $("#tourH").onclick = () => openTour(0);
  if (!STEPS) loadSteps().then(() => { if (route === "home" && !$(".player")) renderHome(); });
}

/* ---------------- path: levels → chapters → lessons ---------------- */
function renderPath(sel) {
  const cur = levelOfDay(nextDay());
  const lv = LEVELS.find(l => l.id === sel) || cur;
  const [a, b] = levelProgress(lv);
  let body = "";
  if (lv.id === "a1") {
    body = `<div class="card list">${D.a1.map((x, i) => `<button class="it" data-a1="${i}" style="width:100%;text-align:start"><span class="ib2" style="--c:${S.a1[x.id] ? "#12B76A" : "#64748B"}">${S.a1[x.id] ? ic("check") : `<b>${i + 1}</b>`}</span><span class="t"><b style="font-weight:600">${fmt(x.title)}</b><br><span class="tiny">${x.examples.length} أمثلة · ${x.quiz.length} تمارين${S.a1[x.id] ? ` · ${S.a1[x.id]}%` : ""}</span></span>${ic("chev")}</button>`).join("")}</div>
      <button class="btn sec" id="skipa1">${S.a1skip ? "إظهار المراجعة في الرئيسية" : "تخطي المراجعة"}</button>`;
  } else {
    const nd = nextDay();
    body = lv.chaps.map(c => {
      const open = chapUnlocked(c), isCur = c.days.includes(nd), dn = c.days.filter(dayDone).length, needCp = chapNeedsCp(c), allD = c.days.every(dayDone);
      const nodes = c.days.map(n => { const u = dayUnlocked(n); return `<button class="node ${dayDone(n) ? "done" : ""} ${n === nd ? "cur" : ""}" data-lesson="${n}" ${u ? "" : "disabled"} aria-label="يومك ${pos(n)}">${dayDone(n) ? ic("check") : u ? pos(n) : ic("lock")}</button>`; }).join("")
        + (needCp ? `<button class="node cp ${cpPassed(c.id) ? "done" : ""}" data-cp="${c.id}" ${allD || cpScore(c.id) != null ? "" : "disabled"} aria-label="نقطة التفتيش">${ic("flag")}</button>` : "");
      return `<div class="chap ${isCur ? "cur" : ""} ${open ? "" : "locked"}"><div class="tiny">الفصل ${c.id}${c.id <= 2 ? "" : ` · أسبوع الكتاب ${c.id}`}</div><h3>${fmt(c.title)}</h3>${c.sub ? `<p class="tiny" style="margin:2px 0 0">${c.sub}</p>` : ""}
       <div class="meta"><span class="tiny">${dn} من ${c.days.length} دروس${needCp ? ` · نقطة التفتيش ${cpScore(c.id) != null ? cpScore(c.id) + "%" : "بعد آخر درس"}${(S.cpSkip || {})[c.id] ? " (تخطيت)" : ""}` : ""}</span></div><div class="nodes">${nodes}</div>
       ${needCp && allD && !cpPassed(c.id) ? `<div class="drow"><button class="btn sm" data-cp="${c.id}">${ic("flag")} ابدأ نقطة التفتيش</button><button class="linkbtn small" data-skip="${c.id}">تخطَّ الآن</button></div>` : ""}</div>`;
    }).join("");
    const cert = (S.cert || {})[lv.id], ready = lvDone(lv);
    body += `<div class="chap lvend ${ready || cert ? "" : "locked"}"><div class="tiny">نهاية المستوى ${lv.name}</div><h3>${cert ? `${ic("trophy")} أتممت المستوى بدرجة ${cert.s}%` : "اختبار نهاية المستوى والشهادة"}</h3>
      <p class="tiny" style="margin:4px 0 8px">${cert ? "شهادتك جاهزة للتنزيل." : `20 سؤالاً من كل كلمات المستوى وقواعده. النجاح ${PASS}%، وعند النجاح تحصل على شهادة المستوى.`}</p>
      ${cert ? `<button class="btn sm" data-cert="${lv.id}">${ic("trophy")} شهادتك</button>` : `<button class="btn sm" data-lvt="${lv.id}" ${ready ? "" : "disabled"}>${ready ? "ابدأ الاختبار" : `${ic("lock")} يُفتح بعد آخر درس`}</button>`}</div>`;
  }
  app.innerHTML = topbar("المسار") + `<div class="screen" style="--lvc:${lv.color}">
   <div class="lvtabs">${LEVELS.map(l => `<button class="lvtab ${l.id === lv.id ? "on" : ""}" style="--lvc:${l.color}" data-go="path/${l.id}">${(S.cert || {})[l.id] ? "✓ " : ""}${l.name}</button>`).join("")}</div>
   <div class="hero lvhero" style="--lvc:${lv.color};margin-bottom:14px"><div class="lbl"><span class="pill">يعادل ${lv.eq} في التوفل</span>${lv.optional ? "<span>اختياري</span>" : `<span>${lv.chaps.length} فصول</span>`}</div>
    <div class="big">${lv.name}</div><h2>${lv.title}</h2>
    <div class="seg">${Array.from({ length: 10 }, (_, i) => `<i class="${b && i < Math.round(10 * a / b) ? "on" : ""}"></i>`).join("")}</div><div class="lbl">${a} من ${b} ${lv.id === "a1" ? "دروس" : "درساً"}</div></div>
   ${body}</div>` + nav("path");
  app.querySelectorAll("[data-lesson]").forEach(x => x.onclick = () => openLesson(+x.dataset.lesson));
  app.querySelectorAll("[data-cp]").forEach(x => x.onclick = () => openCheckpoint(+x.dataset.cp));
  app.querySelectorAll("[data-skip]").forEach(x => x.onclick = () => { if (!confirmSkip()) return; (S.cpSkip = S.cpSkip || {})[x.dataset.skip] = today(); save(); toast("تخطيت نقطة التفتيش، ويمكنك العودة إليها متى أردت"); render(); });
  app.querySelectorAll("[data-lvt]").forEach(x => x.onclick = () => openLevelTest(x.dataset.lvt));
  app.querySelectorAll("[data-cert]").forEach(x => x.onclick = () => showCert(x.dataset.cert));
  app.querySelectorAll("[data-a1]").forEach(x => x.onclick = () => openA1(+x.dataset.a1));
  const sk = $("#skipa1"); if (sk) sk.onclick = () => { S.a1skip = !S.a1skip; save(); toast(S.a1skip ? "أُخفيت المراجعة من الرئيسية" : "ستظهر المراجعة في الرئيسية"); render(); };
}
function confirmSkip() { return true; }

/* ---------------- lesson builder ---------------- */
function wordSteps(nums) {
  const st = [];
  nums.forEach((n, i) => {
    st.push({ t: "word", n });
    if ((i + 1) % 5 === 0 || i === nums.length - 1) {
      const grp = nums.slice(Math.max(0, i - 4), i + 1);
      shuffle(grp).slice(0, 3).forEach(m => st.push({ t: "wmean", n: m, pool: nums }));
    }
  });
  shuffle(nums).slice(0, Math.min(4, nums.length)).forEach(n => st.push({ t: "wfill", n, pool: nums }));
  return st;
}
function ruleSteps(r) {
  const st = [{ t: "ridea", r }];
  r.parts.forEach(p => st.push({ t: "rpart", r, p }));
  st.push({ t: "rex", r });
  st.push({ t: "rmist", r });
  r.fill.forEach(f => st.push({ t: "gfill", r, f }));
  r.fix.forEach(f => st.push({ t: "gfix", r, f }));
  r.bas.forEach(f => st.push({ t: "bas", r, f }));
  return st;
}
function buildLesson(n) {
  const d = D.days[n - 1], st = [{ t: "intro", d }], r = RULE_BY_DAY[n];
  const order = d.order || ["W", "R", ...d.tasks.map((_, i) => i)];
  const seen = new Set();
  const put = x => {
    if (seen.has(x)) return; seen.add(x);
    if (x === "W") { if (d.words.length) st.push(...wordSteps(d.words)); }
    else if (x === "R") { if (r) st.push(...ruleSteps(r)); }
    else if (d.tasks[x]) st.push({ t: "task", d, tk: d.tasks[x], i: x });
  };
  order.forEach(put); put("W"); put("R"); d.tasks.forEach((_, i) => put(i));
  st.push({ t: "done", d });
  return st;
}

/* ---------------- course: Busuu-style levels → chapters → lessons (easy → hard) ----------------
   أيام الكتاب كما هي بمحتواها، لكن الموقع يعرضها من الأسهل إلى الأصعب:
   الفصل 1 = يوم الكتاب 1 ثم أسبوعه الثاني (8–14)، والفصل 2 = أسبوع التشخيص (2–7) بعد أن تعرّفت على المهام،
   ثم بقية الأسابيع بترتيب الكتاب. التقدم محفوظ برقم يوم الكتاب (S.days[n]) فلا يضيع شيء. */
const ORDER = [1, 8, 9, 10, 11, 12, 13, 14, 2, 3, 4, 5, 6, 7]; for (let i = 15; i <= 112; i++) ORDER.push(i);
const POSN = {}; ORDER.forEach((n, i) => POSN[n] = i + 1);
const pos = n => POSN[n] || n;            /* رقم اليوم في الدورة */
const bookOf = p => ORDER[p - 1];         /* يوم الكتاب المقابل */
const DAYPG = [161, 162, 163, 164, 165, 168, 170, 176, 177, 178, 179, 180, 181, 184, 188, 190, 191, 192, 195, 197, 198, 202, 204, 207, 209, 210, 211, 212, 217, 218, 219, 220, 222, 224, 226, 230, 232, 233, 235, 236, 238, 240, 244, 245, 246, 248, 250, 252, 254, 258, 260, 261, 263, 265, 266, 267, 273, 275, 276, 278, 281, 285, 288, 290, 292, 294, 296, 299, 301, 304, 306, 308, 309, 313, 316, 320, 324, 328, 330, 331, 334, 336, 340, 341, 348, 350, 351, 354, 357, 358, 360, 362, 364, 365, 368, 371, 373, 374, 376, 377, 378, 380, 381, 382, 383, 385, 386, 387, 388, 389, 390, 391];
const APPX_PG = {"app-a": 402, "app-b": 469, "app-c": 474, "app-d": 477, "app-e": 587, "app-f": 598, "app-g": 604, "app-h": 606, "app-i": 607, "app-j": 610, "app-k": 612, "app-l": 613, "app-m": 615, "app-n": 617};
const APPX_NAME = { "app-a": "بنك المفردات", "app-b": "الفهرس الأبجدي", "app-c": "المراجعة المتباعدة", "app-d": "مرجع القواعد", "app-e": "دليل النطق", "app-f": "القوالب الجاهزة", "app-g": "أوامر الذكاء الاصطناعي", "app-h": "خطة الحد الأدنى", "app-i": "جداول المتابعة", "app-j": "قاموس المصطلحات", "app-k": "سجل الإضافات", "app-l": "دليل الحجز", "app-m": "الجامعات والدرجة 4.5", "app-n": "المصادر" };
const APPX_L = { "app-a": "أ", "app-b": "ب", "app-c": "ج", "app-d": "د", "app-e": "هـ", "app-f": "و", "app-g": "ز", "app-h": "ح", "app-i": "ط", "app-j": "ي", "app-k": "ك", "app-l": "ل", "app-m": "م", "app-n": "ن" };
const PASS = 80;
let CHAPTERS = [];
function buildChapters() {
  const wk = w => { const r = []; for (let n = 1; n <= 112; n++) if (D.days[n - 1].week === w) r.push(n); return r; };
  CHAPTERS = [
    { id: 1, days: [1, ...wk(2)], title: "البداية: أدواتك وأساسيات الجملة", sub: "تحديد المستوى، ثم أول المهام بأسهل شكل" },
    { id: 2, days: wk(1).filter(n => n !== 1), title: "التشخيص الكامل: اعرف أين تقف", sub: "بعد أن تعرّفت على المهام، اختبار كامل وتحليل هادئ" },
  ];
  for (let w = 3; w <= 16; w++) CHAPTERS.push({ id: w, days: wk(w), title: D.weeks[w - 1].theme.replace(/،?\s*والاختبار الشهري.*$/, "").replace(/\s*\(.*\)\s*$/, "") });
  CHAPTERS.forEach(c => { c.lv = levelOfWeek(D.days[c.days[c.days.length - 1] - 1].week); });
  LEVELS.forEach(l => { l.chaps = CHAPTERS.filter(c => c.lv === l); });
}
const chapOf = n => CHAPTERS.find(c => c.days.includes(n));
const levelOfDay = n => chapOf(n).lv;
const cpScore = c => (S.cp || {})[c];
const cpPassed = c => (cpScore(c) || 0) >= PASS || !!(S.cpSkip || {})[c];
function chapNeedsCp(c) { return chapQuizSteps(c, 1).length > 0; }
function chapUnlocked(c) { if (c.id === 1) return true; const p = CHAPTERS[CHAPTERS.indexOf(c) - 1]; return cpPassed(p.id) || !chapNeedsCp(p) && p.days.every(dayDone) || c.days.some(dayDone); }
function chapQuizSteps(c, probe) {
  const ws = c.days.flatMap(n => D.days[n - 1].words), qs = [];
  const rules = [...new Set(c.days.map(n => RULE_BY_DAY[n]).filter(Boolean))];
  if (probe) return ws.length + rules.length ? [1] : [];
  shuffle(ws).slice(0, 6).forEach(n => qs.push({ t: "wmean", n, pool: ws }));
  shuffle(ws).slice(0, 2).forEach(n => qs.push({ t: "wfill", n, pool: ws }));
  rules.forEach(r => shuffle(r.fill).slice(0, 2).forEach(f => qs.push({ t: "gfill", r, f })));
  return shuffle(qs).slice(0, 12);
}
function openCheckpoint(cid) {
  const c = CHAPTERS.find(x => x.id === cid), qs = chapQuizSteps(c);
  if (!qs.length) { (S.cp = S.cp || {})[cid] = 100; save(); toast("هذا الفصل للتدريب والمحاكاة، فاحتُسبت نقطة التفتيش"); return render(); }
  startPlayer({ kind: "cp", cid, steps: [...qs, { t: "done", cp: cid }], graded: true });
}
function levelTestSteps(l) {
  const ds = l.chaps.flatMap(c => c.days), ws = ds.flatMap(n => D.days[n - 1].words), qs = [];
  const rules = [...new Set(ds.map(n => RULE_BY_DAY[n]).filter(Boolean))];
  shuffle(ws).slice(0, 10).forEach(n => qs.push({ t: "wmean", n, pool: ws }));
  shuffle(ws).slice(0, 4).forEach(n => qs.push({ t: "wfill", n, pool: ws }));
  shuffle(rules).slice(0, 6).forEach(r => qs.push({ t: "gfill", r, f: shuffle(r.fill)[0] }));
  return shuffle(qs);
}
const lvDone = l => l.chaps.every(c => c.days.every(dayDone));
function openLevelTest(lid) {
  const l = LEVELS.find(x => x.id === lid), qs = levelTestSteps(l);
  if (!qs.length) { (S.cert = S.cert || {})[lid] = { s: 100, d: today() }; save(); return showCert(lid); }
  startPlayer({ kind: "lvtest", lid, steps: [...qs, { t: "done", lvtest: lid }], graded: true });
}
function showCert(lid) {
  const l = LEVELS.find(x => x.id === lid), c = (S.cert || {})[lid]; if (!c) return;
  const el = document.createElement("div"); el.className = "player sheetx"; document.body.appendChild(el); document.body.style.overflow = "hidden";
  el.innerHTML = `<div class="p-top"><button class="x" id="cx" aria-label="إغلاق">${ic("x")}</button><div style="flex:1"></div></div><div class="p-body">
   <div class="cert" style="--lvc:${l.color}"><div class="tiny">Zero2Tofel · شهادة إتمام مستوى</div><div class="big">${l.name}</div><h2>${l.title}</h2>
   <p>${S.name ? esc(S.name) : "أنت"} أتممت المستوى ${l.name} (يعادل ${l.eq} في التوفل) بدرجة <b>${c.s}%</b></p><div class="tiny">${dateAr(c.d)}</div></div>
   <div class="field" style="margin-top:14px"><label>اسمك على الشهادة</label><input class="inp" id="cn" value="${esc(S.name || "")}" placeholder="اكتب اسمك"></div>
   <button class="btn" id="cdl">${ic("dl")} تنزيل الشهادة صورة</button></div>`;
  const close = () => { el.remove(); document.body.style.overflow = ""; render(); };
  $("#cx").onclick = close;
  $("#cn").onchange = () => { S.name = $("#cn").value.trim(); save(); el.querySelector(".cert p").innerHTML = `${S.name ? esc(S.name) : "أنت"} أتممت المستوى ${l.name} (يعادل ${l.eq} في التوفل) بدرجة <b>${c.s}%</b>`; };
  $("#cdl").onclick = () => {
    S.name = $("#cn").value.trim(); save();
    const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 800; const g = cv.getContext("2d");
    const col = getComputedStyle(document.documentElement).getPropertyValue("--lv-" + lid).trim() || "#5B5BF6";
    g.fillStyle = "#fff"; g.fillRect(0, 0, 1200, 800); g.fillStyle = col; g.fillRect(0, 0, 1200, 18); g.fillRect(0, 782, 1200, 18);
    g.direction = "rtl"; g.textAlign = "center"; g.fillStyle = "#101828";
    g.font = "600 34px 'Readex Pro', sans-serif"; g.fillText("Zero2Tofel · شهادة إتمام مستوى", 600, 120);
    g.font = "700 150px 'Readex Pro', sans-serif"; g.fillStyle = col; g.fillText(l.name, 600, 320);
    g.fillStyle = "#101828"; g.font = "600 44px 'Readex Pro', sans-serif"; g.fillText(l.title, 600, 400);
    g.font = "500 40px 'Readex Pro', sans-serif"; g.fillText(S.name || "", 600, 500);
    g.font = "400 32px 'Readex Pro', sans-serif"; g.fillText(`أتمّ المستوى ${l.name} (يعادل ${l.eq} في التوفل) بدرجة ${c.s}%`, 600, 570);
    g.fillStyle = "#667085"; g.font = "400 28px 'Readex Pro', sans-serif"; g.fillText(dateAr(c.d), 600, 640);
    const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `Zero2Tofel-${l.name}-certificate.png`; a.click();
  };
}

/* ---------------- lesson page: day = numbered steps, one open at a time ---------------- */
let STEPS = null;
async function loadSteps() { if (!STEPS) STEPS = await fetch("data/steps.json").then(r => r.json()); return STEPS; }
let CUR_N = 0;
const dayRef = h => CUR_N && CUR_N < 99 ? String(h).replace(/اليومين (\d+) و(\d+)/g, (m, a, b) => +a >= 2 && +a <= 14 ? `يوميك ${pos(+a)} و${pos(+b)}` : m).replace(/اليوم (\d+)(?![\d–-])/g, (m, a) => +a >= 2 && +a <= 14 && pos(+a) !== +a ? `يومك ${pos(+a)}` : m) : h;
const fixBook = h => dayRef(String(h || "")).replace(/https:\/\/zero2tofel\.netlify\.app\/book\/toefl-4-months\.pdf/g, BOOK_URL).replace(/<a class="bp"/g, '<a class="bp" target="_blank" rel="noopener"');
const bookPg = p => `${BOOK_URL}#page=${p}`;
function openLesson(n) { if (!dayUnlocked(n)) return toast(chapUnlocked(chapOf(n)) ? "أكمل الدرس السابق أولاً" : "اجتز نقطة التفتيش في الفصل السابق أولاً"); go("day/" + n); }
const dst = n => { const s = S.days[n] || (S.days[n] = {}); s.st = s.st || {}; return s; };
const KNAME = { warm: "الإحماء", task: "مهمة", aux: "خطوة", rule: "القاعدة", words: "الكلمات", exit: "كويز الخروج" };
const KIC = { warm: "spark", task: "target", aux: "check", rule: "text", words: "layers", exit: "trophy" };
let OPEN = {};
async function renderDay(a) {
  const n = +a; if (!(n >= 1 && n <= 112)) return renderHome();
  if (!STEPS) { app.innerHTML = topbar("الدرس") + `<div class="screen"><div class="card" style="text-align:center">${ic("spark")} يجهّز الدرس…</div></div>` + nav("path"); await loadSteps(); if (route !== "day") return; }
  const d = D.days[n - 1], X = STEPS[n - 1], lv = levelOfDay(n), ch = chapOf(n), sd = dst(n); CUR_N = n;
  const steps = X.steps, doneN = steps.filter((_, i) => sd.st[i]).length;
  let open = OPEN[n]; if (open == null || sd.st[open]) open = steps.findIndex((_, i) => !sd.st[i]);
  if (open < 0) open = null;
  const appx = (X.app || []).map(k => `<a class="appx" href="${bookPg(APPX_PG[k])}" target="_blank" rel="noopener"><b>${APPX_L[k]}</b><span>${APPX_NAME[k]}</span><i>ص ${APPX_PG[k]}</i></a>`).join("");
  const path = S.path === "A2" && d.a2 ? `<div class="note"><b>مسارك A2:</b> ${fmt(dayRef(d.a2))}</div>` : S.path === "B1" && d.b1 ? `<div class="note"><b>مسارك B1:</b> ${fmt(dayRef(d.b1))}</div>` : "";
  app.innerHTML = topbar("الدرس") + `<div class="screen lesson" style="--lvc:${lv.color}">
   <a href="#path/${lv.id}" class="back">${ic("back")} المسار</a>
   <div class="hero" style="--lvc:${lv.color}">
    <div class="lbl"><span class="pill">${lv.name} · الفصل ${ch.id}</span><span>يومك ${pos(n)} من 112</span></div>
    <h2 style="margin-top:12px">${fmt(d.title)}</h2>
    <p class="hgoal">${fmt(d.goal)}</p>
    <div class="seg">${steps.map((_, i) => `<i class="${sd.st[i] ? "on" : ""}"></i>`).join("")}</div>
    <div class="lbl"><span>${doneN} من ${steps.length} خطوات</span><a class="bk" href="${bookPg(DAYPG[n - 1])}" target="_blank" rel="noopener">${ic("book")} يقابل اليوم ${n} في الكتاب · ص ${DAYPG[n - 1]}</a></div>
   </div>
   <div class="focus-tip">${ic("bolt")}<span>ابدأ بالأصعب وأنت في أعلى تركيزك، والكلمات في آخر الساعتين.</span></div>
   ${parseBlocks(d) ? `<button class="btn sec" id="tmgo">${ic("timer")} ${S.timer && S.timer.n === n ? "مؤقت الساعتين يعمل الآن" : "ابدأ مؤقت الساعتين"}</button>` : ""}
   ${ch.id === 2 ? `<div class="note calm">${ic("spark")} <span>أسبوع تحديد المستوى: لا نجاح ولا رسوب. درجتك هنا نقطة بدايتك فقط، وستقارن بها تقدمك في الأسابيع القادمة.</span></div>` : ""}
   ${path}
   <div class="stepper">${steps.map((s, i) => stepCard(n, d, s, i, i === open, sd)).join("")}</div>
   ${appx ? `<div class="sec-h">ملاحق اليوم في الكتاب</div><div class="appxs">${appx}</div>` : ""}
   ${sd.done ? dayDoneCard(n, d) : ""}
  </div>` + nav("path");
  if ($("#tmgo")) $("#tmgo").onclick = () => { if (!(S.timer && S.timer.n === n)) startTimer(n); $("#tmgo").innerHTML = `${ic("timer")} مؤقت الساعتين يعمل الآن`; };
  app.querySelectorAll(".sc-h").forEach(h => h.onclick = () => { const i = +h.parentNode.dataset.i; OPEN[n] = open === i ? -1 : i; if (OPEN[n] === -1) { OPEN[n] = null; app.querySelector(`.sc[data-i="${i}"]`).classList.remove("open"); return; } renderDay(n); setTimeout(() => { const el = app.querySelector(`.sc[data-i="${i}"]`); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }, 30); });
  app.querySelectorAll(".sc .it2").forEach(x => x.onclick = () => { const k = x.dataset.k; sd.chk = sd.chk || {}; sd.chk[k] = !sd.chk[k]; x.classList.toggle("on", sd.chk[k]); save(); });
  app.querySelectorAll("[data-sdone]").forEach(b => b.onclick = () => stepDone(n, +b.dataset.sdone));
  app.querySelectorAll("[data-drill]").forEach(b => b.onclick = () => runDrill(n, +b.dataset.drill));
  app.querySelectorAll("[data-tm]").forEach(b => timerBind(b, b.nextElementSibling, +b.dataset.tm));
  const rf = $("#refl"); if (rf) bindReflect(n, +rf.dataset.i);
  if ($("#rcD")) $("#rcD").onclick = () => openRecap(today());
  if ($("#nextL")) $("#nextL").onclick = () => openLesson(+$("#nextL").dataset.n);
}
function stepCard(n, d, s, i, open, sd) {
  const done = !!sd.st[i], sc = (sd.sc || {})[i];
  const head = `<button class="sc-h"><span class="num">${done ? ic("check") : i + 1}</span><span class="t"><b>${fmt(s.title)}</b><span class="tiny">${s.k === "warm" || s.k === "exit" ? "" : KNAME[s.k]}${s.min ? `${s.k === "warm" || s.k === "exit" ? "" : " · "}${s.min} د` : ""}${s.extra ? " · خارج الساعتين" : ""}${sc != null ? ` · ${sc}%` : ""}</span></span>${ic("chev")}</button>`;
  if (!open) return `<div class="sc ${done ? "done" : ""}" data-i="${i}">${head}</div>`;
  let body = "";
  if (s.why) body += `<p class="why"><b>لماذا؟</b> ${fmt(s.why)}</p>`;
  if (s.k === "warm") body += warmBody(n, d, i);
  if (s.nature) body += `<p class="muted">${fmt(dayRef(s.nature))}</p>`;
  if (n === 8 && /Udemy/.test(s.title)) body += `<div class="note">في الدورة يأتي التقرير التشخيصي في يومك 14، وفيه تختار الكورس. إن لم تختره بعد فأنجز هذه الخطوة هناك، وعلّمها الآن.</div>`;
  if (s.items && s.items.length) body += `<div class="its">${s.items.map((x, k) => { const key = i + ":" + k; return `<button class="it2 ${(sd.chk || {})[key] ? "on" : ""}" data-k="${key}"><span class="cbx">${ic("check")}</span><span>${fixBook(x[1])}${x[0] ? ` <span class="tiny">· ${x[0]} د</span>` : ""}</span></button>`; }).join("")}</div>`;
  if (s.refs && s.refs.length) body += `<div class="refs">${s.refs.map(r => `<span>${ic("book")} ${fixBook(r)}</span>`).join("")}</div>`;
  if (s.app && s.app.length) body += `<div class="appxs sm">${s.app.map(k => `<a class="appx" href="${bookPg(APPX_PG[k])}" target="_blank" rel="noopener"><b>${APPX_L[k]}</b><span>${APPX_NAME[k]}</span><i>ص ${APPX_PG[k]}</i></a>`).join("")}</div>`;
  if (s.k === "exit") body += exitBody(n, d, s, i, sd);
  else if (s.k !== "warm") body += drillBody(n, d, s, i, sd);
  body += `<div class="dhost" id="dh${i}"></div>`;
  return `<div class="sc open ${done ? "done" : ""}" data-i="${i}">${head}<div class="sc-b">${body}</div></div>`;
}
function warmBody(n, d, i) {
  const due = dueWords().length, titles = STEPS[n - 1].steps.filter(s => s.k !== "warm" && s.k !== "exit").map(s => fmt(s.title));
  return `<div class="sec-h" style="margin-top:4px">ماذا ستنجز اليوم</div><ol class="lst">${titles.map(t => `<li>${t}</li>`).join("")}</ol>
   ${due ? `<div class="drow"><button class="btn pri" data-drill="${i}">${ic("review")} راجع ${Math.min(5, due)} كلمات حان موعدها</button></div>` : `<p class="tiny">لا كلمات للمراجعة الآن.</p>`}
   <button class="btn sec" data-sdone="${i}">جاهز، ابدأ</button>`;
}
const LVN = { intro: "تمهيدي", mid: "عادي", adv: "متقدم" };
const DRILL_NAME = { read: "قراءة مع أسئلة", speed: "قياس سرعة القراءة", words: "كلمات اليوم", rule: "تمارين القاعدة", rulemix: "تمارين أخطاء القواعد", mix: "مراجعة متباعدة", cw: "إكمال الكلمات", dict: "إملاء استماع", bas: "ترتيب الجمل", lr: "الترديد", iv: "المقابلة", email: "كتابة الإيميل", disc: "النقاش الأكاديمي", quiz: "اختبار الفصل القصير", weak: "تدريب على أضعف مهارة" };
function drillLv(n, s) { const k = s.drill && s.drill.t, o = (S.lvPick || {})[k]; return o || (s.drill && s.drill.lv) || ({ a2: "intro", b1: "mid", b2: "adv", b2p: "adv" })[levelOfDay(n).id]; }
function drillBody(n, d, s, i, sd) {
  const dr = s.drill, sc = (sd.sc || {})[i];
  let h = "";
  if (dr && DRILL_NAME[dr.t]) {
    const lv = drillLv(n, s), canLv = ["cw", "read", "dict", "bas", "lr", "iv", "email", "disc", "rule", "weak"].includes(dr.t);
    h += `<div class="drill"><div class="row" style="justify-content:space-between"><b>${ic("play")} تمرين داخل الدرس: ${DRILL_NAME[dr.t]}</b>${canLv ? `<span class="lvp">${LVN[lv]}</span>` : ""}</div>
      ${sc != null ? `<p class="small" style="margin:6px 0">نتيجتك: <b>${sc}%</b>${canLv && sc < 60 && lv !== "intro" ? " · جرّب المستوى الأسهل" : canLv && sc > 90 && lv !== "adv" ? " · جاهز للمستوى الأصعب" : ""}</p>` : ""}
      <div class="drow"><button class="btn pri" data-drill="${i}">${sc != null ? "أعد التمرين" : "ابدأ التمرين"}</button>
      ${canLv ? `<button class="btn sec sm" data-lv="${i}:-1" ${lv === "intro" ? "disabled" : ""}>أسهل</button><button class="btn sec sm" data-lv="${i}:1" ${lv === "adv" ? "disabled" : ""}>أصعب</button>` : ""}</div></div>`;
  } else if (dr && (dr.t === "scores" || dr.t === "analysis") && dr.sheet) {
    h += `<div class="drow"><button class="btn pri" data-sheet="${dr.sheet}">${ic(dr.t === "scores" ? "trophy" : "edit")} ${dr.t === "scores" ? "سجّل درجاتك هنا" : "افتح ورقة التحليل"}</button></div>`;
  } else if (dr && dr.t === "test" && s.min) {
    h += `<div class="timer"><button class="btn sec sm" data-tm="${s.min}">${ic("play")} مؤقت ${s.min} دقيقة</button><b></b></div>`;
  }
  if (!h && s.min && s.k !== "warm" && s.min >= 5) h += `<div class="timer"><button class="btn sec sm" data-tm="${s.min}">${ic("play")} مؤقت ${s.min} دقيقة</button><b></b></div>`;
  return h + `<button class="btn ${dr && DRILL_NAME[dr.t] && sc == null ? "sec" : ""}" data-sdone="${i}" style="margin-top:10px">${sd.st[i] ? "تمت ✓" : "أنجزت الخطوة"}</button>`;
}
function exitBody(n, d, s, i, sd) {
  const sc = (sd.sc || {})[i];
  if (s.reflect || !exitSteps(n, 1)) {
    const v = sd.hard || {};
    return `<div class="drill" id="refl" data-i="${i}"><b>${fmt(s.q || "ما أصعب جزء اليوم؟ ولماذا؟")}</b>
     <div class="links" style="margin:8px 0">${["القراءة", "الاستماع", "الكتابة", "المحادثة", "القواعد", "الكلمات"].map(x => `<button class="lk ${v.sec === x ? "on" : ""}" data-sec="${x}">${x}</button>`).join("")}</div>
     <textarea class="inp" id="rwhy" rows="2" placeholder="لماذا؟ جملة واحدة تكفي">${esc(v.why || "")}</textarea>
     <button class="btn" id="rsave" style="margin-top:8px">${sd.st[i] ? "تم الحفظ ✓" : "احفظ وأنهِ اليوم"}</button></div>`;
  }
  return `<div class="drill"><b>${ic("trophy")} ${exitSteps(n).length} أسئلة من كلمات اليوم وقاعدته</b>${sc != null ? `<p class="small" style="margin:6px 0">نتيجتك: <b>${sc}%</b></p>` : ""}
   <div class="drow"><button class="btn pri" data-drill="${i}">${sc != null ? "أعد الكويز" : "ابدأ الكويز"}</button></div></div>`;
}
function bindReflect(n, i) {
  const sd = dst(n), v = sd.hard = sd.hard || {};
  app.querySelectorAll("#refl [data-sec]").forEach(b => b.onclick = () => { v.sec = b.dataset.sec; app.querySelectorAll("#refl [data-sec]").forEach(x => x.classList.toggle("on", x === b)); save(); });
  $("#rsave").onclick = () => { if (!v.sec) return toast("اختر الجزء الأصعب أولاً"); v.why = $("#rwhy").value.trim(); stepDone(n, i); };
}
function exitSteps(n, probe) {
  const d = D.days[n - 1], r = RULE_BY_DAY[n], qs = [];
  if (probe) return d.words.length || r ? 1 : 0;
  shuffle(d.words).slice(0, r ? 3 : 5).forEach(m => qs.push({ t: "wmean", n: m, pool: d.words.length >= 3 ? d.words : D.words.slice(0, 40).map(w => w.n) }));
  if (r) shuffle(r.fill).slice(0, 2).forEach(f => qs.push({ t: "gfill", r, f }));
  return qs;
}
function stepDone(n, i) {
  const sd = dst(n); if (!sd.st[i]) { sd.st[i] = today(); addXP(3); }
  const steps = STEPS[n - 1].steps;
  if (steps.every((_, k) => sd.st[k]) && !sd.done) { sd.done = today(); addXP(10); if (RULE_BY_DAY[n]) logRule(RULE_BY_DAY[n].id); toast(`أنهيت يومك ${pos(n)}!`); }
  save(); OPEN[n] = null; renderDay(n);
}
function dayDoneCard(n, d) {
  const nx = ORDER[pos(n)], ch = chapOf(n), lastOfCh = ch.days[ch.days.length - 1] === n || ch.days.every(dayDone);
  const lv = levelOfDay(n), lastOfLv = lv.chaps[lv.chaps.length - 1] === ch && lvDone(lv);
  return `<div class="card donec"><div class="row">${ic("check")}<b>أنهيت يومك ${pos(n)}</b></div>
   <button class="btn sec" id="rcD">${ic("spark")} راجع ما تعلمته الآن</button>
   ${d.rec ? `<div class="small"><b>سجّل في دفترك:</b><ul class="lst">${(Array.isArray(d.rec) ? d.rec : [d.rec]).map(x => `<li>${fmt(x)}</li>`).join("")}</ul></div>` : ""}
   ${d.third ? `<div class="small"><b>الساعة الثالثة (اختيارية):</b> ${fmt(pos(n) < pos(2) ? d.third.replace(/من اختبار اليوم 2/, "من نتيجة EF SET في يومك 1") : dayRef(d.third))}</div>` : ""}
   ${lastOfLv && !(S.cert || {})[lv.id] ? `<button class="btn pri" onclick="location.hash='path/${lv.id}'">${ic("trophy")} اختبار نهاية المستوى ${lv.name}</button>`
    : lastOfCh && chapNeedsCp(ch) && !cpPassed(ch.id) ? `<button class="btn pri" onclick="location.hash='path/${lv.id}'">${ic("flag")} نقطة تفتيش الفصل ${ch.id}</button>`
    : nx ? `<button class="btn" id="nextL" data-n="${nx}">الدرس التالي: يومك ${pos(nx)} ${ic("fwd")}</button>` : ""}</div>`;
}
const SPOOL = () => { const p = sentencePool(); return [...new Set(p)].sort((a, b) => a.length - b.length); };
function bandPick(arr, lv, k) { const t = Math.floor(arr.length / 3) || 1, band = lv === "intro" ? arr.slice(0, t) : lv === "adv" ? arr.slice(-t) : arr.slice(t, 2 * t || arr.length); return shuffle(band.length >= k ? band : arr).slice(0, k); }
function drillSteps(n, s, i) {
  const d = D.days[n - 1], dr = s.drill || {}, lv = drillLv(n, s);
  if (s.k === "warm") { const due = shuffle(dueWords()).slice(0, 5), pool = Object.keys(S.words).map(Number); return due.map(m => ({ t: "srs", n: m, pool })); }
  if (s.k === "exit") return exitSteps(n);
  switch (dr.t) {
    case "words": return wordSteps(d.words);
    case "rule": return (dr.rids || []).map(id => RULE[id]).filter(Boolean).flatMap(r => lv === "intro" ? [{ t: "ridea", r }, ...r.parts.map(p => ({ t: "rpart", r, p })), { t: "rex", r }, { t: "rmist", r }, ...r.fill.slice(0, 5).map(f => ({ t: "gfill", r, f })), ...r.fix.slice(0, 3).map(f => ({ t: "gfix", r, f }))] : ruleSteps(r));
    case "rulemix": { const rs = shuffle(D.rules.filter(r => S.rules[r.id] != null)).slice(0, 4); return (rs.length ? rs : D.rules.slice(0, 4)).flatMap(r => shuffle(r.fill).slice(0, 2).map(f => ({ t: "gfill", r, f }))); }
    case "mix": { const due = dueWords(), pool = Object.keys(S.words).map(Number); const list = due.length ? shuffle(due).slice(0, 10) : shuffle(pool).slice(0, 8); return list.map(m => ({ t: "srs", n: m, pool: pool.length >= 3 ? pool : D.words.slice(0, 40).map(w => w.n) })); }
    case "quiz": return chapQuizSteps(chapOf(n));
    case "cw": return Array.from({ length: lv === "intro" ? 2 : 3 }, () => ({ t: "cw", lv }));
    case "dict": return bandPick(SPOOL(), lv, dr.n || 5).map(x => ({ t: "dict", s: x }));
    case "lr": return bandPick(SPOOL(), lv, lv === "intro" ? 5 : 7).map(x => ({ t: "lr", s: x }));
    case "bas": { const it = shuffle(D.prac.bas).sort((a, b) => a.ans.length - b.ans.length); return bandPick(it, lv, lv === "intro" ? 5 : lv === "mid" ? 8 : 10).map(x => ({ t: "bas2", x })); }
    case "iv": { const first = D.prac.interview.find(q => q.id === dr.id), rest = shuffle(D.prac.interview.filter(q => q !== first)); return [first || rest[0], ...rest].slice(0, lv === "intro" ? 1 : lv === "mid" ? 2 : 3).map(q => ({ t: "iv", q })); }
    case "email": case "disc": {
      const list = dr.t === "email" ? D.prac.emails : D.prac.discussions, e = list.find(x => x.id === dr.id) || shuffle(list)[0];
      const cfg = { intro: [12, 50], mid: [dr.t === "email" ? 9 : 12, 80], adv: [dr.t === "email" ? 7 : 10, 100] }[lv];
      return [{ t: "write", kind: dr.t, e, mins: cfg[0], minW: cfg[1] }];
    }
    case "read": { const r = pickRead(lv, lv === "intro" ? "daily" : "academic"); return [{ t: "rtext", r }, ...r.q.map((q, k) => ({ t: "rq", r, q, k }))]; }
    case "speed": { const r = pickRead("mid"); return [{ t: "speed", r }, ...r.q.slice(0, 3).map((q, k) => ({ t: "rq", r, q, k }))]; }
    case "weak": { const k = weakSkill(); return bandPick(SPOOL(), lv, 6).map(x => ({ t: k === "S" ? "lr" : "dict", s: x })); }
  }
  return [];
}
function weakSkill() { const f = (D.sc && fullsDone && fullsDone()) || []; try { const last = f.length && SC().f[f[f.length - 1]]; if (last) { const m = Object.entries({ R: last.R, L: last.L, W: last.W, S: last.S }).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]); if (m.length) return m[0][0]; } } catch (e) {} return "L"; }
async function runDrill(n, i) {
  await loadRead();
  const s = STEPS[n - 1].steps[i], steps = withRubric(drillSteps(n, s, i));
  if (!steps.length) return toast("لا يوجد تمرين لهذه الخطوة");
  if (P) { const el = $(".player"); if (el) el.remove(); P = null; }
  const host = $("#dh" + i); host.innerHTML = "";
  app.querySelectorAll(".sc.open [data-drill], .sc.open [data-sdone], .sc.open [data-lv]").forEach(b => b.closest(".drill, .drow") ? b.closest(".drill, .drow").classList.add("xhid") : b.classList.add("xhid"));
  const pk = ({ cw: "cw", dict: "an", bas: "bas", lr: "lr", iv: "iv", email: "em", disc: "ad" })[(s.drill || {}).t];
  startPlayer({ kind: "drill", n, si: i, pk, host, steps: [...steps, { t: "done" }], graded: true,
    onClose: acc => {
      const sd = dst(n);
      if (acc != null) { const dt = (s.drill || {}).t; skillLog(dt === "weak" ? weakSkill() : DRILL_SKILL[dt], acc); (sd.sc = sd.sc || {})[i] = acc; if (s.k === "exit") sd.exit = acc; if (!sd.st[i] && s.k !== "warm") { sd.st[i] = today(); addXP(3); } save(); if (STEPS[n - 1].steps.every((_, k) => sd.st[k]) && !sd.done) return stepDone(n, i); }
      OPEN[n] = sd.st[i] ? nextOpen(n, i) : i; renderDay(n);
    } });
  setTimeout(() => host.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
}
function nextOpen(n, i) { const sd = dst(n), steps = STEPS[n - 1].steps; for (let k = i; k < steps.length; k++) if (!sd.st[k]) return k; return null; }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-lv]"); if (!b || route !== "day") return;
  const [i, dlt] = b.dataset.lv.split(":").map(Number), n = +location.hash.split("/")[1], s = STEPS[n - 1].steps[i], k = s.drill.t, L = ["intro", "mid", "adv"];
  const cur = L.indexOf(drillLv(n, s)), nv = L[Math.max(0, Math.min(2, cur + dlt))];
  (S.lvPick = S.lvPick || {})[k] = nv; save(); toast(`مستوى ${DRILL_NAME[k]}: ${LVN[nv]}`); OPEN[n] = i; renderDay(n);
});

/* ---------------- player ---------------- */
let P = null;
function openLessonP(n) { startPlayer({ kind: "day", n, steps: buildLesson(n), resume: (S.days[n] || {}).step || 0 }); }
function openA1(i) {
  const x = D.a1[i];
  const steps = [{ t: "a1idea", x }, { t: "a1ex", x }, ...x.quiz.map(q => ({ t: "mcq", q: q[0], opts: q[1], ans: q[2] })), { t: "done", a1: x }];
  startPlayer({ kind: "a1", id: x.id, steps });
}
function openQuiz(w) {
  const ws = weekDays(w).flatMap(d => d.words), qs = [];
  shuffle(ws).slice(0, 6).forEach(n => qs.push({ t: "wmean", n, pool: ws }));
  shuffle(ws).slice(0, 2).forEach(n => qs.push({ t: "wfill", n, pool: ws }));
  const rules = weekDays(w).map(d => RULE_BY_DAY[d.n]).filter(Boolean);
  rules.forEach(r => shuffle(r.fill).slice(0, 2).forEach(f => qs.push({ t: "gfill", r, f })));
  if (!qs.length) { S.quizzes[w] = 100; save(); toast("هذا الفصل للتدريب والمحاكاة، ولا يحتاج اختباراً. تم احتسابه مكتملاً"); return render(); }
  startPlayer({ kind: "quiz", w, steps: [...shuffle(qs).slice(0, 10), { t: "done", quiz: w }], graded: true });
}
function startPlayer(o) {
  P = Object.assign({ i: o.resume && o.resume < o.steps.length - 1 ? o.resume : 0, right: 0, total: 0, xp: 0 }, o);
  if (!o.host) document.body.style.overflow = "hidden";
  drawStep();
}
function closePlayer() { if (typeof lsStop === "function") lsStop(); const el = $(".player"); if (el) el.remove(); document.body.style.overflow = ""; if (P && P.host) { const cb = P.onClose, acc = P.acc; P = null; if (cb) cb(acc); return; } P = null; render(); }
function progressSave() {
  if (P.kind === "day") { const s = S.days[P.n] || (S.days[P.n] = {}); s.step = P.i; s.total = P.steps.length - 1; save(); }
}
function drawStep() {
  if (typeof LSEQ !== "undefined") LSEQ++;
  let el = $(".player"); if (!el) { el = document.createElement("div"); el.className = "player" + (P.host ? " inl" : ""); (P.host || document.body).appendChild(el); }
  const s = P.steps[P.i], pct = 100 * P.i / (P.steps.length - 1);
  if (!el.firstChild) el.innerHTML = `<div class="p-top"><button class="x" id="px" aria-label="إغلاق">${ic("x")}</button><div class="ptrack"><i></i></div>${ratePill()}</div><div class="p-body" id="pb"></div><div class="p-foot" id="pf"></div>`;
  $("#px").onclick = () => { progressSave(); closePlayer(); };
  if (P.host) { $("#px").setAttribute("aria-label", "إغلاق التمرين"); }
  requestAnimationFrame(() => { $(".ptrack i").style.width = pct + "%"; });
  const pb = $("#pb"), pf = $("#pf");
  pb.style.animation = "none"; void pb.offsetWidth; pb.style.animation = "rise .3s var(--ease)";
  STEP[s.t](s, pb, pf);
  try { tryMark(); } catch (e) {}
  pb.scrollTop = 0;
  if (P.host && P.i) { const t = el.getBoundingClientRect().top; if (t < 0 || t > innerHeight * .5) el.scrollIntoView({ block: "start", behavior: "smooth" }); }
}
function next() { P.i++; progressSave(); if (P.i >= P.steps.length) return closePlayer(); drawStep(); }
function footContinue(pf, label = "متابعة") { pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="nx">${label}</button>`; $("#nx").onclick = next; }
function footCheck(pf, check, disabled = true) {
  pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="ck" ${disabled ? "disabled" : ""}>تحقق</button>`;
  $("#ck").onclick = () => { const r = check(); if (r) feedback(pf, r.ok, r.msg); };
}
const PRAISE = ["أحسنت!", "ممتاز!", "رائع!", "إجابة صحيحة!"];
function feedback(pf, ok, msg = "") {
  P.total++; if (ok) { P.right++; P.xp += 2; } else { logMistake(P.steps[P.i]); save(false); }
  if (P.kind === "writelad") wlUpdate();
  if (ok && P.kind === "recap") { const st = P.steps[P.i]; if (st && st.fromMistake) { const L = dayLog(P.date); L.fixed = (L.fixed || 0) + 1; } }
  pf.className = "p-foot";
  pf.innerHTML = `<div class="sheet ${ok ? "ok" : "bad"}"><div class="fb ${ok ? "ok" : "bad"}"><span class="ic">${ic(ok ? "check" : "x")}</span><div>${ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : "ليست صحيحة"}${msg ? `<small>${msg}</small>` : ""}</div></div><button class="btn ${ok ? "ok" : "bad"}" id="nx">متابعة</button></div>`;
  $("#nx").onclick = next;
  if (navigator.vibrate) navigator.vibrate(ok ? 15 : [40, 40, 40]);
}
function mcqUI(pb, pf, html, opts, ansIdx, why = "") {
  const L = ["A", "B", "C", "D", "E"];
  pb.innerHTML = html + `<div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${L[i]}</span><span>${o}</span></button>`).join("")}</div>`;
  let sel = -1;
  pb.querySelectorAll(".opt").forEach(b => b.onclick = () => { if ($(".sheet")) return; pb.querySelectorAll(".opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = +b.dataset.i; $("#ck").disabled = false; });
  footCheck(pf, () => {
    if (sel < 0) return null;
    pb.querySelectorAll(".opt").forEach((b, i) => { if (i === ansIdx) b.classList.add("right"); else if (i === sel) b.classList.add("wrong"); b.disabled = true; });
    return { ok: sel === ansIdx, msg: why };
  });
}
function dayLog(d = today()) { S.log = S.log || {}; const L = S.log[d] || (S.log[d] = { words: [], rules: [], mistakes: [] }); return L; }
function trimLog() { const ks = Object.keys(S.log || {}).sort(); while (ks.length > 14) delete S.log[ks.shift()]; }
function learnWord(n) { if (!S.words[n]) { S.words[n] = { box: 1, due: addDays(today(), 1) }; const L = dayLog(); if (!L.words.includes(n)) L.words.push(n); } }
function logRule(id) { const L = dayLog(); if (id && !L.rules.includes(id)) L.rules.push(id); }
function logMistake(st) {
  if (!st || P.kind === "recap") return;
  let m = null;
  if ((st.t === "wmean" || st.t === "wfill" || st.t === "srs") && st.n) m = { t: st.t === "srs" ? "wmean" : st.t, n: st.n };
  else if (st.r && st.f) { const key = st.t === "gfill" ? "fill" : st.t === "gfix" ? "fix" : st.t === "bas" ? "bas" : null; if (key) m = { t: st.t, rid: st.r.id, i: st.r[key].indexOf(st.f) }; }
  else if (st.t === "bas2" && st.x) m = { t: "bas2", i: D.prac.bas.indexOf(st.x) };
  if (!m) return;
  const L = dayLog(), k = JSON.stringify(m); if (!L.mistakes.some(x => JSON.stringify(x) === k)) L.mistakes.push(m);
}
function distract(n, pool, k = 2) {
  const w = W(n), cands = pool.filter(m => m !== n && W(m).ar !== w.ar);
  const extra = D.words.filter(x => x.pos === w.pos && x.n !== n);
  return shuffle(cands.length >= k ? cands : cands.concat(shuffle(extra).slice(0, 6).map(x => x.n))).slice(0, k);
}
function blankSentence(n) {
  const w = W(n), word = w.word.toLowerCase();
  for (const k of ["e1", "e2", "e3"]) {
    const s = w[k], re = new RegExp("\\b(" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\w*)", "i");
    if (re.test(s)) return { s: s.replace(re, "______"), ar: w["a" + k[1]] };
  }
  return { s: w.e1.replace(new RegExp(w.word.split(" ")[0], "i"), "______"), ar: w.a1 };
}
function blanksIn(q) { return (q.match(/_{3,}/g) || []).length; }
function checkFill(given, ans) {
  const parts = ans.split(/\s*\/\s*/);
  const g = given.map(norm);
  if (given.length > 1) return parts.length === given.length && parts.every((p, i) => norm(p) === g[i]);
  return parts.some(p => norm(p) === g[0]) || norm(ans) === g[0];
}

const STEP = {
  intro(s, pb, pf) {
    const d = s.d, lv = levelOfWeek(d.week);
    pb.innerHTML = `<div class="kicker" style="color:${lv.color}">المستوى ${lv.name} · الفصل ${d.week} · يومك ${pos(d.n)}</div>
     <div class="q">${fmt(d.title)}</div><p><b>هدف اليوم:</b> ${fmt(d.goal)}</p>
     <div class="focus-tip">${ic("bolt")}<span>ابدأ بالأصعب وأنت في أعلى تركيزك، والكلمات في آخر الساعتين.</span></div>
     <div class="sec-h" style="margin-top:8px">توزيع الوقت</div><div class="blocks">${d.blocks.map(b => `<div class="blk"><span>${esc(b[0])}</span><span>${fmt(b[1])}</span></div>`).join("")}</div>
     <div class="small muted">في هذا الدرس: ${[`${d.tasks.length === 1 ? "مهمة واحدة" : d.tasks.length === 2 ? "مهمتان" : d.tasks.length + " مهام"} من الخطة`, RULE_BY_DAY[d.n] ? "قاعدة بتمارينها" : "", d.words.length ? `${d.words.length} كلمات جديدة في آخر الساعتين` : ""].filter(Boolean).join("، ثم ")}.</div>
     ${S.path === "A2" && d.a2 ? `<div class="note"><b>مسار A2:</b> ${fmt(d.a2)}</div>` : ""}${S.path === "B1" && d.b1 ? `<div class="note"><b>مسار B1:</b> ${fmt(d.b1)}</div>` : ""}`;
    if (parseBlocks(d)) {
      const run = S.timer && S.timer.n === d.n;
      pb.insertAdjacentHTML("beforeend", `<button class="btn sec" id="tmgo" style="margin-top:12px">${ic("timer")} ${run ? "مؤقت الساعتين يعمل الآن" : "ابدأ مؤقت الساعتين"}</button><p class="tiny muted" style="margin:6px 4px 0">يعدّ معك أجزاء اليوم بالترتيب، وينبهك بصوت عند الانتقال من جزء إلى الذي بعده.</p>`);
      $("#tmgo").onclick = () => { if (!(S.timer && S.timer.n === d.n)) startTimer(d.n); $("#tmgo").innerHTML = `${ic("timer")} مؤقت الساعتين يعمل الآن`; };
    }
    footContinue(pf, "ابدأ");
  },
  word(s, pb, pf) {
    const w = W(s.n);
    pb.innerHTML = `<div class="kicker">كلمة جديدة · ${w.n} من 730</div><div class="wcard" style="margin-top:12px">
      <div class="w en">${esc(w.word)}</div><span class="pos">${POS[w.pos] || esc(w.pos)}</span>
      <div class="ar">${esc(w.ar)}</div>${w.rel ? `<div class="rel">${relHTML(w.rel)}</div>` : ""}
      <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${spk(w.word)}<button class="btn sec sm" id="pron">${ic("mic")} انطقها</button></div><div id="pronr"></div></div>
      ${["1", "2", "3"].map(k => `<div class="ex"><div class="row"><div class="e en" style="flex:1">${esc(w["e" + k])}</div>${spk(w["e" + k], 1)}</div><div class="a">${esc(w["a" + k])}</div></div>`).join("")}`;
    learnWord(s.n); setTimeout(() => speak(w.word), 600);
    $("#pron").onclick = () => pronCheck(w.word, $("#pron"), $("#pronr"));
    footContinue(pf, "فهمت");
  },
  wmean(s, pb, pf) {
    const w = W(s.n), ops = shuffle([s.n, ...distract(s.n, s.pool)]);
    mcqUI(pb, pf, `<div class="kicker">ما معنى الكلمة؟</div><div class="row" style="gap:12px;margin:10px 0 20px"><div class="q en" style="margin:0;font-size:30px">${esc(w.word)}</div>${spk(w.word, 1)}</div>`,
      ops.map(m => esc(W(m).ar)), ops.indexOf(s.n), `<span class="en">${esc(w.word)}</span> = ${esc(w.ar)}`);
  },
  wfill(s, pb, pf) {
    const w = W(s.n), b = blankSentence(s.n), ops = shuffle([s.n, ...distract(s.n, s.pool)]);
    mcqUI(pb, pf, `<div class="kicker">اختر الكلمة المناسبة</div><div class="q en" style="text-align:left">${esc(b.s)}</div><div class="small muted" style="margin:-8px 0 14px">${esc(b.ar)}</div>`,
      ops.map(m => `<span class="en">${esc(W(m).word)}</span>`), ops.indexOf(s.n));
  },
  ridea(s, pb, pf) {
    logRule(s.r.id);
    pb.innerHTML = `<div class="kicker">قاعدة اليوم</div><div class="q">${fmt(s.r.title)}</div><div class="sec-h" style="margin-top:0">الفكرة ببساطة</div><p>${fmt(s.r.idea)}</p>`;
    footContinue(pf);
  },
  rpart(s, pb, pf) {
    pb.innerHTML = `<div class="kicker">${fmt(s.r.title)}</div>` + partHTML(s.p);
    footContinue(pf);
  },
  rex(s, pb, pf) {
    pb.innerHTML = `<div class="kicker">${fmt(s.r.title)}</div><div class="sec-h">أمثلة</div>${s.r.examples.map(e => `<div class="ex"><div class="row"><div class="e en" style="flex:1">${fmt(e[0])}</div>${spk(e[0], 1)}</div><div class="a">${fmt(e[1])}</div></div>`).join("")}`;
    footContinue(pf);
  },
  rmist(s, pb, pf) {
    pb.innerHTML = `<div class="kicker">${fmt(s.r.title)}</div><div class="sec-h">أخطاء شائعة</div>${s.r.mistakes.map(m => `<div class="mist"><div class="w en">${fmt(m[0])}</div><div class="r en">${fmt(m[1])}</div><div class="small muted">${fmt(m[2])}</div></div>`).join("")}`;
    footContinue(pf, "إلى التمارين");
  },
  gfill(s, pb, pf) {
    const [q, a, why] = s.f, nb = Math.max(1, blanksIn(q)), multi = nb > 1 && a.split(/\s*\/\s*/).length === nb;
    const k = multi ? nb : 1;
    pb.innerHTML = `<div class="kicker">أكمل الفراغ</div><div class="q en" style="text-align:left">${fmt(q)}</div>
      ${Array.from({ length: k }, (_, i) => `<input class="inp" data-b="${i}" placeholder="${k > 1 ? "الفراغ " + (i + 1) : "اكتب الإجابة"}" autocapitalize="off" autocomplete="off" spellcheck="false" style="margin-bottom:10px">`).join("")}`;
    const ins = [...pb.querySelectorAll(".inp")];
    footCheck(pf, () => {
      const g = ins.map(i => i.value); if (g.some(v => !v.trim())) return null;
      ins.forEach(i => i.disabled = true);
      return { ok: checkFill(g, a), msg: `الإجابة: <span class="en">${fmt(a)}</span><br>${fmt(why)}` };
    });
    ins.forEach(i => i.oninput = () => $("#ck").disabled = ins.some(x => !x.value.trim()));
    ins[0].focus();
  },
  gfix(s, pb, pf) {
    const [q, a, why] = s.f;
    pb.innerHTML = `<div class="kicker">صحّح الخطأ: اكتب الجملة صحيحة</div><div class="mist"><div class="w en" style="text-decoration:none">${fmt(q)}</div></div>
      <textarea class="inp" id="gi" rows="3" autocapitalize="sentences" autocomplete="off" spellcheck="false">${esc(plain(q))}</textarea>`;
    const gi = $("#gi");
    footCheck(pf, () => { gi.disabled = true; return { ok: norm(gi.value) === norm(plain(a)), msg: `الصحيح: <span class="en">${fmt(a)}</span><br>${fmt(why)}` }; }, false);
  },
  bas(s, pb, pf) {
    const [chunks, ans] = s.f, toks = chunks.split(/\s*\/\s*/), order = shuffle(toks.map((t, i) => i));
    const picked = [];
    pb.innerHTML = `<div class="kicker">رتّب الكلمات لتكوّن جملة</div><div class="bank ans" id="ba" dir="ltr"></div><div class="bank" id="bk" dir="ltr">${order.map(i => `<button class="tok" data-i="${i}">${esc(toks[i])}</button>`).join("")}</div>`;
    const ba = $("#ba"), bk = $("#bk");
    const draw = () => { ba.innerHTML = picked.map((i, k) => `<button class="tok" data-k="${k}">${esc(toks[i])}</button>`).join(""); bk.querySelectorAll(".tok").forEach(b => b.classList.toggle("used", picked.includes(+b.dataset.i))); $("#ck").disabled = picked.length !== toks.length; };
    bk.onclick = e => { const b = e.target.closest(".tok"); if (!b || b.classList.contains("used") || pf.className.includes("ok") || pf.className.includes("bad")) return; picked.push(+b.dataset.i); draw(); };
    ba.onclick = e => { const b = e.target.closest(".tok"); if (!b || pf.className.includes("ok") || pf.className.includes("bad")) return; picked.splice(+b.dataset.k, 1); draw(); };
    footCheck(pf, () => ({ ok: norm(picked.map(i => toks[i]).join(" ")) === norm(ans), msg: `<span class="en">${esc(ans)}</span>` }));
  },
  task(s, pb, pf) {
    const { d, tk } = s, st = (S.days[d.n] || {}), dn = (st.tasks || {});
    const mins = parseInt(String(tk.min).replace(/[^\d]/g, "")) || 0;
    const links = tk.links.map(l => linkHTML(l)).join("");
    pb.innerHTML = `<div class="kicker">مهمة من الخطة · ${s.i + 1} من ${d.tasks.length}</div>
     <div class="row" style="margin-top:10px"><span class="cat" style="--c:${CATC[tk.cat] || "#667085"}">${CAT[tk.cat] || tk.cat}</span><span class="small muted row" style="gap:4px">${ic("timer")} ${esc(tk.min)}</span></div>
     <div class="q" style="margin-top:8px">${fmt(tk.title)}</div><p class="muted" style="margin-top:-8px">${fmt(tk.nature)}</p>
     <div class="task-steps">${tk.steps.map((x, k) => `<div class="step" data-k="${k}"><span class="cbx ${dn[tk.id + ":" + k] ? "on" : ""}">${ic("check")}</span><span>${fmt(x)}</span></div>`).join("")}</div>
     ${links ? `<div class="links">${links}</div>` : ""}
     ${mins ? `<div class="timer"><button class="btn sec sm" id="tm">${ic("play")} مؤقت ${mins} دقيقة</button><b id="tv"></b></div>` : ""}`;
    pb.querySelectorAll(".step").forEach(x => x.onclick = () => {
      const sd = S.days[d.n] || (S.days[d.n] = {}); sd.tasks = sd.tasks || {}; const key = tk.id + ":" + x.dataset.k;
      sd.tasks[key] = !sd.tasks[key]; x.firstElementChild.classList.toggle("on", sd.tasks[key]); save();
    });
    const tb = $("#tm"); if (tb) timerBind(tb, $("#tv"), mins);
    footContinue(pf, "أنجزت المهمة");
  },
  a1idea(s, pb, pf) { pb.innerHTML = `<div class="kicker">مراجعة A1</div><div class="q">${fmt(s.x.title)}</div><p>${fmt(s.x.idea)}</p>`; footContinue(pf); },
  a1ex(s, pb, pf) { STEP.rex({ r: { title: s.x.title, examples: s.x.examples } }, pb, pf); },
  mcq(s, pb, pf) { const ops = s.opts.map((o, i) => ({ o, i })), sh = shuffle(ops); mcqUI(pb, pf, `<div class="kicker">اختر الإجابة</div><div class="q en" style="text-align:left">${esc(s.q)}</div>`, sh.map(x => `<span class="en">${esc(x.o)}</span>`), sh.findIndex(x => x.i === s.ans)); },
  done(s, pb, pf) {
    let title = "أنهيت الدرس!", sub = "";
    const acc = P.self != null ? P.self : P.total ? Math.round(100 * P.right / P.total) : 100;
    if (P.kind === "day") {
      const sd = S.days[P.n] || (S.days[P.n] = {}); if (!sd.done) { sd.done = today(); P.xp += 10; }
      sd.step = 0; if (RULE_BY_DAY[P.n]) S.rules[RULE_BY_DAY[P.n].id] = Math.max(S.rules[RULE_BY_DAY[P.n].id] || 0, acc);
      title = `أنهيت يومك ${pos(P.n)}!`; sub = s.d.rec ? `<div class="card" style="text-align:start"><b>سجّل في دفترك:</b><ul class="lst">${(Array.isArray(s.d.rec) ? s.d.rec : [s.d.rec]).map(x => `<li>${fmt(x)}</li>`).join("")}</ul></div>` : "";
      if (s.d.third) sub += `<div class="card" style="text-align:start"><b>الساعة الثالثة (اختيارية):</b> ${fmt(s.d.third)}</div>`;
    } else if (P.kind === "a1") { S.a1[s.a1.id] = acc; title = "أنهيت درس المراجعة!"; }
    else if (P.kind === "quiz") { S.quizzes[s.quiz] = Math.max(S.quizzes[s.quiz] || 0, acc); title = acc >= 70 ? "نجحت في اختبار الفصل!" : "أنهيت اختبار الفصل"; sub = acc < 70 ? `<p class="muted">راجع كلمات الفصل وقواعده، ثم أعد الاختبار.</p>` : ""; }
    else if (P.kind === "prac") { pracMark(s.prac, P.total || P.self != null ? acc : null); if (P.total || P.self != null) skillLog(({ cw: "R", dl: "R", ap: "R", cr: "L", cv: "L", an: "L", tk: "L", bas: "W", em: "W", ad: "W", lr: "S", iv: "S" })[s.prac], acc); title = "أنهيت التمرين!"; }
    else if (P.kind === "rule") { S.rules[s.rid] = Math.max(S.rules[s.rid] || 0, acc); title = "أنهيت تمارين القاعدة!"; }
    else if (P.kind === "writelad") { const lv = s.writelad, prev = wrBest(lv); (S.wrb = S.wrb || {})[lv] = Math.max(prev, acc); skillLog("W", acc); const nx = lv === "easy" ? "mid" : lv === "mid" ? "hard" : null; title = acc >= PASS ? (nx && prev < PASS ? `أحسنت! فُتحت الكتابة ${LVA[nx]}` : "أحسنت!") : `حصلت على ${acc}%، والمطلوب ${PASS}% لفتح الدرجة التالية`; }
    else if (P.kind === "speak") { const lv = s.speak, prev = spBest(lv); (S.spb = S.spb || {})[lv] = Math.max(prev, acc); skillLog("S", acc); const nx = lv === "easy" ? "mid" : lv === "mid" ? "hard" : null; title = acc >= PASS ? (nx && prev < PASS ? `أحسنت! فُتحت المحادثة ${LVA[nx]}` : "أحسنت!") : `حصلت على ${acc}%، والمطلوب ${PASS}% لفتح الدرجة التالية`; }
    else if (P.kind === "readlad") { const lv = s.readlad, prev = rdBest(lv); (S.rdb = S.rdb || {})[lv] = Math.max(prev, acc); skillLog("R", acc); const nx = lv === "easy" ? "mid" : lv === "mid" ? "hard" : null; title = acc >= PASS ? (nx && prev < PASS ? `أحسنت! فُتحت القراءة ${LVA[nx]}` : "أحسنت!") : `حصلت على ${acc}%، والمطلوب ${PASS}% لفتح الدرجة التالية`; }
    else if (P.kind === "listen") { const lv = s.listen, prev = lsBest(lv); (S.lsb = S.lsb || {})[lv] = Math.max(prev, acc); skillLog("L", acc); const nx = lv === "easy" ? "mid" : lv === "mid" ? "hard" : null; title = acc >= PASS ? (nx && prev < PASS ? `أحسنت! فُتح الاستماع ${LVA[nx]}` : "أحسنت!") : `حصلت على ${acc}%، والمطلوب ${PASS}% لفتح الدرجة التالية`; }
    else if (P.kind === "drill") { P.acc = acc; if (P.pk) pracMark(P.pk, P.total ? acc : null); title = P.total ? (acc >= 90 ? "ممتاز! أتقنت التمرين" : acc >= 60 ? "أنهيت التمرين" : "أنهيت التمرين، والمستوى الأسهل قد يناسبك الآن") : "أنهيت التمرين"; }
    else if (P.kind === "cp") { (S.cp = S.cp || {})[s.cp] = Math.max(cpScore(s.cp) || 0, acc); const ok = acc >= PASS; title = ok ? `اجتزت نقطة تفتيش الفصل ${s.cp}!` : `حصلت على ${acc}%، والمطلوب ${PASS}%`; sub = ok ? `<p class="muted">فُتح الفصل التالي.</p>` : `<p class="muted">راجع كلمات الفصل وقاعدته من «المراجعة»، ثم أعد المحاولة. أخطاؤك محفوظة في مراجعة اليوم.</p>`; }
    else if (P.kind === "lvtest") { const ok = acc >= PASS; if (ok) (S.cert = S.cert || {})[s.lvtest] = { s: acc, d: today() }; title = ok ? "نجحت في اختبار نهاية المستوى!" : `حصلت على ${acc}%، والمطلوب ${PASS}%`; sub = ok ? `<button class="btn pri" id="cert">${ic("trophy")} شهادتك</button>` : `<p class="muted">راجع أخطاءك، ثم أعد الاختبار.</p>`; }
    addXP(P.xp); save();
    const parts = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = 90 + Math.random() * 40; return `<i class="p" style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;background:${["#5B5BF6", "#FF8A00", "#12B76A", "#F0567A", "#9B5DE5"][i % 5]};left:55px;top:55px"></i>`; }).join("");
    pb.innerHTML = `<div class="done-big"><div class="burst">${ic("check")}${parts}</div><div class="q">${title}</div>
      <div class="stat3"><div><b>${acc}%</b><span class="tiny">الدقة</span></div><div><b>+${P.xp}</b><span class="tiny">نقاط</span></div><div><b style="color:var(--warm)">${S.streak.n}</b><span class="tiny">أيام متتالية</span></div></div>${sub}</div>`;
    const wantRecap = P.kind === "day";
    pf.className = "p-foot"; pf.innerHTML = `${wantRecap ? `<button class="btn sec" id="rc" style="margin-bottom:10px">${ic("spark")} راجع ما تعلمته الآن</button>` : ""}<button class="btn" id="nx">متابعة</button>`;
    $("#nx").onclick = () => { P.i = P.steps.length; closePlayer(); };
    if ($("#cert")) $("#cert").onclick = () => { const l = s.lvtest; P.i = P.steps.length; closePlayer(); showCert(l); };
    if ($("#rc")) $("#rc").onclick = () => { P.i = P.steps.length; const el = $(".player"); if (el) el.remove(); P = null; openRecap(today()); };
  },
};
function partHTML(p) {
  const [h, kind, data] = p; let body = "";
  if (kind === "table") {
    const hd = data[0], rows = Array.isArray(data[1]) && Array.isArray(data[1][0]) ? data[1] : data.slice(1);
    body = `<div style="overflow-x:auto"><table class="tbl"><tr>${hd.map(c => `<th>${fmt(c)}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  } else body = `<ul class="lst">${data.map(x => `<li>${fmt(x)}</li>`).join("")}</ul>`;
  return `<div class="sec-h">${fmt(h)}</div>${body}`;
}
function relHTML(rel) {
  const m = String(rel || "").match(/^([≈≠])\s*([^(]+?)\s*\(([^)]*)\)\s*$/);
  if (!m) return fmt(esc(rel));
  return `${m[1] === "≠" ? "عكسها" : "قريبة منها"}: <span class="en">${esc(m[2])}</span> (${esc(m[3])})`;
}
function linkHTML(l) {
  const u = l.u || "";
  if (l.ext && /toeflmocktests\.com|test-ninjas\.com|lingoleap\.ai|prepex\.ai|tstprep\.com|goarno\.io|prepiva\.co|galvanizetestprep\.com|magoosh\.com|learningenglish\.voanews\.com|bbc\.co\.uk|breakingnewsenglish\.com/.test(u)) return `<a class="lk" href="#practice">${ic("target")} ${esc(l.t)} · من صفحة التدريب</a>`;
  if (l.ext) return `<a class="lk" href="${esc(u)}" target="_blank" rel="noopener">${ic("ext")} ${esc(l.t)}</a>`;
  let m;
  if ((m = u.match(/^#(?:key-)?(g\d+)$/))) return `<a class="lk" href="#rule/${m[1]}">${ic("text")} ${esc(l.t)}</a>`;
  if ((m = u.match(/^#(?:test-d|fs-)(\d+)$/)) && FULL_DAYS.includes(+m[1])) return `<button class="lk" data-sheet="f:${m[1]}">${ic("trophy")} ${esc(l.t)}</button>`;
  if ((m = u.match(/^#sim-(\d+)$/)) && D.sc.sims[m[1]]) return `<button class="lk" data-sheet="s:${m[1]}">${ic("edit")} ${esc(l.t)}</button>`;
  if (u === "#sim-guide") return `<button class="lk" data-sheet="g">${ic("book")} ${esc(l.t)}</button>`;
  if (/^#tp-\d+$/.test(u)) return `<button class="lk" data-sheet="p">${ic("target")} ${esc(l.t)}</button>`;
  if (/^#va-/.test(u)) return `<a class="lk" href="#words">${ic("layers")} ${esc(l.t)}</a>`;
  const pgN = BOOK_PAGES[u.slice(1)];
  if (pgN) return `<a class="lk" href="${BOOK_URL}#page=${pgN}" target="_blank" rel="noopener">${ic("book")} ${esc(l.t)} · في الكتاب ص ${BOOK_LABELS[u.slice(1)] || pgN}</a>`;
  return `<span class="lk book">${ic("book")} ${esc(l.t)} · في الكتاب</span>`;
}
function timerBind(btn, out, mins) {
  let left = mins * 60, h = null;
  const show = () => out.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  btn.onclick = () => {
    if (h) { clearInterval(h); h = null; btn.innerHTML = ic("play") + " استئناف"; return; }
    btn.innerHTML = ic("pause") + " إيقاف"; show();
    h = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(h); h = null; btn.textContent = "انتهى الوقت"; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); toast("انتهى وقت المهمة"); } }, 1000);
  };
}

/* ---------------- daily recap ---------------- */
function recapDate() { const t = today(), y = addDays(t, -1), L = S.log || {}; const has = d => L[d] && (L[d].words.length || L[d].rules.length || L[d].mistakes.length); return has(t) ? t : has(y) ? y : null; }
function mistakeStep(m) {
  if (m.t === "wmean" || m.t === "wfill") return W(m.n) ? { t: m.t, n: m.n, pool: dayLog(P ? P.date : today()).words.length >= 3 ? dayLog().words : Object.keys(S.words).map(Number), fromMistake: 1 } : null;
  if (m.rid && RULE[m.rid]) { const r = RULE[m.rid], key = m.t === "gfill" ? "fill" : m.t === "gfix" ? "fix" : "bas", f = r[key][m.i]; return f ? { t: m.t, r, f, fromMistake: 1 } : null; }
  if (m.t === "bas2" && D.prac.bas[m.i]) return { t: "bas2", x: D.prac.bas[m.i], fromMistake: 1 };
  return null;
}
function openRecap(date) {
  date = date || recapDate(); if (!date) return toast("لا شيء للمراجعة بعد. ابدأ درس اليوم أولاً.");
  const L = dayLog(date), pool = Object.keys(S.words).map(Number);
  const steps = [{ t: "recapIntro", date }];
  shuffle(L.words).slice(0, 12).forEach(n => steps.push({ t: "wrev", n, pool: L.words.length >= 3 ? L.words : pool }));
  L.rules.forEach(id => { const r = RULE[id]; if (!r) return; steps.push({ t: "rkey", r }); shuffle(r.fill).slice(0, 2).forEach(f => steps.push({ t: "gfill", r, f })); });
  const ms = shuffle(L.mistakes.map(mistakeStep).filter(Boolean)).slice(0, 15);
  if (ms.length) { steps.push({ t: "mintro", n: ms.length }); steps.push(...ms); }
  steps.push({ t: "done" });
  P = null; startPlayer({ kind: "recap", date, steps });
}
Object.assign(STEP, {
  recapIntro(s, pb, pf) {
    const L = dayLog(s.date), isT = s.date === today();
    pb.innerHTML = `<div class="kicker">مراجعة ${isT ? "اليوم" : "أمس"} · للاستذكار</div><div class="q">ما تعلمته ${isT ? "اليوم" : "أمس"}</div>
     <div class="stat3"><div><b>${L.words.length}</b><span class="tiny">كلمة</span></div><div><b>${L.rules.length}</b><span class="tiny">قاعدة</span></div><div><b style="color:var(--bad)">${L.mistakes.length}</b><span class="tiny">خطأ لتصحيحه</span></div></div>
     ${L.words.length ? `<div class="card"><div class="kicker">الكلمات</div><div class="links" style="margin-top:8px">${L.words.map(n => `<span class="lk en" style="color:var(--ink)">${esc(W(n).word)}</span>`).join("")}</div></div>` : ""}
     ${L.rules.length ? `<div class="card"><div class="kicker">القواعد</div>${L.rules.map(id => RULE[id] ? `<div style="margin-top:6px">${fmt(RULE[id].title)}</div>` : "").join("")}</div>` : ""}
     <p class="small muted">تتذكر الكلمة من معناها، ثم فكرة القاعدة بسؤالين، ثم تعيد الأسئلة التي أخطأت فيها.</p>`;
    footContinue(pf, "ابدأ الاستذكار");
  },
  wrev(s, pb, pf) {
    const w = W(s.n), ops = shuffle([s.n, ...distract(s.n, s.pool)]);
    mcqUI(pb, pf, `<div class="kicker">تذكّر الكلمة بالإنجليزية</div><div class="q" style="font-size:26px;margin:14px 0 20px">${esc(w.ar)}</div>`,
      ops.map(m => `<span class="en">${esc(W(m).word)}</span>`), ops.indexOf(s.n), `<span class="en">${esc(w.word)}</span>: <span class="en">${esc(w.e1)}</span>`);
    const ck = $("#ck"), o = ck.onclick; ck.onclick = () => { o(); setTimeout(() => speak(w.word), 150); };
  },
  rkey(s, pb, pf) {
    logRule(s.r.id);
    pb.innerHTML = `<div class="kicker">تذكّر القاعدة</div><div class="q">${fmt(s.r.title)}</div><div class="card"><div class="kicker">الفكرة ببساطة</div><p style="margin:6px 0 0">${fmt(s.r.idea)}</p></div>
      ${s.r.mistakes[0] ? `<div class="mist"><div class="w en">${fmt(s.r.mistakes[0][0])}</div><div class="r en">${fmt(s.r.mistakes[0][1])}</div><div class="small muted">${fmt(s.r.mistakes[0][2])}</div></div>` : ""}`;
    footContinue(pf, "سؤالان سريعان");
  },
  mintro(s, pb, pf) {
    pb.innerHTML = `<div class="done-big"><div class="burst" style="background:var(--bad)">${ic("review")}</div><div class="q">${s.n} ${s.n > 2 ? "أسئلة" : "سؤال"} أخطأت فيها</div><p class="muted">نعيدها الآن حتى تثبت الإجابة الصحيحة.</p></div>`;
    footContinue(pf, "أعدها");
  },
});

/* ---------------- review ---------------- */
let revTab = "srs";
function renderReview() {
  const due = dueWords(), opp = D.words.filter(w => S.words[w.n] && /^≠/.test(w.rel || ""));
  const g = (id, icn, c, t, sub) => `<button class="it" data-game="${id}" style="width:100%;text-align:start"><span class="ib2" style="--c:${c}">${ic(icn)}</span><span class="t"><b style="font-weight:600">${t}</b><br><span class="tiny">${sub}</span></span>${ic("chev")}</button>`;
  app.innerHTML = topbar("المراجعة") + `<div class="screen">
   <div class="hero" style="--lvc:#9B5DE5"><div class="lbl"><span class="pill">المراجعة الذكية</span></div>
    <div class="big">${due.length}<small>كلمة الآن</small></div>
    <h2 style="font-size:14.5px;opacity:.9">كل كلمة تعود قبل أن تنساها: بعد يوم، ثم 3، ثم 7، ثم 14، ثم 30 يوماً، كما في الكتاب.</h2>
    <button class="btn" id="srs" style="margin-top:16px" ${due.length ? "" : "disabled"}>${due.length ? "ابدأ المراجعة" : "لا شيء الآن، أحسنت"}</button></div>
   ${(() => { const d = recapDate(); if (!d) return ""; const L = dayLog(d); return `<button class="tile wide" id="recap" style="--c:#0FA996;margin-top:12px;width:100%"><span class="ib">${ic("spark")}</span><div class="t"><div style="font-weight:600">مراجعة ${d === today() ? "اليوم" : "أمس"} للاستذكار</div><span>${L.words.length} كلمة · ${L.rules.length} قاعدة · ${L.mistakes.length} خطأ</span></div>${ic("chev")}</button>`; })()}
   <div class="sec-h">ألعاب الكلمات</div>
   <div class="card list">${g("fill", "edit", "#2E90FA", "أكمل الجملة", "10 جمل من كلماتك")}${g("match", "link", "#FF8A00", "وصّل الكلمة بعكسها", opp.length + " كلمة لها عكس")}${g("speed", "bolt", "#F0567A", "تحدي 60 ثانية", "أكبر عدد من المعاني الصحيحة")}</div>
   <button class="linkbtn" id="gmini" style="display:flex;align-items:center;gap:6px;margin:8px auto 0">${ic("play")} شاهد شرحاً سريعاً للألعاب</button>
   <button class="btn sec" data-go="words">${ic("search")} كل الكلمات</button>
   ${learned() < 4 ? `<p class="small muted" style="text-align:center">الألعاب تعمل بعد أن تتعلم 4 كلمات في الدروس.</p>` : ""}</div>` + nav("review");
  $("#srs").onclick = () => startSRS(due);
  if ($("#recap")) $("#recap").onclick = () => openRecap();
  const GN = { fill: "أكمل الجملة", match: "وصّل الكلمة بعكسها", speed: "تحدي 60 ثانية" };
  app.querySelectorAll("[data-game]").forEach(b => b.onclick = () => { if (learned() < 4) return toast("تعلّم 4 كلمات أولاً"); const g = b.dataset.game, run = () => ({ fill: gameFill, match: gameMatch, speed: gameSpeed })[g](); if (!miniTour(g, GN[g], false, run)) run(); });
  if ($("#gmini")) $("#gmini").onclick = () => miniTour("games", "ألعاب المراجعة", true, null, [...MINI.fill, ...MINI.match, ...MINI.speed]);
}
function startSRS(due) {
  const list = shuffle(due).slice(0, 20), pool = Object.keys(S.words).map(Number);
  const steps = list.map(n => ({ t: "srs", n, pool })); steps.push({ t: "done" });
  STEP.srs = (s, pb, pf) => {
    STEP.wmean(s, pb, pf);
    const ck = $("#ck"), orig = ck.onclick;
    ck.onclick = () => { orig(); const ok = pf.classList.contains("ok"), w = S.words[s.n]; w.box = ok ? Math.min(6, w.box + 1) : 1; w.due = addDays(today(), SRS_DAYS[w.box]); save(); };
  };
  startPlayer({ kind: "srs", steps });
}
function gameFill() { const pool = Object.keys(S.words).map(Number); startPlayer({ kind: "game", steps: [...shuffle(pool).slice(0, 10).map(n => ({ t: "wfill", n, pool })), { t: "done" }] }); }
function gameMatch() {
  const ws = shuffle(D.words.filter(w => S.words[w.n] && /^≠/.test(w.rel || ""))).slice(0, 5);
  if (ws.length < 3) return toast("تحتاج 3 كلمات لها عكس على الأقل. أكمل دروساً أكثر.");
  STEP.match = (s, pb, pf) => {
    const L = shuffle(ws.map(w => ({ k: w.n, t: w.word }))), R = shuffle(ws.map(w => ({ k: w.n, t: (w.rel.match(/≠\s*([^(]+)/) || [, ""])[1].trim() })));
    let sel = null, left = ws.length, miss = 0;
    pb.innerHTML = `<div class="kicker">وصّل كل كلمة بعكسها</div><div class="match">${L.map((x, i) => `<button class="opt en" data-s="L" data-k="${x.k}">${esc(x.t)}</button><button class="opt en" data-s="R" data-k="${R[i].k}">${esc(R[i].t)}</button>`).join("")}</div>`;
    pf.className = "p-foot"; pf.innerHTML = `<div class="small muted" style="text-align:center">اضغط كلمة، ثم عكسها</div>`;
    pb.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (!sel) { sel = b; b.classList.add("sel"); return; }
      if (sel === b) { b.classList.remove("sel"); sel = null; return; }
      if (sel.dataset.s !== b.dataset.s && sel.dataset.k === b.dataset.k) { [sel, b].forEach(x => { x.classList.remove("sel"); x.classList.add("right", "gone"); }); left--; }
      else { miss++; b.classList.add("wrong"); setTimeout(() => b.classList.remove("wrong"), 400); sel.classList.remove("sel"); }
      sel = null;
      if (!left) { P.total += ws.length; P.right += Math.max(0, ws.length - miss); P.xp += 5; footContinue(pf, "رائع، متابعة"); }
    });
  };
  startPlayer({ kind: "game", steps: [{ t: "match" }, { t: "done" }] });
}
function gameSpeed() {
  const pool = Object.keys(S.words).map(Number);
  STEP.speed = (s, pb, pf) => {
    let t = 60, score = 0, h;
    const ask = () => {
      const n = pool[Math.floor(Math.random() * pool.length)], ops = shuffle([n, ...distract(n, pool)]);
      pb.innerHTML = `<div class="row" style="justify-content:space-between"><span class="chip">${ic("timer")} <b id="sv">${t}</b></span><span class="chip xp">${ic("check")} ${score}</span></div>
        <div class="q en" style="text-align:center;margin:28px 0">${esc(W(n).word)}</div><div class="opts">${ops.map(m => `<button class="opt" data-m="${m}">${esc(W(m).ar)}</button>`).join("")}</div>`;
      pb.querySelectorAll(".opt").forEach(b => b.onclick = () => { if (+b.dataset.m === n) { score++; P.right++; } P.total++; ask(); });
    };
    pf.className = "p-foot"; pf.innerHTML = ""; ask();
    h = setInterval(() => { t--; const sv = $("#sv"); if (sv) sv.textContent = t; if (t <= 0) { clearInterval(h); P.xp += score; pb.innerHTML = `<div class="done-big"><div class="burst" style="background:#F0567A">${ic("bolt")}</div><div class="q">${score} إجابة صحيحة في 60 ثانية</div></div>`; footContinue(pf); } }, 1000);
  };
  startPlayer({ kind: "game", steps: [{ t: "speed" }, { t: "done" }] });
}

/* ---------------- grammar ---------------- */
function renderGrammar() {
  const groups = LEVELS.filter(l => l.weeks.length).map(l => ({ l, rs: D.rules.filter(r => l.weeks.includes(Math.ceil(+r.day / 7))) })).filter(g => g.rs.length);
  app.innerHTML = topbar("القواعد") + `<div class="screen">${groups.map(g => `<div class="sec-h">المستوى ${g.l.name} · ${g.l.title}</div><div class="card list">${g.rs.map(r => `<a class="it" href="#rule/${r.id}"><span class="ib2" style="--c:${S.rules[r.id] != null ? "#12B76A" : g.l.color}">${S.rules[r.id] != null ? ic("check") : `<b style="font-size:13px">${r.day}</b>`}</span><span class="t">${fmt(r.title)}${S.rules[r.id] != null ? `<br><span class="tiny">${S.rules[r.id]}% في التمارين</span>` : `<br><span class="tiny">اليوم ${r.day}</span>`}</span>${ic("chev")}</a>`).join("")}</div>`).join("")}</div>` + nav("practice");
}
function renderRule(id) {
  const r = RULE[id]; if (!r) return renderGrammar();
  const parts = r.parts.map(partHTML).join("");
  app.innerHTML = topbar("القواعد") + `<div class="screen"><a href="#grammar" class="back">${ic("back")} كل القواعد</a>
   <div class="card"><div class="kicker">اليوم ${r.day}</div><h2 style="margin:4px 0 8px">${fmt(r.title)}</h2><p>${fmt(r.idea)}</p>${parts}
    <div class="sec-h">أمثلة</div>${r.examples.map(e => `<div class="ex"><div class="row"><div class="e en" style="flex:1">${fmt(e[0])}</div>${spk(e[0], 1)}</div><div class="a">${fmt(e[1])}</div></div>`).join("")}
    <div class="sec-h">أخطاء شائعة</div>${r.mistakes.map(m => `<div class="mist"><div class="w en">${fmt(m[0])}</div><div class="r en">${fmt(m[1])}</div><div class="small muted">${fmt(m[2])}</div></div>`).join("")}</div>
   <button class="btn pri" id="prac">${ic("edit")} تدرّب: ${r.fill.length + r.fix.length + r.bas.length} تمريناً</button></div>` + nav("practice");
  $("#prac").onclick = () => startPlayer({ kind: "rule", steps: [...r.fill.map(f => ({ t: "gfill", r, f })), ...r.fix.map(f => ({ t: "gfix", r, f })), ...r.bas.map(f => ({ t: "bas", r, f })), { t: "done", rid: r.id }] });
}

/* ---------------- words list ---------------- */
let wq = "";
function renderWords() {
  const list = D.words.filter(w => !wq || w.word.toLowerCase().includes(wq) || w.ar.includes(wq)).slice(0, 80);
  app.innerHTML = topbar("الكلمات") + `<div class="screen"><a href="#review" class="back">${ic("back")} المراجعة</a><input class="search" id="ws" placeholder="ابحث بالإنجليزية أو العربية" value="${esc(wq)}">
   <div class="small muted" style="margin-bottom:8px">تعلمت ${learned()} من 730. الكلمات تُفتح في الدروس.</div>
   <div class="card list">${list.map(w => `<div class="it"><span class="badge" style="background:${S.words[w.n] ? "var(--ok-l)" : "var(--bg)"};color:${S.words[w.n] ? "var(--ok)" : "var(--muted)"}">${w.n}</span><div class="t"><b class="en">${esc(w.word)}</b> <span class="small muted">${esc(w.ar)}</span></div>${spk(w.word, 1)}</div>`).join("")}</div></div>` + nav("review");
  const ws = $("#ws"); ws.oninput = () => { wq = ws.value.trim().toLowerCase(); const p = ws.selectionStart; renderWords(); const n = $("#ws"); n.focus(); n.setSelectionRange(p, p); };
}

/* ---------------- profile ---------------- */
function renderProfile() {
  const doneN = Object.values(S.days).filter(x => x.done).length;
  const st = { local: "على هذا الجهاز فقط", syncing: "جاري المزامنة…", synced: "متزامن مع حسابك", error: "تعذرت المزامنة، سنحاول لاحقاً" }[user ? syncState : "local"];
  app.innerHTML = topbar("حسابي") + `<div class="screen">
   <div class="card"><div class="row"><div class="brand" style="margin:0"><div class="logo" style="width:56px;height:56px;font-size:22px;border-radius:18px;box-shadow:none">${user ? esc(user.email[0].toUpperCase()) : "؟"}</div></div>
    <div style="flex:1"><b class="en">${user ? esc(user.email) : "دون حساب"}</b><div class="small muted">${st}</div></div></div>
    ${user ? `<button class="btn sec" id="out" style="margin-top:12px">${ic("out")} تسجيل الخروج</button>` : sb ? `<button class="btn" id="login" style="margin-top:12px">سجّل الدخول لحفظ تقدمك</button>` : ""}</div>
   <div class="stat3"><div><b>${doneN}</b><span class="tiny">يوماً</span></div><div><b>${learned()}</b><span class="tiny">كلمة</span></div><div><b>${S.xp}</b><span class="tiny">نقطة</span></div></div>
   <button class="tile wide" id="tourP" style="--c:#5B5BF6;width:100%;margin-bottom:4px"><span class="ib">${ic("play")}</span><div class="t"><div style="font-weight:600">تعلم كيف تتعلم</div><span>جولة بالصوت العربي تشرح الموقع</span></div>${ic("chev")}</button>
   <button class="tile wide" data-go="scores" style="--c:#2E90FA;width:100%;margin-bottom:4px"><span class="ib">${ic("trophy")}</span><div class="t"><div style="font-weight:600">نتائجي وخطة العلاج</div><span>الدرجات، وأوراق التحليل، والخطة</span></div>${ic("chev")}</button>
   <button class="tile wide bookT" style="--c:#0E9384;width:100%;margin-bottom:4px"><span class="ib">${ic("book")}</span><div class="t"><div style="font-weight:600">الكتاب كاملاً (PDF)</div><span>اقرأه أو حمّله على جهازك</span></div></button>
   <button class="tile wide" data-go="plan" style="--c:#0FA996;width:100%;margin-bottom:4px"><span class="ib">${ic("timer")}</span><div class="t"><div style="font-weight:600">خطة الدراسة (PDF)</div><span>112 يوماً بالدقيقة</span></div>${ic("chev")}</button>
   ${installTile("width:100%;margin-bottom:4px")}
   ${toolsCard()}
   <div class="sec-h">الإعدادات</div>
   <div class="card">
    <div class="field"><label>تاريخ بداية الخطة</label><input type="date" id="sd" value="${S.start}"></div>
    <div class="field"><label>مسارك (بعد الأسبوع التشخيصي)</label><div class="segc" id="pth"><button data-p="A2" class="${S.path === "A2" ? "on" : ""}">A2</button><button data-p="B1" class="${S.path === "B1" ? "on" : ""}">B1</button></div></div>
    <div class="field"><label>سرعة النطق</label><div class="segc" id="rate">${[[0.75, "بطيء"], [1, "عادي"], [1.25, "سريع"]].map(([r, t]) => `<button data-r="${r}" class="${(S.rate || 1) === r ? "on" : ""}">${t}</button>`).join("")}</div></div>
    ${TTS ? `<div class="field"><label>الصوت</label><div class="segc" id="voice">${[["airy", "1"], ["buttery", "2"], ["glassy", "3"], ["rounded", "4"]].map(([v, t]) => `<button data-v="${v}" class="${(S.voice || "airy") === v ? "on" : ""}">صوت ${t}</button>`).join("")}</div></div>` : `<p class="tiny">الصوت: Ava (أمريكي) للإنجليزية، وحامد للعربية.</p>`}
    <button class="btn sec" id="reset" style="margin-top:6px">إعادة تقدمي من الصفر</button>
   </div>
   <p class="tiny" style="text-align:center">TOEFL علامة تجارية مسجلة لـ ETS، وهذا الموقع مستقل ولا ترعاه ETS.<br>المحتوى من كتاب «التوفل في أربعة أشهر» للمعالي عيسى قويدر.</p></div>` + nav("profile");
  $("#tourP").onclick = () => openTour(0);
  bindTools();
  $("#sd").onchange = e => { S.start = e.target.value; save(); toast("تم حفظ تاريخ البداية"); };
  $("#rate").onclick = e => { const b = e.target.closest("[data-r]"); if (!b) return; setRate(+b.dataset.r); speak("This is how I will read the sentences."); renderProfile(); };
  if ($("#voice")) $("#voice").onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; S.voice = b.dataset.v; save(); speak("Employees are eligible for a bonus after one year."); renderProfile(); };
  $("#pth").onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; S.path = b.dataset.p; save(); renderProfile(); };
  $("#reset").onclick = () => { const b = $("#reset"); if (b.dataset.c) { const keep = S.start; S = blank(); S.start = keep; save(); toast("بدأت من الصفر"); go("home"); } else { b.dataset.c = 1; b.textContent = "اضغط مرة ثانية للتأكيد"; b.classList.add("bad"); } };
  const o = $("#out"); if (o) o.onclick = async () => { await sb.auth.signOut(); user = null; localOK = false; localStorage.removeItem("toefl45_local"); render(); };
  const l = $("#login"); if (l) l.onclick = () => { if (!sb) return toast("أضف بيانات Supabase في config.js أولاً"); localOK = false; localStorage.removeItem("toefl45_local"); authMode = "login"; renderAuth(); };
}

/* ---------------- book download ---------------- */
const BOOK_PAGES = {"p0-12":35,"p1-11":51,"app-c":474,"test-d2":52,"p2-1":58,"p2-3":66,"p2-2":62,"p2-4":72,"p2-5":76,"p2-6":80,"p2-7":84,"gtest":166,"p2-14":130,"p2-15":146,"ai-prompts":169,"p2-13":120,"app-e":587,"p3-2":171,"p3-3":172,"p1-8":48,"p1-9":49,"g1":478,"key-g1":554,"p2-11":108,"g2":481,"key-g2":555,"s1":589,"p2-12":112,"g3":484,"key-g3":556,"p2-8":89,"app-d":477,"g4":486,"key-g4":557,"s2":590,"g5":488,"key-g5":558,"p2-9":94,"nm-13":182,"t14":185,"g6":490,"key-g6":559,"nq-15":189,"s3":591,"g7":492,"key-g7":560,"g8":494,"key-g8":561,"nm-18":193,"s4":592,"nq-19":196,"g9":496,"key-g9":562,"t21":199,"g10":499,"key-g10":563,"nq-22":203,"s5":593,"nm-23":205,"g11":501,"key-g11":564,"nq-24":208,"g12":503,"key-g12":565,"p2-10":101,"g13":505,"grev":507,"key-g13":566,"test-d27":52,"p4-4":213,"g14":508,"key-g14":568,"bas-29":545,"bask-29":551,"s6":594,"g15":510,"key-g15":569,"g16":512,"key-g16":570,"nd-32":221,"g17":514,"key-g17":571,"nq-33":223,"g18":516,"key-g18":572,"nm-34":225,"t35":227,"g19":518,"key-g19":573,"nq-36":231,"s7":595,"bas-37":546,"bask-37":551,"g20":520,"key-g20":574,"nm-38":234,"g21":522,"key-g21":575,"g22":524,"key-g22":576,"nd-40":237,"g23":526,"key-g23":577,"nq-41":239,"t42":241,"g24":528,"key-g24":578,"bas-43":547,"bask-43":552,"s8":596,"g25":530,"key-g25":579,"nd-45":247,"g26":532,"key-g26":580,"nq-46":249,"g27":534,"key-g27":581,"nm-47":251,"g28":536,"key-g28":582,"nq-48":253,"t49":255,"g29":538,"key-g29":583,"nm-50":259,"s9":597,"g30":540,"key-g30":584,"nd-52":262,"g31":542,"key-g31":585,"nq-53":264,"grev2":544,"bas-54":548,"bask-54":552,"test-d55":53,"p5-5":268,"sc1":274,"sc2":277,"bas-59":549,"bask-59":553,"sc3":279,"nq-60":280,"nm-61":282,"sim-62":286,"sim-guide":283,"sc4":291,"sc5":293,"sc6":295,"sc7":297,"nd-67":298,"nq-68":300,"sim-69":302,"sc8":307,"bas-72":550,"bask-72":553,"sc9":310,"tf-email":598,"nm-73":311,"nm-74":314,"sc10":317,"tf-disc":600,"nd-75":318,"nd-76":321,"nq-76":323,"sim-77":325,"sc11":329,"sc12":332,"tf-iv":603,"nq-80":333,"nq-81":335,"bas-bank":545,"sim-82":337,"nm-82":339,"test-d83":53,"p6-5":342,"tp-85":349,"fr-err":394,"app-g":604,"sim-87":352,"sim-88":355,"va-w1":402,"fr-words":395,"test-d90":54,"fs-90":359,"tp-92":363,"va-w7":435,"sim-94":366,"sim-95":369,"test-d96":54,"fs-96":372,"fr-phr":397,"p7-5":392,"p7-6":398,"fr-cards":393,"reh":379,"test-d102":55,"p7-7":399,"app-l":613};
const BOOK_LABELS = {"p0-12":"16","p1-11":"32","app-c":"455","test-d2":"33","p2-1":"39","p2-3":"47","p2-2":"43","p2-4":"53","p2-5":"57","p2-6":"61","p2-7":"65","gtest":"147","p2-14":"111","p2-15":"127","ai-prompts":"150","p2-13":"101","app-e":"568","p3-2":"152","p3-3":"153","p1-8":"29","p1-9":"30","g1":"459","key-g1":"535","p2-11":"89","g2":"462","key-g2":"536","s1":"570","p2-12":"93","g3":"465","key-g3":"537","p2-8":"70","app-d":"458","g4":"467","key-g4":"538","s2":"571","g5":"469","key-g5":"539","p2-9":"75","nm-13":"163","t14":"166","g6":"471","key-g6":"540","nq-15":"170","s3":"572","g7":"473","key-g7":"541","g8":"475","key-g8":"542","nm-18":"174","s4":"573","nq-19":"177","g9":"477","key-g9":"543","t21":"180","g10":"480","key-g10":"544","nq-22":"184","s5":"574","nm-23":"186","g11":"482","key-g11":"545","nq-24":"189","g12":"484","key-g12":"546","p2-10":"82","g13":"486","grev":"488","key-g13":"547","test-d27":"33","p4-4":"194","g14":"489","key-g14":"549","bas-29":"526","bask-29":"532","s6":"575","g15":"491","key-g15":"550","g16":"493","key-g16":"551","nd-32":"202","g17":"495","key-g17":"552","nq-33":"204","g18":"497","key-g18":"553","nm-34":"206","t35":"208","g19":"499","key-g19":"554","nq-36":"212","s7":"576","bas-37":"527","bask-37":"532","g20":"501","key-g20":"555","nm-38":"215","g21":"503","key-g21":"556","g22":"505","key-g22":"557","nd-40":"218","g23":"507","key-g23":"558","nq-41":"220","t42":"222","g24":"509","key-g24":"559","bas-43":"528","bask-43":"533","s8":"577","g25":"511","key-g25":"560","nd-45":"228","g26":"513","key-g26":"561","nq-46":"230","g27":"515","key-g27":"562","nm-47":"232","g28":"517","key-g28":"563","nq-48":"234","t49":"236","g29":"519","key-g29":"564","nm-50":"240","s9":"578","g30":"521","key-g30":"565","nd-52":"243","g31":"523","key-g31":"566","nq-53":"245","grev2":"525","bas-54":"529","bask-54":"533","test-d55":"34","p5-5":"249","sc1":"255","sc2":"258","bas-59":"530","bask-59":"534","sc3":"260","nq-60":"261","nm-61":"263","sim-62":"267","sim-guide":"264","sc4":"272","sc5":"274","sc6":"276","sc7":"278","nd-67":"279","nq-68":"281","sim-69":"283","sc8":"288","bas-72":"531","bask-72":"534","sc9":"291","tf-email":"579","nm-73":"292","nm-74":"295","sc10":"298","tf-disc":"581","nd-75":"299","nd-76":"302","nq-76":"304","sim-77":"306","sc11":"310","sc12":"313","tf-iv":"584","nq-80":"314","nq-81":"316","bas-bank":"526","sim-82":"318","nm-82":"320","test-d83":"34","p6-5":"323","tp-85":"330","fr-err":"375","app-g":"585","sim-87":"333","sim-88":"336","va-w1":"383","fr-words":"376","test-d90":"35","fs-90":"340","tp-92":"344","va-w7":"416","sim-94":"347","sim-95":"350","test-d96":"35","fs-96":"353","fr-phr":"378","p7-5":"373","p7-6":"379","fr-cards":"374","reh":"360","test-d102":"36","p7-7":"380","app-l":"594"};
const BOOK_URL = "book/toefl-4-months.pdf", BOOK_NAME = "التوفل في أربعة أشهر.pdf";
const PLAN_URL = "book/study-plan.pdf", PLAN_NAME = "خطة الدراسة - Zero2Tofel.pdf";
function pdfTip() {
  const ua = navigator.userAgent, ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/i.test(ua);
  return ios ? "على iPhone/iPad: اضغط «اقرأ الآن»، ثم زر المشاركة ⬆️ واختر «حفظ في الملفات» أو «Books»."
    : android ? "على Android: اضغط «حمّل على جهازك» وستجد الملف في مجلد التنزيلات (Downloads)."
    : "على الكمبيوتر: اضغط «حمّل على جهازك» وسيُحفظ في مجلد التنزيلات.";
}
function pdfButtons(url, name, id) {
  const canShare = !!(navigator.share && navigator.canShare);
  return `<div style="display:grid;gap:10px">
    <a class="btn" href="${url}" target="_blank" rel="noopener">${ic("book")} اقرأ الآن</a>
    <a class="btn sec" href="${url}" download="${name}">${ic("dl")} حمّل على جهازك</a>
    ${canShare ? `<button class="btn sec" id="${id}">${ic("share")} أرسله أو احفظه (مشاركة)</button>` : ""}
   </div>`;
}
function bindShare(root, id, url, name, title) {
  const b = root.querySelector("#" + id);
  if (b) b.onclick = async () => {
    b.disabled = true; b.innerHTML = `${ic("share")} جاري التجهيز…`;
    try {
      const blob = await (await fetch(url)).blob(), f = new File([blob], name, { type: "application/pdf" });
      if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title });
      else window.open(url, "_blank");
    } catch (e) { if (e && e.name !== "AbortError") toast("تعذرت المشاركة، استخدم «حمّل على جهازك»"); }
    b.disabled = false; b.innerHTML = `${ic("share")} أرسله أو احفظه (مشاركة)`;
  };
}
function openBook() {
  const sh = document.createElement("div"); sh.className = "chsheet";
  sh.innerHTML = `<div class="chdim"></div><div class="chpanel"><div class="grab"></div>
   <div class="row" style="justify-content:space-between"><b style="font-size:18px">كتاب «التوفل في أربعة أشهر»</b><button class="x" id="bkx" aria-label="إغلاق">${ic("x")}</button></div>
   <p class="small muted" style="margin:6px 0 14px">الكتاب كاملاً: 618 صفحة، حوالي 13 ميغابايت. يعمل على الجوال والكمبيوتر.</p>
   ${pdfButtons(BOOK_URL, BOOK_NAME, "bksh")}
   <div class="note" style="margin-top:14px">${pdfTip()}</div></div>`;
  document.body.appendChild(sh);
  const shut = () => sh.remove();
  sh.querySelector(".chdim").onclick = shut; sh.querySelector("#bkx").onclick = shut;
  bindShare(sh, "bksh", BOOK_URL, BOOK_NAME, "التوفل في أربعة أشهر");
}
/* ---------------- study plan (PDF only, so the site does not repeat it) ---------------- */
function renderPlan() {
  const items = [["timer", "ساعتان كل يوم بالدقيقة", "لكل يوم من الأيام الـ112: ماذا تفعل بين كل وقت والذي بعده، ورقم الصفحة في الكتاب."],
    ["target", "توزيع الوقت على المهارات", "كم دقيقة تأخذ كل مهارة في كل يوم وأسبوع وشهر."],
    ["check", "نقاط التحقق وشروط الانتقال", "ماذا تقيس، ومتى تنتقل، وماذا تفعل إن لم يتحقق الشرط."],
    ["trophy", "اختبارات القياس كل 4 أسابيع", "جدول تسجّل فيه درجاتك وتقارنها بهدف 4.5."],
    ["play", "الأسبوعان الأخيران ويوم الاختبار", "من البروفة إلى يوم الاختبار وما بعده."]];
  app.innerHTML = topbar("خطة الدراسة") + `<div class="screen">
   <div class="hero" style="--lvc:#0FA996"><div class="lbl"><span class="pill">ملف PDF</span><span>59 صفحة</span></div>
    <div class="big" style="font-size:30px">112 يوماً<small>ساعتان كل يوم</small></div>
    <p style="margin:6px 0 0;opacity:.95">الخطة كاملة في ملف واحد ترجع إليه متى شئت، وتنفّذ مهام كل يوم هنا في الموقع.</p></div>
   <div class="card list" style="margin-top:12px">${items.map(([i, t, d]) => `<div class="it"><span class="ib2" style="--c:#0FA996">${ic(i)}</span><span class="t"><b>${t}</b><br><span class="tiny">${d}</span></span></div>`).join("")}</div>
   <div class="card" style="margin-top:12px">${pdfButtons(PLAN_URL, PLAN_NAME, "plsh")}
    <div class="note" style="margin-top:14px">${pdfTip()}</div></div>
  </div>` + nav("home");
  bindShare(app, "plsh", PLAN_URL, PLAN_NAME, "خطة الدراسة - Zero2Tofel");
}
document.addEventListener("click", e => { if (e.target.closest(".bookT")) openBook(); });

/* ---------------- practice (phase 2) ---------------- */
const TASKS = [
  { k: "cw", sec: "R", en: "Complete the Words", ar: "إكمال الكلمات", act: "cw" },
  { k: "dl", sec: "R", en: "Read in Daily Life", ar: "نصوص الحياة اليومية", act: "read", links: [["Test Ninjas", "https://test-ninjas.com/toefl-practice-questions"], ["TOEFLMock", "https://www.toeflmocktests.com/practice-tests/reading/"]] },
  { k: "ap", sec: "R", en: "Read an Academic Passage", ar: "النص الأكاديمي", act: "read", links: [["Test Ninjas", "https://test-ninjas.com/toefl-practice-questions"], ["TOEFLMock", "https://www.toeflmocktests.com/practice-tests/reading/"]] },
  { k: "cr", sec: "L", en: "Listen and Choose a Response", ar: "الرد المناسب", act: "dict" },
  { k: "cv", sec: "L", en: "Listen to a Conversation", ar: "المحادثات", act: "dict" },
  { k: "an", sec: "L", en: "Listen to an Announcement", ar: "الإعلانات", act: "dict" },
  { k: "tk", sec: "L", en: "Listen to an Academic Talk", ar: "المحاضرة", act: "dict" },
  { k: "bas", sec: "W", en: "Build a Sentence", ar: "ترتيب الجمل", act: "bas" },
  { k: "em", sec: "W", en: "Write an Email", ar: "كتابة الإيميل", act: "email" },
  { k: "ad", sec: "W", en: "Writing for an Academic Discussion", ar: "النقاش الأكاديمي", act: "disc" },
  { k: "lr", sec: "S", en: "Listen and Repeat", ar: "الترديد", act: "lr" },
  { k: "iv", sec: "S", en: "Take an Interview", ar: "المقابلة", act: "iv" },
];
const SECS = { R: ["القراءة", "#2E90FA", "book"], L: ["الاستماع", "#12B76A", "vol"], W: ["الكتابة", "#9B5DE5", "edit"], S: ["المحادثة", "#F0567A", "mic"] };
const LADDERS = [["L", "lsb", "listen"], ["R", "rdb", "read"], ["S", "spb", "speak"], ["W", "wrb", "write"]];
function ladderGridHTML() {
  return `<div class="lgrid">${LADDERS.map(([k, key, route]) => {
    const [name, c, icn] = SECS[k], b = S[key] || {}, lv = ["easy", "mid", "hard"], cur = lv.find(l => (b[l] || 0) < PASS);
    const line = !Object.keys(b).length ? "ابدأ من السهل" : !cur ? "أنهيت كل الدرجات ✓" : `الآن: ${LVA[cur]}${b[cur] ? ` · ${b[cur]}%` : ""}`;
    return `<a class="lgc" href="#${route}" style="--c:${c}"><div class="row" style="gap:8px"><span class="ib2" style="--c:${c}">${ic(icn)}</span><b>${name}</b></div>
      <div class="lsegs">${lv.map(l => `<i class="${(b[l] || 0) >= PASS ? "on" : (b[l] ? "half" : "")}" title="${LVA[l]}"></i>`).join("")}</div>
      <span class="tiny">${line}</span></a>`; }).join("")}</div>`;
}
const LISTEN_LINKS = [["TOEFLMock", "https://www.toeflmocktests.com/practice-tests/listening/"], ["Test Ninjas", "https://test-ninjas.com/toefl-practice-questions"]];
const cardFor = t => (D.prac.cards || []).find(c => norm(c.en).startsWith(norm(t.en).slice(0, 18)) || norm(t.en).startsWith(norm(c.en).slice(0, 18)));
const pracDone = k => (S.prac && S.prac[k] && S.prac[k].n) || 0;
function pracMark(k, score) { S.prac = S.prac || {}; const p = S.prac[k] || (S.prac[k] = { n: 0 }); p.n++; p.last = today(); if (score != null) p.best = Math.max(p.best || 0, score); save(); }

function renderPractice() {
  const groups = Object.entries(SECS).map(([s, [name, c, icn]]) => `<div class="sec-h">${name}</div><div class="card list">${TASKS.filter(t => t.sec === s).map(t => `<a class="it" href="#task/${t.k}"><span class="ib2" style="--c:${c}">${ic(icn)}</span><span class="t"><b style="font-weight:600">${t.ar}</b><br><span class="tiny en">${t.en}</span>${pracDone(t.k) ? `<span class="tiny"> · تدربت ${pracDone(t.k)} مرة</span>` : ""}</span>${ic("chev")}</a>`).join("")}</div>`).join("");
  app.innerHTML = topbar("التدريب") + `<div class="screen">
   <div class="sec-h" style="margin-top:4px">المهارات الأربع من السهل إلى الصعب</div>
   <p class="small muted" style="margin:-4px 2px 10px">كل مهارة ثلاث درجات. ${PASS}% في درجة تفتح التي بعدها.</p>
   ${ladderGridHTML()}
   <div class="hero" style="--lvc:#0B1220;margin-top:18px"><div class="lbl"><span class="pill">12 مهمة</span><span>مثل الاختبار الحقيقي</span></div>
    <h2 style="margin-top:14px;font-size:20px">أو تدرّب على كل مهمة وحدها</h2>
    <div class="lbl" style="margin-top:6px">قبل أول تمرين في كل مهمة تقرأ بطاقتها: كيف تحلها، وكم دقيقة لكل خطوة.</div></div>
   ${groups}
   <a class="tile wide" href="#grammar" style="--c:#5B5BF6;color:inherit;margin-top:12px"><span class="ib">${ic("text")}</span><div class="t"><div style="font-weight:600">القواعد</div><span>31 قاعدة بتمارينها</span></div>${ic("chev")}</a></div>` + nav("practice");
}

function renderTask(k) {
  const t = TASKS.find(x => x.k === k); if (!t) return renderPractice();
  const [name, c] = SECS[t.sec], card = cardFor(t);
  const ext = t.act === "ext" || t.act === "read" ? t.links : (t.sec === "L" ? LISTEN_LINKS : null);
  const what = {
    cw: ["فقرة فيها كلمات ناقص نصفها. تكتب الحروف الناقصة.", "`wo__` ← تكتب `rk` فتصبح `work`."],
    dict: ["تسمع جملة وتكتبها. الموقع يريك الكلمات التي لم تسمعها.", "تسمع `The class starts at nine` وتكتب `start` بدل `starts`، فيظلل لك الخطأ."],
    bas: ["كلمات مخلوطة ترتبها لتصبح جملة صحيحة.", "`sent / I / it` ← `I sent it`."],
    email: ["تكتب إيميلاً في 7 دقائق، ثم ترى النموذج، ويقيّمك المساعد.", "«اكتب لأمين المكتبة تسأل عن مواعيد العطلة»."],
    disc: ["تقرأ سؤال الأستاذ ورأيي طالبين، وتكتب رأيك في 10 دقائق.", "«هل يجب منع الهواتف في الصفوف؟»: رأيك، وسبب، ومثال."],
    lr: ["تسمع جملة، وتعيدها بصوتك، والموقع يقارن ما قلته بالجملة.", "تسمع `The library opens at eight` وتعيدها كما هي."],
    iv: ["تقرأ سؤالاً وتجيب بصوتك 45 ثانية، ثم تسمع نفسك، ويقيّمك المساعد.", "«هل تفضل العمل وحدك أم مع فريق؟»."],
    read: t.k === "dl" ? ["نص قصير من الحياة الجامعية (إعلان، إيميل)، ثم أسئلة عن الهدف والتفاصيل، مع شرح كل إجابة.", "إعلان عن تغيّر مواعيد المكتبة، ثم: «لماذا كُتب الإعلان؟»."] : ["نص أكاديمي، ثم أسئلة الفكرة الرئيسية والتفاصيل ومعنى الكلمة والاستنتاج، مع شرح كل إجابة.", "نص عن رقصة النحل، ثم: «ماذا تعني كلمة precise؟»."],
    ext: ["هذه المهمة تحتاج نصوصاً طويلة. تتدرب عليها من مصادر مجانية، بعد قراءة البطاقة.", "مجموعة من 5 أسئلة على Test Ninjas، ثم تسجل نسبتك."],
  }[t.act];
  app.innerHTML = topbar("التدريب") + `<div class="screen"><a href="#practice" class="back">${ic("back")} كل المهام</a>
   <div class="hero" style="--lvc:${c}"><div class="lbl"><span class="pill">${name}</span></div><div class="big" style="font-size:30px;letter-spacing:-.5px" dir="ltr">${t.en}</div><h2>${t.ar}</h2></div>
   <div class="card" style="margin-top:12px"><div class="kicker">ماذا تفعل</div><p style="margin:4px 0 10px">${fmt(what[0])}</p><div class="kicker">مثال</div><p style="margin:4px 0 0">${fmt(what[1])}</p></div>
   ${card ? `<button class="btn sec" id="card" style="margin-bottom:10px">${ic("target")} بطاقة الاستراتيجية</button>` : ""}
   <button class="linkbtn" id="mini" style="display:flex;align-items:center;gap:6px;margin:0 auto 10px">${ic("play")} شاهد شرحاً سريعاً (30 ثانية)</button>
   ${t.act !== "ext" ? `<div class="lvsel"><span class="tiny">المستوى</span>${["intro", "mid", "adv"].map(v => `<button class="${lvFor(t.act) === v ? "on" : ""}" data-plv="${v}">${LVN[v]}</button>`).join("")}</div><button class="btn pri" id="go">${ic("play")} ابدأ التمرين</button>` : ""}
   ${ext ? `<div class="sec-h">${t.act === "ext" ? "تدرّب هنا" : "تدريب إضافي بأسئلة الاختبار"}</div><div class="links">${ext.map(([a, u]) => `<a class="lk" href="${u}" target="_blank" rel="noopener">${ic("ext")} ${a}</a>`).join("")}</div>` : ""}
   ${pracDone(k) ? `<p class="tiny" style="text-align:center;margin-top:16px">تدربت ${pracDone(k)} مرة${S.prac[k].best != null ? ` · أفضل نتيجة ${S.prac[k].best}%` : ""}</p>` : ""}</div>` + nav("practice");
  const seen = () => (S.cardsSeen = S.cardsSeen || {})[t.k];
  const start = () => ACT[t.act](t);
  $("#mini").onclick = () => miniTour(t.act, t.ar, true);
  setTimeout(() => { if (location.hash === "#task/" + k && !$(".player")) miniTour(t.act, t.ar); }, 350);
  if ($("#card")) $("#card").onclick = () => openCard(card, t, null);
  app.querySelectorAll("[data-plv]").forEach(b => b.onclick = () => { (S.lvPick = S.lvPick || {})[t.act] = b.dataset.plv; save(); app.querySelectorAll("[data-plv]").forEach(x => x.classList.toggle("on", x === b)); });
  if ($("#go")) $("#go").onclick = () => (card && !seen()) ? openCard(card, t, start) : start();
}
function openCard(c, t, then) {
  const steps = [{ t: "card1", c }, { t: "card2", c }, { t: "card3", c }, { t: "cardEnd", c, then, tk: t }];
  startPlayer({ kind: "card", steps });
}
Object.assign(STEP, {
  card1(s, pb, pf) { pb.innerHTML = `<div class="kicker">بطاقة الاستراتيجية</div><div class="q en" style="text-align:right">${esc(s.c.en)}</div><div class="card"><div class="kicker">شكل المهمة</div><p style="margin:4px 0">${fmt(s.c.facts)}</p></div><div class="card"><div class="kicker">${ic("timer")} الوقت</div><p style="margin:4px 0">${fmt(s.c.time)}</p></div>`; footContinue(pf); },
  card2(s, pb, pf) { pb.innerHTML = `<div class="kicker">${esc(s.c.en)}</div><div class="sec-h">الخطوات</div><div class="task-steps">${s.c.steps.map((x, i) => `<div class="step"><span class="cbx on" style="background:var(--pri)"><b style="font-size:12px">${i + 1}</b></span><span>${fmt(x)}</span></div>`).join("")}</div>`; footContinue(pf); },
  card3(s, pb, pf) { pb.innerHTML = `<div class="kicker">${esc(s.c.en)}</div><div class="sec-h">الفخاخ</div>${s.c.traps.map(x => `<div class="mist"><div class="row" style="align-items:flex-start"><span style="color:var(--bad)">${ic("x")}</span><span>${fmt(x)}</span></div></div>`).join("")}<div class="note"><b>تذكّر:</b> ${fmt(s.c.tip)}</div>`; footContinue(pf); },
  cardEnd(s, pb, pf) {
    (S.cardsSeen = S.cardsSeen || {})[s.tk.k] = 1; save();
    pb.innerHTML = `<div class="done-big"><div class="burst" style="background:var(--pri)">${ic("target")}</div><div class="q">جاهز للتمرين</div></div>`;
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="nx">${s.then ? "ابدأ التمرين" : "تم"}</button>`;
    $("#nx").onclick = () => { const f = s.then; P.i = P.steps.length; closePlayer(); if (f) f(); };
  },
});

/* --- generators --- */
const CW_PASSAGES = [{"t": "النوم والذاكرة", "x": "Sleep plays an important role in learning. When students sleep, the brain organizes the information they studied during the day. Researchers have found that people who sleep well remember new words more easily than people who stay awake all night. This is why many teachers advise students to review their notes in the evening and then get enough rest before an exam. A short nap in the afternoon can also help the brain store new facts."}, {"t": "نحل العسل", "x": "Honeybees live in large and highly organized colonies. Each colony has one queen, thousands of female workers, and a smaller number of males. The workers collect nectar from flowers and turn it into honey, which the colony stores as food for the winter. When a worker finds a good source of food, she returns to the hive and performs a special dance. The dance tells the other bees the direction and distance of the flowers."}, {"t": "المشاريع الصغيرة", "x": "Many small businesses fail during their first few years. One common reason is that the owners do not plan their spending carefully. They often spend too much money on equipment before they have enough customers. Another reason is a poor location, because a shop that few people pass will struggle to attract buyers. Successful owners usually study the market, start with a modest budget, and grow slowly as their income increases."}, {"t": "مكتبة الجامعة", "x": "The university library offers much more than books. Students can reserve quiet study rooms online for up to three hours a day. The library also provides free workshops on research skills, such as finding reliable sources and citing them correctly. Laptops are available to borrow at the front desk for students who need them. During exam weeks, the library stays open until midnight to give students more time to prepare."}, {"t": "الصحاري", "x": "Deserts cover about one third of the land on Earth. Although they receive very little rain, they are home to many plants and animals. Desert plants have developed special ways to survive with limited water. Some store water in their thick stems, while others have long roots that reach water deep under the ground. Many desert animals avoid the heat by staying underground during the day and searching for food at night."}, {"t": "التسويق عبر وسائل التواصل", "x": "Social media has changed the way companies reach their customers. In the past, businesses depended mainly on newspapers, radio, and television to advertise their products. Today, even a small company can share videos and photos with thousands of people at a very low cost. Customers can also respond directly, which helps companies understand what people like and dislike. However, a single negative comment can spread quickly, so firms must reply politely and fast."}, {"t": "المطبعة", "x": "The invention of the printing press changed how knowledge spread in Europe. Before the fifteenth century, books were copied by hand, which took months and made them very expensive. The printing press allowed workers to produce hundreds of copies in a short time. As books became cheaper, more people learned to read, and new ideas traveled faster between cities. Historians often describe this invention as one of the most important events in human history."}, {"t": "العمل عن بُعد", "x": "Remote work has become common in many industries. Employees who work from home save time because they do not have to travel to an office every day. Many of them also say that they can focus better without the noise of a busy workplace. On the other hand, some workers feel lonely and miss talking with their colleagues in person. For this reason, many companies now use a mixed model, with some days at home and some in the office."}, {"t": "الغابات المطيرة", "x": "Tropical rainforests are found near the equator, where the weather is warm and wet all year. These forests contain more than half of all the plant and animal species on the planet. The tall trees form a thick roof of leaves, called the canopy, that blocks most of the sunlight. As a result, the forest floor is dark, and only plants that need little light can grow there. Sadly, large areas of rainforest are cut down every year for farming."}, {"t": "التسجيل في المقررات", "x": "New students must register for their courses before the semester begins. The registration system opens two weeks before the first day of classes. Students should meet their academic advisor first to choose the right courses for their program. Popular classes fill up quickly, so it is a good idea to register as early as possible. If a course is full, students can join a waiting list and receive an email when a seat becomes available."}, {"t": "العرض والطلب", "x": "In economics, prices are mostly decided by supply and demand. When many people want a product but only a few units are available, the price usually rises. When there is more of a product than people want to buy, sellers often lower the price to attract customers. For example, fresh fruit is cheaper in summer because farmers harvest large amounts at that time. Understanding this simple rule helps businesses plan their production."}, {"t": "نفايات البلاستيك", "x": "Plastic waste is a serious problem for the environment. Most plastic does not break down naturally, so it can remain in the ground or the ocean for hundreds of years. Sea animals sometimes eat small pieces of plastic because they mistake them for food. Recycling can reduce this problem, but only a small part of the plastic we use is actually recycled. Many cities now encourage people to carry reusable bags and bottles instead."}];
function cwItem(lv = "mid") {
  const seen = (S.cwSeen || []);
  let pool = CW_PASSAGES.map((_, i) => i).filter(i => !seen.includes(i)); if (!pool.length) { S.cwSeen = []; pool = CW_PASSAGES.map((_, i) => i); }
  const k = pool[Math.floor(Math.random() * pool.length)]; S.cwSeen = [...(S.cwSeen || []), k].slice(-8); save();
  const P0 = CW_PASSAGES[k], cut = P0.x.indexOf(". ") + 1;
  const first = P0.x.slice(0, cut), rest = P0.x.slice(cut).trim().split(/\s+/);
  let cnt = 0, alt = 0;
  const toks = rest.map(tok => {
    const m = tok.match(/^([A-Za-z]+)(.*)$/);
    const cap = lv === "intro" ? 6 : lv === "mid" ? 8 : 10;
    if (m && m[1].length >= (lv === "intro" ? 3 : 2) && cnt < cap) { alt++; if (alt % 2 === 0) { const L = m[1].length, keep = lv === "intro" ? L - 1 : Math.floor(L / 2); cnt++; return { pre: m[1].slice(0, keep), ans: m[1].slice(keep), post: m[2] }; } }
    return { txt: tok };
  });
  return { first, toks, w: { word: P0.t } };
}
function sentencePool() { const ns = learned() >= 5 ? Object.keys(S.words).map(Number) : D.words.slice(0, 200).map(w => w.n); return ns.flatMap(n => [W(n).e1, W(n).e2, W(n).e3]); }
function wordDiff(target, given) {
  const a = target.split(/\s+/), b = norm(given).split(" ");
  const A = a.map(x => norm(x)); const dp = Array.from({ length: A.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = A[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ok = Array(a.length).fill(false); let i = 0, j = 0;
  while (i < A.length && j < b.length) { if (A[i] === b[j]) { ok[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return { html: a.map((x, k) => ok[k] ? esc(x) : `<span style="background:var(--bad-soft);color:var(--bad);border-radius:5px;padding:0 3px">${esc(x)}</span>`).join(" "), score: Math.round(100 * ok.filter(Boolean).length / a.length), missed: a.filter((x, k) => !ok[k]) };
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listenOnce(onText, onEnd) {
  if (!SR) return null;
  const r = new SR(); r.lang = "en-US"; r.interimResults = true; r.continuous = true; let finalT = "";
  r.onresult = e => { let interim = ""; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) finalT += e.results[i][0].transcript + " "; else interim += e.results[i][0].transcript; } onText((finalT + interim).trim()); };
  r.onend = () => onEnd && onEnd(finalT.trim()); r.onerror = () => {};
  try { r.start(); } catch (e) { return null; }
  return r;
}
function lev(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
function pronCheck(word, btn, out) {
  if (!SR) { out.innerHTML = `<div class="note">تقييم النطق يحتاج متصفح Chrome أو Edge أو Safari. انطق الكلمة بصوت عالٍ وقارنها بزر السماعة.</div>`; return; }
  stopVoice();
  const target = norm(word), r = new SR(); r.lang = "en-US"; r.interimResults = false; r.continuous = false; r.maxAlternatives = 5;
  let got = false; btn.disabled = true; btn.innerHTML = `${ic("mic")} أستمع…`;
  out.innerHTML = `<div class="small muted" style="margin-top:10px">انطق الكلمة الآن</div>`;
  const done = () => { btn.disabled = false; btn.innerHTML = `${ic("mic")} حاول مرة أخرى`; };
  r.onresult = e => {
    got = true; const alts = Array.from(e.results[0]).map(a => norm(a.transcript)).filter(Boolean);
    const hit = alts.some(a => a === target || a.split(" ").includes(target) || (target.includes(" ") && a.includes(target)));
    const best = alts.map(a => { const c = a.split(" ").reduce((m, x) => lev(x, target) < lev(m, target) ? x : m, a); return [c, 1 - lev(c, target) / Math.max(c.length, target.length)]; }).sort((x, y) => y[1] - x[1])[0] || ["", 0];
    S.pron = S.pron || {}; const k = target; S.pron[k] = S.pron[k] || [0, 0]; S.pron[k][1]++;
    if (hit) { S.pron[k][0]++; out.innerHTML = `<div class="note" style="margin-top:10px;background:var(--ok-soft);color:var(--ok)">✓ <b>ممتاز!</b> نطقك واضح وصحيح.</div>`; }
    else if (best[1] >= 0.75) out.innerHTML = `<div class="note" style="margin-top:10px">قريب جداً. سمعتُ: <b class="en">${esc(best[0])}</b>. اسمع النطق الصحيح وأعد المحاولة.</div><div style="margin-top:8px;text-align:center">${spk(word)}</div>`;
    else out.innerHTML = `<div class="note" style="margin-top:10px;background:var(--bad-soft);color:var(--bad)">✗ سمعتُ: <b class="en">${esc(alts[0] || "؟")}</b>. اسمع النطق الصحيح ثم حاول مرة أخرى.</div><div style="margin-top:8px;text-align:center">${spk(word)}</div>`;
    save(); done();
  };
  r.onerror = e => { done(); out.innerHTML = `<div class="note" style="margin-top:10px">${e.error === "not-allowed" || e.error === "service-not-allowed" ? "اسمح للموقع باستخدام الميكروفون من إعدادات المتصفح ثم حاول مرة أخرى." : "لم أسمع شيئاً واضحاً. اقترب من الميكروفون وحاول مرة أخرى."}</div>`; };
  r.onend = () => { if (!got && !btn.disabled) return; if (!got) { done(); if (!out.querySelector(".note")) out.innerHTML = `<div class="note" style="margin-top:10px">لم أسمع شيئاً واضحاً. اقترب من الميكروفون وحاول مرة أخرى.</div>`; } };
  try { r.start(); } catch (e) { done(); }
}
async function recorder() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return null;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream), chunks = [];
    mr.ondataavailable = e => chunks.push(e.data);
    return { start: () => mr.start(), stop: () => new Promise(res => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || "audio/webm" }))); }; mr.stop(); }) };
  } catch (e) { return null; }
}

/* --- activities --- */
const lvFor = a => (S.lvPick || {})[a] || ({ a2: "intro", b1: "mid", b2: "adv", b2p: "adv" })[levelOfDay(nextDay()).id];
const pracRun = (t, steps, extra = {}) => startPlayer(Object.assign({ kind: "prac", pk: t.k, steps: [...withRubric(steps), { t: "done", prac: t.k }] }, extra));
const ACT = {
  cw(t) { const lv = lvFor("cw"); pracRun(t, Array.from({ length: lv === "intro" ? 2 : 3 }, () => ({ t: "cw", lv }))); },
  dict(t) { pracRun(t, bandPick(SPOOL(), lvFor("dict"), 8).map(x => ({ t: "dict", s: x }))); },
  bas(t) { const lv = lvFor("bas"), it = shuffle(D.prac.bas).sort((a, b) => a.ans.length - b.ans.length); pracRun(t, bandPick(it, lv, lv === "intro" ? 5 : 10).map(x => ({ t: "bas2", x })), lv === "adv" ? { timer: 390 } : {}); },
  email(t) { const lv = lvFor("email"); pickPrompt(t, D.prac.emails, e => ({ t: "write", kind: "email", e, mins: lv === "intro" ? 12 : lv === "mid" ? 9 : 7, minW: lv === "intro" ? 50 : lv === "mid" ? 80 : 100 })); },
  disc(t) { const lv = lvFor("disc"); pickPrompt(t, D.prac.discussions, e => ({ t: "write", kind: "disc", e, mins: lv === "adv" ? 10 : 12, minW: lv === "intro" ? 50 : lv === "mid" ? 80 : 100 })); },
  lr(t) { pracRun(t, bandPick(SPOOL(), lvFor("lr"), 7).map(x => ({ t: "lr", s: x }))); },
  iv(t) { const lv = lvFor("iv"); pracRun(t, shuffle(D.prac.interview).slice(0, lv === "intro" ? 2 : 4).map(q => ({ t: "iv", q }))); },
  async read(t) { await loadRead(); const r = pickRead(lvFor("read"), t.k === "dl" ? "daily" : "academic"); pracRun(t, [{ t: "rtext", r }, ...r.q.map((q, k) => ({ t: "rq", r, q, k }))]); },
};
function pickPrompt(t, list, mk) {
  const done = (S.prac && S.prac[t.k] && S.prac[t.k].ids) || [];
  const pool = list.filter(x => !done.includes(x.id)), e = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
  startPlayer({ kind: "prac", pk: t.k, steps: [...withRubric([mk(e)]), { t: "done", prac: t.k }] });
}
function footTimer(sec) { return `<span class="chip" id="ptm">${ic("timer")} <b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}</b></span>`; }
function runTimer(sec, onEnd) {
  let left = sec; const h = setInterval(() => { left--; const el = $("#ptm b"); if (el) el.textContent = `${Math.floor(left / 60)}:${String(Math.max(0, left) % 60).padStart(2, "0")}`; if (left <= 0) { clearInterval(h); onEnd && onEnd(); } if (!$(".player")) clearInterval(h); }, 1000);
  return () => clearInterval(h);
}
Object.assign(STEP, {
  cw(s, pb, pf) {
    const it = cwItem(s.lv);
    pb.innerHTML = `<div class="kicker">أكمل الحروف الناقصة</div><div class="card en" style="text-align:left;line-height:2.3;font-size:17px">${esc(it.first)} ${it.toks.map((x, i) => x.txt != null ? esc(x.txt) : `${esc(x.pre)}<input class="cwi" data-i="${i}" maxlength="${x.ans.length + 2}" style="width:${x.ans.length * 0.75 + 0.6}em" autocapitalize="off" autocomplete="off" spellcheck="false">${esc(x.post)}`).join(" ")}</div>`;
    const ins = [...pb.querySelectorAll(".cwi")];
    footCheck(pf, () => {
      let right = 0;
      ins.forEach(inp => { const x = it.toks[+inp.dataset.i], ok = norm(inp.value) === norm(x.ans); if (ok) right++; inp.classList.add(ok ? "cw-ok" : "cw-bad"); if (!ok) inp.insertAdjacentHTML("afterend", `<sup style="color:var(--ok);font-weight:600">${esc(x.ans)}</sup>`); inp.disabled = true; });
      return { ok: right === ins.length, msg: `${right} من ${ins.length} صحيحة. موضوع الفقرة: ${esc(it.w.word)}` };
    }, false);
  },
  dict(s, pb, pf) {
    pb.innerHTML = `<div class="kicker">إملاء: اسمع واكتب</div><div style="text-align:center;margin:24px 0"><button class="spk" id="play" style="width:76px;height:76px;border-radius:24px">${ic("vol")}</button><div class="tiny" style="margin-top:8px">اضغط للاستماع. يمكنك الإعادة.</div></div>
      <textarea class="inp" id="di" rows="3" placeholder="اكتب ما سمعته" autocapitalize="sentences" autocomplete="off" spellcheck="false"></textarea><div id="dres"></div>`;
    $("#play").onclick = () => speak(s.s); setTimeout(() => speak(s.s), 300);
    footCheck(pf, () => { const v = $("#di").value; if (!v.trim()) { toast("اكتب ما سمعته أولاً، ثم اضغط «تحقق»"); $("#di").focus(); return null; } const d = wordDiff(s.s, v); $("#dres").innerHTML = `<div class="card en" style="margin-top:12px;text-align:left">${d.html}</div>`; return { ok: d.score === 100, msg: d.score === 100 ? "كتبت الجملة كاملة." : `${d.score}% من الكلمات. فاتتك: <span class="en">${esc(d.missed.join(", "))}</span>` }; }, false);
  },
  bas2(s, pb, pf) {
    STEP.bas({ f: [s.x.chunks, s.x.ans] }, pb, pf);
    if (s.x.ctx) pb.querySelector(".kicker").insertAdjacentHTML("afterend", `<div class="card en" style="text-align:left;margin:10px 0 4px;font-size:15px">${ic("user")} ${esc(s.x.ctx)}</div>`);
    if (P.timer && !P.tstarted) { P.tstarted = 1; runTimer(P.timer, () => toast("انتهى وقت ترتيب الجمل: 6 دقائق ونصف")); }
    pb.querySelector(".kicker").insertAdjacentHTML("beforebegin", `<div style="float:left">${footTimer(P.timer)}</div>`);
  },
  write(s, pb, pf) {
    const e = s.e, isE = s.kind === "email";
    const chips = isE ? ["Dear Professor ___,", "I am writing to ask about", "Could you please", "Would it be possible to", "Thank you for your help.", "Best regards,"] : ["I agree with ___ that", "In my opinion,", "For example,", "However,", "For these reasons,", "I understand ___'s point, but"];
    pb.innerHTML = `<div class="row" style="justify-content:space-between"><span class="kicker">${isE ? "اكتب إيميلاً" : "النقاش الأكاديمي"} · ${s.mins} دقائق</span>${footTimer(s.mins * 60)}</div>
     ${isE ? `<div class="card"><b>${esc(e.title)}</b><p class="en" style="text-align:left;margin:8px 0">${esc(e.scen)}</p><ul class="lst en" style="text-align:left">${e.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul></div>`
      : `<div class="card en" style="text-align:left"><b>${esc(e.prof)}:</b> ${esc(e.q)}<div class="ex"><b>${esc(e.s1)}:</b> ${esc(e.p1)}</div><div class="ex"><b>${esc(e.s2)}:</b> ${esc(e.p2)}</div></div>`}
     <textarea class="inp" id="wt" rows="9" style="font-size:16px;line-height:1.6" placeholder="Start writing here..." autocapitalize="sentences" spellcheck="false"></textarea>
     <div class="row" style="justify-content:space-between;margin:6px 2px"><span class="tiny" id="wc">0 كلمة</span><span class="tiny">الهدف: ${s.minW}+ كلمة</span></div>
     <div class="links">${chips.map(c => `<button class="lk chipw en">${esc(c)}</button>`).join("")}</div>`;
    const ta = $("#wt"), wc = $("#wc");
    if (s.tpl && !ta.value) ta.value = isE ? "Dear ___,\n\nI am writing to \n\nFirst, \n\nAlso, \n\nThank you for your help.\nBest regards,\n" : "In my opinion, \n\nFirst, \nFor example, \n\nI understand ___'s point, but \n\nFor these reasons, ";
    const count = () => { const n = (ta.value.trim().match(/\S+/g) || []).length; wc.textContent = n + " كلمة"; wc.style.color = n >= s.minW ? "var(--ok)" : ""; };
    ta.oninput = count;
    pb.querySelectorAll(".chipw").forEach(b => b.onclick = () => { const p = ta.selectionStart; ta.value = ta.value.slice(0, p) + (p && !/\s$/.test(ta.value.slice(0, p)) ? " " : "") + b.textContent + " " + ta.value.slice(p); ta.focus(); count(); });
    const stop = runTimer(s.mins * 60, () => toast("انتهى الوقت. أنهِ جملتك واضغط «انتهيت»"));
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="fin">انتهيت</button>`;
    $("#fin").onclick = async () => {
      if ((ta.value.trim().match(/\S+/g) || []).length < 10) return toast("اكتب 10 كلمات على الأقل");
      if (!canEval()) await probeLocalAI();
      stop(); const text = ta.value.trim();
      S.prac = S.prac || {}; const pr = S.prac[P.pk] || (S.prac[P.pk] = { n: 0 }); pr.ids = [...new Set([...(pr.ids || []), e.id])]; save();
      const task = isE ? `Write an Email (TOEFL 2026). Scenario: ${e.scen} Points to include: ${e.bullets.join(" | ")}` : `Academic Discussion (TOEFL 2026). Professor: ${e.q} ${e.s1}: ${e.p1} ${e.s2}: ${e.p2}`;
      pb.innerHTML = `<div class="kicker">إجابتك</div><div class="card en" style="text-align:left;white-space:pre-wrap">${esc(text)}</div>
        <div id="ai-box">${canEval() ? `<button class="btn pri" id="eval">${ic("spark")} قيّمني ${localAI ? "بـ Qwen" : "بالمساعد"}</button>` : aiNote()}</div>
        <div class="sec-h">نموذج الإجابة من الكتاب</div><div class="card en" style="text-align:left;white-space:pre-wrap">${esc(e.model)}</div><div class="note">${fmt(e.why)}</div>`;
      let wi = null;
      if (P.kind === "writelad") { const a = autoWrite(text, isE, e, s.minW); wi = wlItem(a.score); $("#ai-box").insertAdjacentHTML("beforebegin", `<div class="card"><b>تقدير آلي تقريبي: ${a.score}%</b><ul class="lst small" style="margin:6px 0 0">${a.notes.map(n => `<li>${n}</li>`).join("")}</ul>${canEval() ? `<p class="tiny" style="margin-top:6px">تقييم ${localAI ? "Qwen" : "المساعد"} أدق، ويحلّ محل هذا التقدير.</p>` : ""}</div>`); }
      if ($("#eval")) $("#eval").onclick = () => evaluate(task, text, isE ? "email" : "discussion", wi == null ? null : sc => wlItem(Math.round(sc * 20), wi));
      footContinue(pf);
    };
  },
  lr(s, pb, pf) {
    pb.innerHTML = `<div class="kicker">الترديد: اسمع ثم أعد الجملة</div><div style="text-align:center;margin:22px 0 10px"><button class="spk" id="play" style="width:76px;height:76px;border-radius:24px">${ic("vol")}</button></div>
     <div class="card en" id="lrt" style="text-align:left;min-height:56px;color:var(--soft)">${SR ? "اضغط «سجّل» وأعد الجملة بصوتك…" : "تحويل الكلام إلى نص غير متاح في هذا المتصفح. اسمع الجملة وأعدها بصوت عالٍ، ثم اضغط «أظهر الجملة»."}</div>`;
    $("#play").onclick = () => speak(s.s); setTimeout(() => speak(s.s), 300);
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="rec">${ic("mic")} ${SR ? "سجّل" : "أظهر الجملة"}</button>`;
    let rec = null, heard = "";
    $("#rec").onclick = () => {
      if (!SR) { $("#lrt").innerHTML = esc(s.s); return footContinue(pf); }
      if (rec) { rec.stop(); return; }
      $("#rec").innerHTML = ic("pause") + " إيقاف"; $("#rec").classList.add("bad");
      rec = listenOnce(tx => { heard = tx; $("#lrt").textContent = tx; }, fin => {
        const d = wordDiff(s.s, heard || fin || "");
        $("#lrt").innerHTML = d.html;
        feedback(pf, d.score >= 90, d.score >= 90 ? "أعدت الجملة كاملة." : `${d.score}% من الكلمات. الكلمات بالأحمر لم تُفهم من كلامك.`);
      });
      if (!rec) { toast("لم يعمل الميكروفون. اسمح للمتصفح باستخدامه."); $("#rec").innerHTML = ic("mic") + " سجّل"; $("#rec").classList.remove("bad"); }
    };
  },
  iv(s, pb, pf) {
    const q = s.q;
    pb.innerHTML = `<div class="kicker">المقابلة · 45 ثانية دون تحضير</div><div class="q en" style="text-align:left">${esc(q.q)}</div>
     <div style="text-align:center"><div id="ring" style="width:110px;height:110px;border-radius:50%;margin:8px auto;display:grid;place-items:center;font-size:28px;font-weight:600;box-shadow:inset 0 0 0 4px var(--hair-2)">0:45</div></div>
     <div class="card en" id="ivt" style="text-align:left;min-height:60px;color:var(--soft);font-size:15px">${SR ? "سيظهر كلامك هنا وأنت تتكلم…" : "اضغط «سجّل» وتكلم 45 ثانية."}</div><div id="ivx"></div>`;
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="rec">${ic("mic")} سجّل الإجابة</button>`;
    let rec = null, sr = null, heard = "", h = null, left = 45, running = false;
    const finish = async () => {
      if (!running) return; running = false; clearInterval(h);
      if (sr) try { sr.stop(); } catch (e) {}
      const url = rec ? await rec.stop() : null;
      const text = heard.trim(); if (!canEval()) await probeLocalAI();
      $("#ivx").innerHTML = `${url ? `<audio controls src="${url}" style="width:100%;margin:10px 0"></audio>` : ""}
        <div id="ai-box">${canEval() ? (text ? `<button class="btn pri" id="eval">${ic("spark")} قيّمني بالمساعد</button>` : `<p class="tiny">لم يُحوَّل كلامك إلى نص، فلا يمكن تقييمه آلياً هذه المرة.</p>`) : aiNote()}</div>
        <div class="sec-h">نموذج الإجابة من الكتاب</div><div class="card en" style="text-align:left">${esc(q.model)} ${spk(q.model, 1)}</div><div class="note">${fmt(q.why)}</div>`;
      if ($("#eval")) $("#eval").onclick = () => evaluate(`Take an Interview (TOEFL 2026), 45 seconds, no preparation. Question: ${q.q}`, text, "interview");
      footContinue(pf);
    };
    $("#rec").onclick = async () => {
      if (running) return finish();
      rec = await recorder();
      if (rec) rec.start();
      sr = listenOnce(tx => { heard = tx; $("#ivt").textContent = tx; });
      if (!rec && !sr) return toast("لم يعمل الميكروفون. اسمح للمتصفح باستخدامه.");
      running = true; $("#rec").innerHTML = ic("pause") + " إنهاء"; $("#rec").classList.add("bad");
      h = setInterval(() => { left--; const r = $("#ring"); if (r) { r.textContent = `0:${String(Math.max(0, left)).padStart(2, "0")}`; r.style.boxShadow = `inset 0 0 0 4px var(--bad)`; } if (left <= 0) finish(); }, 1000);
    };
  },
});

/* ---------------- reading bank + speed + self-rubric + skills (course stage 2) ---------------- */
let READ = null;
async function loadRead() { if (!READ) READ = await fetch("data/reading.json").then(r => r.json()); return READ; }
const wordsIn = t => (t.match(/[A-Za-z’'-]+/g) || []).length;
function pickRead(lv, kind) {
  const seen = S.readSeen || [], all = READ.filter(r => r.lv === lv && (!kind || r.kind === kind));
  const pool = all.filter(r => !seen.includes(r.id)); const r = shuffle(pool.length ? pool : all)[0] || READ[0];
  S.readSeen = [...seen.filter(x => x !== r.id), r.id].slice(-6); save(false); return r;
}
const paraHTML = x => x.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join("");
Object.assign(STEP, {
  rtext(s, pb, pf) {
    const r = s.r;
    pb.innerHTML = `<div class="kicker">${r.kind === "daily" ? "نص من الحياة اليومية" : "نص أكاديمي"} · ${wordsIn(r.x)} كلمة · ${r.q.length} أسئلة</div>
      <div class="q en" style="text-align:left;font-size:19px;margin:8px 0">${esc(r.title)}</div>${r.gl ? `<div class="gls">${r.gl.map(([e, ar]) => `<span><b class="en">${esc(e)}</b> ${esc(ar)}</span>`).join("")}</div>` : ""}<div class="card en rtx">${paraHTML(r.x)}</div>
      <p class="tiny">اقرأ النص مرة واحدة بتركيز. سيبقى ظاهراً فوق كل سؤال.</p>`;
    footContinue(pf, "إلى الأسئلة");
  },
  rq(s, pb, pf) {
    const r = s.r, q = s.q;
    mcqUI(pb, pf, `<details class="rbox" ${s.k === 0 ? "open" : ""}><summary>${ic("book")} النص: ${esc(r.title)}</summary><div class="en rtx">${paraHTML(r.x)}</div></details>
      <div class="kicker">سؤال ${s.k + 1} من ${r.q.length}</div><div class="q en" style="text-align:left;font-size:18px">${esc(q.q)}</div>`,
      (s.ord = s.ord || shuffle(q.o.map((_, i) => i))).map(i => `<span class="en">${esc(q.o[i])}</span>`), s.ord.indexOf(q.a), fmt(q.why));
  },
  speed(s, pb, pf) {
    const r = s.r, n = wordsIn(r.x);
    pb.innerHTML = `<div class="kicker">قياس سرعة القراءة · ${n} كلمة</div><p>اضغط «ابدأ» ثم اقرأ النص بسرعتك العادية حتى تفهمه، ثم اضغط «انتهيت». بعدها 3 أسئلة تقيس فهمك.</p>
      <div class="card en rtx" id="spx" style="filter:blur(6px);user-select:none">${paraHTML(r.x)}</div>`;
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="sgo">${ic("play")} ابدأ</button>`;
    let t0 = 0;
    $("#sgo").onclick = () => {
      if (!t0) { t0 = Date.now(); $("#spx").style.filter = "none"; $("#sgo").innerHTML = `${ic("check")} انتهيت`; return; }
      const sec = Math.max(5, (Date.now() - t0) / 1000), wpm = Math.round(n * 60 / sec);
      (S.speed = S.speed || []).push({ d: today(), wpm }); S.speed = S.speed.slice(-20); save();
      const band = wpm < 100 ? ["بطيئة", "اقرأ نصوصاً قصيرة يومياً، وتجنّب الرجوع إلى الكلمات التي قرأتها."] : wpm < 150 ? ["مقبولة", "هدفك 150 كلمة في الدقيقة: اقرأ بالأفكار لا بالكلمات."] : wpm < 220 ? ["جيدة", "سرعتك مناسبة للاختبار. حافظ عليها مع فهم كامل."] : ["سريعة جداً", "تأكد أن الفهم لم ينقص: الأسئلة التالية تخبرك."];
      pb.innerHTML = `<div class="done-big"><div class="burst" style="background:var(--pri)">${ic("timer")}</div><div class="q">${wpm} كلمة في الدقيقة</div><p>سرعتك <b>${band[0]}</b>. ${band[1]}</p>
        <p class="tiny">قرأت ${n} كلمة في ${Math.round(sec)} ثانية.${S.speed.length > 1 ? ` آخر قياس قبل هذا: ${S.speed[S.speed.length - 2].wpm}.` : ""}</p></div>`;
      footContinue(pf, "إلى أسئلة الفهم");
    };
  },
  rubric(s, pb, pf) {
    const C = RUBRIC[s.kind], v = Array(C.length).fill(-1);
    pb.innerHTML = `<div class="kicker">قيّم إجابتك بالمعايير الأربعة</div><p class="small">قارن إجابتك بالنموذج الذي رأيته، وكن صادقاً: هذا ما يفعله المصحح الحقيقي.</p>
      ${s.auto ? `<div class="note">${s.auto}</div>` : ""}
      ${C.map((c, i) => `<div class="rub" data-i="${i}"><b>${c[0]}</b><span class="tiny">${c[1]}</span><div class="seg3">${["لا", "جزئياً", "نعم"].map((t, k) => `<button data-v="${k}">${t}</button>`).join("")}</div></div>`).join("")}
      <div id="rubr"></div>`;
    pb.querySelectorAll(".rub").forEach(r => r.onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; const i = +r.dataset.i; v[i] = +b.dataset.v; r.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); $("#ck").disabled = v.includes(-1); });
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="ck" disabled>احسب درجتي</button>`;
    $("#ck").onclick = () => {
      const sum = v.reduce((a, b) => a + b, 0), pct = Math.round(100 * sum / (2 * C.length)), est = (1 + 5 * sum / (2 * C.length)).toFixed(1);
      P.self = pct; const weak = C.filter((_, i) => v[i] < 2).map(c => c[0]);
      $("#rubr").innerHTML = `<div class="card"><div class="row"><div class="burst" style="width:58px;height:58px;border-radius:18px;margin:0;font-size:20px;font-weight:600;background:${pct >= 75 ? "var(--ok)" : pct >= 50 ? "var(--warm)" : "var(--bad)"}">${sum}/${2 * C.length}</div><div><b>تقدير تقريبي: ${est} من 6</b><div class="tiny">تقييم ذاتي بمعايير ETS المبسطة، لا درجة رسمية.</div></div></div>
        ${weak.length ? `<p class="small" style="margin:10px 0 0"><b>ركّز في المرة القادمة على:</b> ${weak.join("، ")}.</p>` : `<p class="small" style="margin:10px 0 0">ممتاز: كل المعايير متحققة.</p>`}</div>`;
      footContinue(pf);
    };
  },
});
const RUBRIC = {
  email: [["النقاط المطلوبة", "غطّيت كل نقطة في المهمة"], ["التنظيم", "تحية، ثم السبب، ثم الطلبات، ثم خاتمة"], ["القواعد", "جملك صحيحة في معظمها"], ["الأسلوب والمفردات", "مهذب ومناسب لمن تكتب له"]],
  disc: [["رأي واضح", "أجبت عن سؤال الأستاذ مباشرة"], ["سبب ومثال", "دعمت رأيك بسبب ومثال محدد"], ["الربط بالزملاء", "أشرت إلى رأي أحد الطالبين"], ["اللغة", "جمل صحيحة ومتنوعة وأدوات ربط"]],
  iv: [["الإجابة المباشرة", "أجبت عن السؤال في أول جملة"], ["سبب ومثال", "أعطيت سبباً ومثالاً من حياتك"], ["الطلاقة", "تكلمت معظم الـ45 ثانية دون توقف طويل"], ["الوضوح", "النطق والقواعد مفهومة"]],
};
/* بعد الكتابة والمقابلة داخل الدرس: تقييم ذاتي بمعايير بدل «هل فهمت؟» */
function withRubric(steps) {
  const out = [];
  steps.forEach(st => { out.push(st); if (st.t === "write") out.push({ t: "rubric", kind: st.kind, auto: "" }); if (st.t === "iv") out.push({ t: "rubric", kind: "iv" }); });
  return out;
}
const DRILL_SKILL = { cw: "R", read: "R", speed: "R", dict: "L", lr: "S", iv: "S", email: "W", disc: "W", bas: "W", rule: "G", rulemix: "G", words: "V", mix: "V" };
const SKN = { R: "القراءة", L: "الاستماع", W: "الكتابة", S: "المحادثة", G: "القواعد", V: "الكلمات" };
function skillLog(k, acc) { if (!k || acc == null) return; S.skl = S.skl || {}; const a = S.skl[k] || (S.skl[k] = []); a.push(acc); S.skl[k] = a.slice(-6); }
function skillAvg() { const r = {}; Object.entries(S.skl || {}).forEach(([k, a]) => { if (a.length) r[k] = Math.round(a.reduce((x, y) => x + y, 0) / a.length); }); return r; }
const FOCUS_DRILL = { R: ["cw", "إكمال الكلمات: فقرتان", "cw"], L: ["cr", "إملاء: 5 جمل", "dict"], W: ["bas", "ترتيب الجمل: 8 جمل", "bas"], S: ["lr", "الترديد: 5 جمل", "lr"], G: ["grammar", "تمارين القواعد", null], V: ["review", "مراجعة الكلمات", null] };
function focusTile() {
  const av = skillAvg(), ks = Object.keys(av); if (ks.length < 2) return "";
  const k = ks.sort((a, b) => av[a] - av[b])[0]; if (av[k] >= 85) return "";
  const [h, t] = FOCUS_DRILL[k], href = h === "grammar" || h === "review" ? h : "task/" + h;
  return `<a class="tile wide focus" href="#${href}" style="--c:var(--warm);color:inherit"><span class="ib">${ic("target")}</span><div class="t"><div style="font-weight:600">ركّز اليوم على ${SKN[k]}</div><span>متوسطك فيها ${av[k]}% · ${t}</span></div>${ic("chev")}</a>`;
}
function courseResultsHTML() {
  const av = skillAvg(), cps = CHAPTERS.filter(c => cpScore(c.id) != null || (S.cpSkip || {})[c.id]);
  const exits = Object.entries(S.days).filter(([, v]) => v && v.exit != null).map(([n, v]) => [+n, v.exit]).sort((a, b) => pos(a[0]) - pos(b[0]));
  const ex = exits.length ? Math.round(exits.reduce((a, b) => a + b[1], 0) / exits.length) : null;
  const sp = (S.speed || []).slice(-1)[0];
  return `<div class="sec-h">مستواك في كل مهارة</div>${ladderGridHTML()}<div class="sec-h">تقدّمك في الدورة</div>
   <div class="card"><div class="lvrow">${LEVELS.filter(l => !l.optional).map(l => { const c = (S.cert || {})[l.id], [a, b] = levelProgress(l); return `<button class="lvc ${c ? "ok" : ""}" style="--lvc:${l.color}" ${c ? `data-cert="${l.id}"` : `data-go="path/${l.id}"`}><b>${l.name}</b><span>${c ? `${ic("trophy")} ${c.s}%` : `${a}/${b}`}</span></button>`; }).join("")}</div>
    ${Object.keys(av).length ? `<div class="sec-h" style="margin-top:12px">متوسط تمارينك (آخر 6 في كل مهارة)</div>${Object.entries(SKN).filter(([k]) => av[k] != null).map(([k, n]) => `<div class="skb"><span>${n}</span><div class="sb"><i style="width:${av[k]}%;background:${av[k] >= 80 ? "var(--ok)" : av[k] >= 60 ? "var(--warm)" : "var(--bad)"}"></i></div><b>${av[k]}%</b></div>`).join("")}` : `<p class="tiny">حلّ تمارين الدروس لترى متوسط كل مهارة هنا.</p>`}
    <div class="stat3" style="margin-top:12px"><div><b>${ex ?? "—"}${ex != null ? "%" : ""}</b><span class="tiny">متوسط كويز الخروج</span></div><div><b>${cps.filter(c => cpPassed(c.id)).length}</b><span class="tiny">نقاط تفتيش اجتزتها</span></div><div><b>${sp ? sp.wpm : "—"}</b><span class="tiny">كلمة/دقيقة قراءة</span></div></div></div>
   ${cps.length ? `<div class="sec-h">نقاط التفتيش</div><div class="card list">${cps.map(c => `<button class="it" data-cp="${c.id}"><span class="ib2" style="--c:${cpPassed(c.id) && !(S.cpSkip || {})[c.id] ? "#12B76A" : "#F79009"}">${ic("flag")}</span><span class="t"><b style="font-weight:600">الفصل ${c.id}: ${fmt(c.title)}</b><br><span class="tiny">${cpScore(c.id) != null ? `${cpScore(c.id)}%` : "تخطيتها"}${cpScore(c.id) != null && cpScore(c.id) < PASS ? " · أعد المحاولة" : ""}</span></span>${ic("chev")}</button>`).join("")}</div>` : ""}`;
}

/* ---------------- listening ladder: easy → medium → hard, all inside the site ---------------- */
let LISTEN = null, LSEQ = 0;
async function loadListen() { if (!LISTEN) LISTEN = await fetch("data/listening.json").then(r => r.json()); return LISTEN; }
const LVA = { easy: "سهل", mid: "متوسط", hard: "صعب" };
const LVC = { easy: "#12B76A", mid: "#F79009", hard: "#F04438" };
const LSTYPE = { crs: ["اختر الرد المناسب", "Choose a Response"], conv: ["محادثات يومية", "Conversations"], ann: ["إعلانات", "Announcements"], talk: ["محاضرات أكاديمية", "Academic Talks"] };
const LSLIM = { easy: 99, mid: 2, hard: 1 };
const lsUrl = id => `audio/ls/${id}.mp3?v=1`;
function playUrl(url) {
  stopClip(); try { speechSynthesis.cancel(); } catch (e) {}
  const a = AUD[audSlot];
  return new Promise(res => {
    a.src = url; a.playbackRate = 1; a._res = res; curAudio = a;
    a.onended = () => { if (curAudio === a) curAudio = null; a._res = null; res(true); };
    a.onerror = () => { if (curAudio === a) curAudio = null; a._res = null; res(null); };
    const p = a.play(); if (p) p.catch(() => { if (curAudio === a) curAudio = null; a._res = null; res(null); });
  });
}
async function playSeq(ids, texts, onLine, urlf = lsUrl) {
  const my = ++LSEQ;
  for (let k = 0; k < ids.length; k++) {
    if (my !== LSEQ) return false;
    onLine && onLine(k);
    let r = await playUrl(urlf(ids[k]));
    if (my !== LSEQ) return false;
    if (r === null) r = await speakOneTTS(texts[k], "en");
    if (my !== LSEQ) return false;
    await new Promise(z => setTimeout(z, 380));
  }
  onLine && onLine(-1);
  return true;
}
function lsStop() { LSEQ++; stopClip(); }
function lsBox(id, lim) { return `<div class="lsbox"><button class="lsplay" id="${id}">${ic("vol")}<span>استمع</span></button><span class="tiny" id="${id}n">${lim >= 99 ? "تستطيع الإعادة متى أردت" : lim === 1 ? "مرة واحدة فقط، كما في الاختبار" : `مرتان فقط`}</span></div>`; }
function lsBind(id, ids, texts, lim, onLine, onDone, urlf) {
  let plays = 0, busy = false; const b = $("#" + id), n = $("#" + id + "n");
  const go = async () => {
    if (busy || plays >= lim) return; plays++; busy = true; b.classList.add("on");
    if (lim < 99) n.textContent = plays >= lim ? "انتهت مرات الاستماع" : `بقيت ${lim - plays} ${lim - plays === 1 ? "مرة" : "مرات"}`;
    const r = await playSeq(ids, texts, onLine, urlf); busy = false; if (b.isConnected) { b.classList.remove("on"); if (plays >= lim) b.disabled = true; }
    if (r && onDone) onDone();
  };
  b.onclick = go; setTimeout(go, 350); return go;
}
Object.assign(STEP, {
  lcr(s, pb, pf) {
    const c = s.c, order = shuffle([0, 1, 2, 3]);
    mcqUI(pb, pf, `<div class="kicker">اختر الرد المناسب · ${LVA[c.lv]}</div>${lsBox("lsp", LSLIM[c.lv])}<p class="small muted" style="margin:4px 0 8px">ستسمع جملة واحدة. اختر أنسب رد عليها.</p>`,
      order.map(i => `<span class="en">${esc(c.o[i])}</span>`), order.indexOf(c.a), `${fmt(c.why)}<div class="tiny en" style="margin-top:6px;text-align:left">“${esc(c.say)}”</div>`);
    lsBind("lsp", [c.id], [c.say], LSLIM[c.lv]);
  },
  lset(s, pb, pf) {
    const x = s.set, ids = x.lines.map((_, k) => `${x.id}_${k}`), texts = x.lines.map(l => l.x);
    pb.innerHTML = `<div class="kicker">${LSTYPE[x.t][0]} · ${LVA[x.lv]}</div><div class="q en" style="text-align:left;font-size:19px;margin:6px 0">${esc(x.title)}</div>
      ${lsBox("lsq", LSLIM[x.lv])}<div class="lsline" id="lsl">${x.t === "conv" ? `${x.lines.length} جمل بين متحدثَين` : "متحدث واحد"} · ${x.q.length} أسئلة بعدها</div>
      <p class="small muted">${x.lv === "hard" ? "خذ ملاحظات قصيرة: الفكرة الرئيسية، والأمثلة، وأي رقم أو سبب." : "ركّز على: من يتكلم؟ ماذا يريد؟ وما الخطوة التالية؟"}</p>
      ${x.lv === "easy" ? `<details class="rbox"><summary>${ic("text")} النص المكتوب (للسهل فقط)</summary><div class="en rtx">${x.lines.map(l => `<p>${x.t === "conv" ? `<b>${l.v === "f" ? "W" : "M"}:</b> ` : ""}${esc(l.x)}</p>`).join("")}</div></details>` : ""}`;
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="nx" disabled>إلى الأسئلة</button>`;
    $("#nx").onclick = () => { lsStop(); next(); };
    lsBind("lsq", ids, texts, LSLIM[x.lv], k => { const el = $("#lsl"); if (el && k >= 0 && x.t === "conv") el.textContent = `المتحدث ${x.lines[k].v === "f" ? "الأول (امرأة)" : "الثاني (رجل)"} · ${k + 1} من ${x.lines.length}`; }, () => { const b = $("#nx"); if (b) b.disabled = false; });
    setTimeout(() => { const b = $("#nx"); if (b && b.disabled) b.disabled = false; }, 20000);
  },
  lq(s, pb, pf) {
    const x = s.set, q = x.q[s.k], order = shuffle(q.o.map((_, i) => i));
    mcqUI(pb, pf, `<div class="kicker">سؤال ${s.k + 1} من ${x.q.length} · ${esc(x.title)}</div>${x.lv === "easy" ? lsBox("lsr", 99) : ""}<div class="q en" style="text-align:left;font-size:18px">${esc(q.q)}</div>`,
      order.map(i => `<span class="en">${esc(q.o[i])}</span>`), order.indexOf(q.a), fmt(q.why));
    if (x.lv === "easy") { const b = $("#lsr"); b.onclick = () => playSeq(x.lines.map((_, k) => `${x.id}_${k}`), x.lines.map(l => l.x)); }
  },
});
function lsSteps(lv, type) {
  const L = LISTEN, out = [];
  if (!type || type === "crs") shuffle(L.crs.filter(c => c.lv === lv)).slice(0, type ? 8 : 4).forEach(c => out.push({ t: "lcr", c }));
  const sets = L.sets.filter(x => x.lv === lv && (!type ? true : x.t === type));
  (type ? sets : shuffle(sets).slice(0, 1)).forEach(set => { out.push({ t: "lset", set }); set.q.forEach((_, k) => out.push({ t: "lq", set, k })); });
  return out;
}
const lsBest = lv => ((S.lsb || {})[lv]) || 0;
const lsOpen = lv => lv === "easy" || (lv === "mid" ? lsBest("easy") >= PASS : lsBest("mid") >= PASS) || !!(S.lsSkip || {})[lv];
async function startListen(lv, type) {
  await loadListen(); if (!lsOpen(lv)) return toast(`أكمل ${LVA[lv === "hard" ? "mid" : "easy"]} بنسبة ${PASS}% أولاً`);
  const steps = lsSteps(lv, type); if (!steps.length) return toast("لا توجد تمارين هنا بعد");
  startPlayer({ kind: "listen", lv, steps: [...steps, { t: "done", listen: lv }], graded: true });
}
async function renderListen() {
  if (!LISTEN) { app.innerHTML = topbar("الاستماع") + `<div class="screen"><div class="card" style="text-align:center">يجهّز التمارين…</div></div>` + nav("practice"); await loadListen(); if (route !== "listen") return; }
  const cnt = (lv, t) => t === "crs" ? LISTEN.crs.filter(c => c.lv === lv).length : LISTEN.sets.filter(x => x.lv === lv && x.t === t).length;
  const card = lv => { const open = lsOpen(lv), b = lsBest(lv);
    return `<div class="lscard ${open ? "" : "locked"}" style="--lc:${LVC[lv]}"><div class="row" style="justify-content:space-between"><b>${open ? "" : ic("lock") + " "}${LVA[lv]}</b><span class="tiny">${b ? `أفضل نتيجة ${b}%${b >= PASS ? " ✓" : ""}` : open ? "لم تبدأ بعد" : `يُفتح بعد ${PASS}% في ${LVA[lv === "hard" ? "mid" : "easy"]}`}</span></div>
     <p class="small muted" style="margin:6px 0 10px">${{ easy: "جمل قصيرة بطيئة، وتستطيع الإعادة، والنص المكتوب متاح.", mid: "سرعة شبه عادية، ومرتان فقط للاستماع.", hard: "سرعة الاختبار، ومرة واحدة فقط، ومحاضرات أكاديمية." }[lv]}</p>
     <button class="btn ${open ? "pri" : "sec"}" data-lsgo="${lv}" ${open ? "" : "disabled"}>${ic("play")} تمرين مختلط (${LVA[lv]})</button>
     <div class="lsg">${Object.entries(LSTYPE).map(([t, [ar]]) => `<button data-lsgo="${lv}" data-t="${t}" ${open ? "" : "disabled"}><b>${ar}</b><span class="tiny">${cnt(lv, t)} ${t === "crs" ? "جمل" : "تمارين"}</span></button>`).join("")}</div></div>`; };
  app.innerHTML = topbar("الاستماع") + `<div class="screen"><a href="#practice" class="back">${ic("back")} التدريب</a>
   <div class="hero" style="--lvc:#12B76A"><div class="lbl"><span class="pill">4 أنواع مثل اختبار 2026</span></div><h2 style="margin-top:12px">الاستماع من السهل إلى الصعب</h2>
   <div class="lbl" style="margin-top:6px">كل تمرين يُصحَّح فوراً مع شرح. ${PASS}% في درجة تفتح الدرجة التالية.</div></div>
   ${["easy", "mid", "hard"].map(card).join("")}
   ${!lsOpen("mid") || !lsOpen("hard") ? `<button class="linkbtn small" id="lsskip" style="margin:10px auto;display:block">أعرف مستواي: افتح كل الدرجات</button>` : ""}</div>` + nav("practice");
  app.querySelectorAll("[data-lsgo]").forEach(b => b.onclick = () => startListen(b.dataset.lsgo, b.dataset.t));
  if ($("#lsskip")) $("#lsskip").onclick = () => { S.lsSkip = { mid: 1, hard: 1 }; save(); renderListen(); };
}

/* ---------------- writing ladder: Build a Sentence -> email -> academic discussion, easy -> mid -> hard ---------------- */
const wrBest = lv => ((S.wrb || {})[lv]) || 0;
const wrOpen = lv => lv === "easy" || (lv === "mid" ? wrBest("easy") >= PASS : wrBest("mid") >= PASS) || !!(S.wrSkip || {})[lv];
const WRCFG = { easy: { bas: 0, mins: 12, minW: 50, tpl: 1 }, mid: { bas: 1, mins: 9, minW: 70, dmins: 12, dminW: 80 }, hard: { bas: 2, mins: 7, minW: 80, dmins: 10, dminW: 100 } };
function wlUpdate() { const w = P.wsc || [], n = P.total + w.length; P.self = n ? Math.round((P.right * 100 + w.reduce((a, b) => a + b, 0)) / n) : null; }
function wlItem(x, at) { P.wsc = P.wsc || []; if (at != null) P.wsc[at] = x; else P.wsc.push(x); wlUpdate(); return P.wsc.length - 1; }
function autoWrite(text, isE, e, minW) {
  const words = (text.match(/[A-Za-z']+/g) || []), wc = words.length, low = text.toLowerCase(), notes = []; let sc = Math.round(Math.min(1, wc / minW) * 40);
  notes.push(wc >= minW ? `الطول جيد (${wc} كلمة).` : `الطول ${wc} كلمة، والمطلوب ${minW} على الأقل.`);
  if (isE) {
    const g = /^\s*(dear|hi|hello)\b/i.test(text), c = /(regards|sincerely|thank you|thanks|best wishes|best,)/i.test(text.slice(-120));
    sc += (g ? 10 : 0) + (c ? 10 : 0); if (!g) notes.push("ابدأ بتحية مثل Dear Professor Adams,"); if (!c) notes.push("اختم بشكر وتوقيع مثل Best regards,");
    const STOP = new Set("about would could should their there which where these those your with from that this have please".split(" "));
    const cov = e.bullets.map(b => (b.toLowerCase().match(/[a-z]{5,}/g) || []).filter(w => !STOP.has(w))).map(ks => !ks.length || ks.some(k => low.includes(k.slice(0, 5))));
    sc += Math.round(20 * cov.filter(Boolean).length / cov.length);
    cov.forEach((ok, k) => { if (!ok) notes.push(`لم أجد النقطة: <span class="en">${esc(e.bullets[k])}</span>`); });
  } else {
    const nm = low.includes(e.s1.toLowerCase()) || low.includes(e.s2.toLowerCase()), op = /(i think|i believe|in my opinion|i agree|i disagree|in my view)/i.test(text), ex = /(for example|for instance|such as)/i.test(text), cn = /(however|because|therefore|although|also|first|second|finally)/i.test(text);
    sc += (nm ? 10 : 0) + (op ? 10 : 0) + (ex ? 10 : 0) + (cn ? 10 : 0);
    if (!op) notes.push("اذكر رأيك بوضوح: In my opinion, …"); if (!ex) notes.push("أضف مثالاً: For example, …"); if (!nm) notes.push(`اربط ردك بأحد الطالبين (${esc(e.s1)} أو ${esc(e.s2)}).`); if (!cn) notes.push("استخدم أدوات ربط مثل because و however.");
  }
  const sents = text.split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).filter(x => x.length > 3), good = sents.filter(x => /^[A-Z"']/.test(x)).length;
  sc += sents.length ? Math.round(20 * good / sents.length) : 0; if (sents.length && good < sents.length) notes.push("ابدأ كل جملة بحرف كبير.");
  return { score: Math.max(0, Math.min(100, sc)), notes };
}
function wrSteps(lv, type) {
  const c = WRCFG[lv], out = [];
  const it = [...D.prac.bas].sort((a, b) => a.ans.length - b.ans.length), third = Math.ceil(it.length / 3), band = it.slice(c.bas * third, (c.bas + 1) * third);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const em = () => ({ t: "write", kind: "email", e: pick(D.prac.emails), mins: c.mins, minW: c.minW, tpl: c.tpl });
  const di = () => ({ t: "write", kind: "disc", e: pick(D.prac.discussions), mins: c.dmins || 12, minW: c.dminW || 60, tpl: lv === "easy" ? 1 : 0 });
  if (!type || type === "bas") shuffle(band).slice(0, type ? 10 : 6).forEach(x => out.push({ t: "bas2", x }));
  if (!type || type === "email") out.push(em());
  if ((!type && lv === "hard") || type === "disc") out.push(di());
  return out;
}
function startWriteLad(lv, type) {
  if (!wrOpen(lv)) return toast(`أكمل ${LVA[lv === "hard" ? "mid" : "easy"]} بنسبة ${PASS}% أولاً`);
  probeLocalAI();
  startPlayer({ kind: "writelad", pk: "writelad", lv, steps: [...wrSteps(lv, type), { t: "done", writelad: lv }], graded: true });
}
function renderWriteLad() {
  const TY = { bas: ["ترتيب الجمل", "10 جمل"], email: ["الإيميل", "مهمة واحدة"], disc: ["النقاش الأكاديمي", "مهمة واحدة"] };
  const card = lv => { const open = wrOpen(lv), b = wrBest(lv), c = WRCFG[lv];
    return `<div class="lscard ${open ? "" : "locked"}" style="--lc:${LVC[lv]}"><div class="row" style="justify-content:space-between"><b>${open ? "" : ic("lock") + " "}${LVA[lv]}</b><span class="tiny">${b ? `أفضل نتيجة ${b}%${b >= PASS ? " ✓" : ""}` : open ? "لم تبدأ بعد" : `يُفتح بعد ${PASS}% في ${LVA[lv === "hard" ? "mid" : "easy"]}`}</span></div>
     <p class="small muted" style="margin:6px 0 10px">${{ easy: `جمل قصيرة للترتيب، ثم إيميل بقالب جاهز تكمله (${c.mins} دقيقة، ${c.minW}+ كلمة).`, mid: `جمل أطول، ثم إيميل كامل في ${c.mins} دقائق (${c.minW}+ كلمة).`, hard: `جمل طويلة، ثم إيميل في ${c.mins} دقائق ونقاش أكاديمي في ${c.dmins} دقائق (${c.dminW}+ كلمة)، مثل الاختبار.` }[lv]}</p>
     <button class="btn ${open ? "pri" : "sec"}" data-wrgo="${lv}" ${open ? "" : "disabled"}>${ic("play")} تمرين مختلط (${LVA[lv]})</button>
     <div class="lsg">${Object.entries(TY).map(([t, [ar, u]]) => `<button data-wrgo="${lv}" data-t="${t}" ${open ? "" : "disabled"}><b>${ar}</b><span class="tiny">${u}</span></button>`).join("")}</div></div>`; };
  app.innerHTML = topbar("الكتابة") + `<div class="screen"><a href="#practice" class="back">${ic("back")} التدريب</a>
   <div class="hero" style="--lvc:#12B76A"><div class="lbl"><span class="pill">3 أنواع مثل اختبار 2026</span></div><h2 style="margin-top:12px">الكتابة من السهل إلى الصعب</h2>
   <div class="lbl" style="margin-top:6px">ترتيب الجمل يُصحَّح فوراً. الإيميل والنقاش لهما تقدير آلي${localAI ? "، ويقيّمهما Qwen على جهازك بدقة أعلى" : ""}. ${PASS}% تفتح الدرجة التالية.</div></div>
   ${["easy", "mid", "hard"].map(card).join("")}
   ${!wrOpen("mid") || !wrOpen("hard") ? `<button class="linkbtn small" id="wrskip" style="margin:10px auto;display:block">أعرف مستواي: افتح كل الدرجات</button>` : ""}</div>` + nav("practice");
  app.querySelectorAll("[data-wrgo]").forEach(b => b.onclick = () => startWriteLad(b.dataset.wrgo, b.dataset.t));
  if ($("#wrskip")) $("#wrskip").onclick = () => { S.wrSkip = { mid: 1, hard: 1 }; save(); renderWriteLad(); };
  probeLocalAI().then(() => { if (route === "write" && localAI && !/Qwen/.test(app.innerHTML)) renderWriteLad(); });
}

/* ---------------- speaking ladder: Listen & Repeat + Interview, easy -> mid -> hard (data/speaking.json) ---------------- */
let SPK = null;
async function loadSpeak() { if (!SPK) SPK = await fetch("data/speaking.json").then(r => r.json()); return SPK; }
const spUrl = id => `audio/sp/${id}.mp3?v=1`;
const SPLIM = { easy: 99, mid: 2, hard: 1 };
const spBest = lv => ((S.spb || {})[lv]) || 0;
const spOpen = lv => lv === "easy" || (lv === "mid" ? spBest("easy") >= PASS : spBest("mid") >= PASS) || !!(S.spSkip || {})[lv];
function spItem(x, at) { P.spk = P.spk || []; if (at != null) P.spk[at] = x; else P.spk.push(x); P.self = Math.round(P.spk.reduce((a, b) => a + b, 0) / P.spk.length); return P.spk.length - 1; }
function spSelf(pf, opts, onPick) {
  pf.className = "p-foot"; pf.innerHTML = `<div class="seg3">${opts.map(([t], k) => `<button class="btn sec" data-k="${k}">${t}</button>`).join("")}</div>`;
  pf.querySelectorAll("[data-k]").forEach(b => b.onclick = () => onPick(opts[+b.dataset.k]));
}
Object.assign(STEP, {
  slr(s, pb, pf) {
    const c = s.c;
    pb.innerHTML = `<div class="kicker">الترديد · ${LVA[c.lv]}</div>${lsBox("spp", SPLIM[c.lv])}
      ${c.lv === "easy" ? `<p class="small muted" style="margin:2px 0 8px">المعنى: ${esc(c.ar)}</p>` : ""}
      <div class="card en" id="lrt" style="text-align:left;min-height:56px;color:var(--soft)">${SR ? "اسمع الجملة حتى نهايتها، ثم اضغط «سجّل» وأعدها بصوتك كما هي." : "اسمع الجملة وأعدها بصوت عالٍ، ثم اضغط «أظهر الجملة» وقيّم نفسك."}</div>`;
    lsBind("spp", [c.id], [c.s], SPLIM[c.lv], null, null, spUrl);
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="rec">${ic("mic")} ${SR ? "سجّل" : "أظهر الجملة"}</button>`;
    let rec = null, heard = "", done = false;
    const grade = txt => {
      if (done) return; done = true; const d = wordDiff(c.s, txt || "");
      $("#lrt").innerHTML = d.html + `<div class="tiny" style="margin-top:6px;direction:rtl;text-align:right">سمعتك تقول: <span class="en">${esc(txt || "…")}</span></div>`;
      spItem(d.score); feedback(pf, d.score >= 80, d.score >= 95 ? "نطقت الجملة كاملة." : `${d.score}% من الكلمات. الكلمات بالأحمر لم تُفهم من كلامك، فاسمعها مرة أخرى.`);
    };
    $("#rec").onclick = () => {
      if (!SR) { $("#lrt").innerHTML = esc(c.s); return spSelf(pf, [["قلتها كاملة", 100], ["معظمها", 70], ["لم أستطع", 30]], ([, v]) => { spItem(v); feedback(pf, v >= 80); }); }
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      if ($("#spp").classList.contains("on")) return toast("انتظر حتى ينتهي الصوت، ثم سجّل");
      lsStop(); $("#rec").innerHTML = ic("pause") + " إيقاف"; $("#rec").classList.add("bad");
      rec = listenOnce(tx => { heard = tx; $("#lrt").textContent = tx; }, fin => grade(heard || fin));
      if (!rec) { toast("لم يعمل الميكروفون، فقيّم نفسك هذه المرة"); $("#lrt").innerHTML = esc(c.s); return spSelf(pf, [["قلتها كاملة", 100], ["معظمها", 70], ["لم أستطع", 30]], ([, v]) => { spItem(v); feedback(pf, v >= 80); }); }
      setTimeout(() => { try { rec && rec.stop(); } catch (e) {} }, (c.s.split(" ").length * 700) + 5000);
    };
  },
  siv(s, pb, pf) {
    const q = s.q, T = q.sec, lv = q.lv, target = lv === "easy" ? 45 : lv === "mid" ? 70 : 85;
    pb.innerHTML = `<div class="kicker">المقابلة · ${LVA[lv]} · ${T} ثانية دون تحضير</div>${lsBox("spq", lv === "easy" ? 99 : 1)}
      ${lv === "easy" ? `<div class="q en" style="text-align:left">${esc(q.q)}</div><div class="note calm">${esc(q.tip)}</div>` : `<details class="rbox"><summary>${ic("text")} أظهر السؤال مكتوباً</summary><div class="en" style="text-align:left">${esc(q.q)}</div></details>`}
      <div style="text-align:center"><div id="ring" style="width:100px;height:100px;border-radius:50%;margin:8px auto;display:grid;place-items:center;font-size:26px;font-weight:600;box-shadow:inset 0 0 0 4px var(--hair-2)">0:${T}</div></div>
      <div class="card en" id="ivt" style="text-align:left;min-height:60px;color:var(--soft);font-size:15px">${SR ? "اسمع السؤال، ثم اضغط «سجّل» وتكلم. سيظهر كلامك هنا." : "اسمع السؤال، ثم اضغط «سجّل» وتكلم."}</div><div id="ivx"></div>`;
    lsBind("spq", [q.id], [q.q], lv === "easy" ? 99 : 1, null, null, spUrl);
    pf.className = "p-foot"; pf.innerHTML = `<button class="btn" id="rec">${ic("mic")} سجّل الإجابة</button>`;
    let rec = null, sr = null, heard = "", h = null, left = T, running = false, t0 = 0, last = 0, pauses = 0;
    const finish = async () => {
      if (!running) return; running = false; clearInterval(h);
      if (sr) try { sr.stop(); } catch (e) {}
      const url = rec ? await rec.stop() : null, text = heard.trim(), secs = Math.max(5, (Date.now() - t0) / 1000);
      const words = (text.match(/[A-Za-z']+/g) || []).length, wpm = Math.round(words * 60 / secs);
      if (!canEval()) await probeLocalAI();
      let idx = null;
      const metrics = SR ? `<div class="row small" style="gap:14px;flex-wrap:wrap;margin:10px 0"><span>الكلمات: <b>${words}</b> (الهدف ${target}+)</span><span>السرعة: <b>${wpm}</b> كلمة/دقيقة</span><span>توقفات طويلة: <b>${pauses}</b></span></div>` : "";
      if (SR) { const fl = Math.max(0, Math.min(100, Math.round(words / target * 100) - pauses * 5)); idx = spItem(fl); }
      $("#ivx").innerHTML = `${url ? `<audio controls src="${url}" style="width:100%;margin:10px 0"></audio>` : ""}${metrics}
        <div id="ai-box">${SR && text && canEval() ? `<button class="btn pri" id="eval">${ic("spark")} قيّمني ${localAI ? "بـ Qwen" : "بالمساعد"}</button><p class="tiny">بدون التقييم تُحسب درجتك من الطلاقة فقط.</p>` : SR ? "" : `<p class="tiny">استمع لتسجيلك وقارنه بالنموذج، ثم قيّم نفسك في الأسفل.</p>`}</div>
        <div class="sec-h">نموذج إجابة</div><div class="card en" style="text-align:left">${esc(q.model)} ${spk(q.model, 1)}</div><div class="note">${esc(q.tip)}</div>`;
      if ($("#eval")) $("#eval").onclick = () => evaluate(`Take an Interview (TOEFL 2026), ${T} seconds, no preparation. Question: ${q.q}`, text, "interview", sc => spItem(Math.round(sc * 20), idx));
      if (SR) footContinue(pf); else spSelf(pf, [["أجبت بوضوح", 90], ["توقفت كثيراً", 60], ["لم أستطع", 30]], ([, v]) => { spItem(v); next(); });
    };
    $("#rec").onclick = async () => {
      if (running) return finish();
      lsStop(); rec = await recorder(); if (rec) rec.start();
      sr = listenOnce(tx => { const n = Date.now(); if (last && n - last > 3000) pauses++; last = n; heard = tx; $("#ivt").textContent = tx; });
      if (!rec && !sr) { toast("لم يعمل الميكروفون. اسمح للمتصفح باستخدامه، أو قيّم نفسك"); $("#ivx").innerHTML = `<div class="sec-h">نموذج إجابة</div><div class="card en" style="text-align:left">${esc(q.model)} ${spk(q.model, 1)}</div>`; return spSelf(pf, [["أجبت بوضوح", 90], ["توقفت كثيراً", 60], ["لم أستطع", 30]], ([, v]) => { spItem(v); next(); }); }
      running = true; t0 = last = Date.now(); $("#rec").innerHTML = ic("pause") + " إنهاء"; $("#rec").classList.add("bad");
      h = setInterval(() => { left--; const r = $("#ring"); if (r) { r.textContent = `0:${String(Math.max(0, left)).padStart(2, "0")}`; r.style.boxShadow = `inset 0 0 0 4px var(--bad)`; } if (left <= 0) finish(); }, 1000);
    };
  },
});
function spSteps(lv, type) {
  const out = [];
  if (!type || type === "lr") shuffle(SPK.lr.filter(x => x.lv === lv)).slice(0, type ? 8 : 5).forEach(c => out.push({ t: "slr", c }));
  if (!type || type === "iv") shuffle(SPK.iv.filter(x => x.lv === lv)).slice(0, type ? 3 : 1).forEach(q => out.push({ t: "siv", q }));
  return out;
}
async function startSpeak(lv, type) {
  await loadSpeak(); if (!spOpen(lv)) return toast(`أكمل ${LVA[lv === "hard" ? "mid" : "easy"]} بنسبة ${PASS}% أولاً`);
  probeLocalAI();
  startPlayer({ kind: "speak", lv, steps: [...spSteps(lv, type), { t: "done", speak: lv }], graded: true });
}
async function renderSpeak() {
  if (!SPK) { app.innerHTML = topbar("المحادثة") + `<div class="screen"><div class="card" style="text-align:center">يجهّز التمارين…</div></div>` + nav("practice"); await loadSpeak(); if (route !== "speak") return; }
  const TY = { lr: ["الترديد", "جمل"], iv: ["المقابلة", "أسئلة"] };
  const card = lv => { const open = spOpen(lv), b = spBest(lv);
    return `<div class="lscard ${open ? "" : "locked"}" style="--lc:${LVC[lv]}"><div class="row" style="justify-content:space-between"><b>${open ? "" : ic("lock") + " "}${LVA[lv]}</b><span class="tiny">${b ? `أفضل نتيجة ${b}%${b >= PASS ? " ✓" : ""}` : open ? "لم تبدأ بعد" : `يُفتح بعد ${PASS}% في ${LVA[lv === "hard" ? "mid" : "easy"]}`}</span></div>
     <p class="small muted" style="margin:6px 0 10px">${{ easy: "جمل قصيرة بطيئة مع معناها، وأسئلة شخصية بسيطة في 30 ثانية مع تلميح.", mid: "جمل أطول بسرعة شبه عادية (مرتان للاستماع)، وأسئلة عن تجاربك في 45 ثانية.", hard: "جمل طويلة بسرعة الاختبار (مرة واحدة)، وأسئلة رأي في 45 ثانية." }[lv]}</p>
     <button class="btn ${open ? "pri" : "sec"}" data-spgo="${lv}" ${open ? "" : "disabled"}>${ic("play")} تمرين مختلط (${LVA[lv]})</button>
     <div class="lsg">${Object.entries(TY).map(([t, [ar, u]]) => `<button data-spgo="${lv}" data-t="${t}" ${open ? "" : "disabled"}><b>${ar}</b><span class="tiny">${SPK[t].filter(x => x.lv === lv).length} ${u}</span></button>`).join("")}</div></div>`; };
  app.innerHTML = topbar("المحادثة") + `<div class="screen"><a href="#practice" class="back">${ic("back")} التدريب</a>
   <div class="hero" style="--lvc:#7A5AF8"><div class="lbl"><span class="pill">نوعان مثل اختبار 2026</span></div><h2 style="margin-top:12px">المحادثة من السهل إلى الصعب</h2>
   <div class="lbl" style="margin-top:6px">الترديد يُصحَّح بمقارنة كلامك بالجملة. المقابلة تُقاس بطلاقتك${localAI ? "، ويقيّمها Qwen على جهازك" : ""}. ${PASS}% تفتح الدرجة التالية.</div></div>
   ${SR ? "" : `<div class="note">تصحيح الكلام بالصوت يعمل في متصفح Edge أو Chrome. في هذا المتصفح ستسمع وتسجّل ثم تقيّم نفسك.</div>`}
   ${["easy", "mid", "hard"].map(card).join("")}
   ${!spOpen("mid") || !spOpen("hard") ? `<button class="linkbtn small" id="spskip" style="margin:10px auto;display:block">أعرف مستواي: افتح كل الدرجات</button>` : ""}</div>` + nav("practice");
  app.querySelectorAll("[data-spgo]").forEach(b => b.onclick = () => startSpeak(b.dataset.spgo, b.dataset.t));
  if ($("#spskip")) $("#spskip").onclick = () => { S.spSkip = { mid: 1, hard: 1 }; save(); renderSpeak(); };
}

/* ---------------- reading ladder: easy -> mid -> hard (data/reading.json + Complete the Words) ---------------- */
const RDLV = { easy: "intro", mid: "mid", hard: "adv" };
const RDTYPE = { cw: ["أكمل الكلمات", "Complete the Words"], daily: ["نصوص الحياة اليومية", "Read in Daily Life"], academic: ["نصوص أكاديمية", "Academic Passage"] };
const rdBest = lv => ((S.rdb || {})[lv]) || 0;
const rdOpen = lv => lv === "easy" || (lv === "mid" ? rdBest("easy") >= PASS : rdBest("mid") >= PASS) || !!(S.rdSkip || {})[lv];
function rdPassage(r, out) { out.push({ t: "rtext", r }); r.q.forEach((q, k) => out.push({ t: "rq", r, q, k })); }
function rdSteps(lv, type) {
  const L = RDLV[lv], out = [];
  if (!type) { out.push({ t: "cw", lv: L }); rdPassage(pickRead(L, "daily"), out); rdPassage(pickRead(L, "academic"), out); return out; }
  if (type === "cw") { for (let k = 0; k < 3; k++) out.push({ t: "cw", lv: L }); return out; }
  const a = pickRead(L, type), b = pickRead(L, type); rdPassage(a, out); if (b.id !== a.id) rdPassage(b, out); return out;
}
async function startReadLad(lv, type) {
  await loadRead(); if (!rdOpen(lv)) return toast(`أكمل ${LVA[lv === "hard" ? "mid" : "easy"]} بنسبة ${PASS}% أولاً`);
  startPlayer({ kind: "readlad", lv, steps: [...rdSteps(lv, type), { t: "done", readlad: lv }], graded: true });
}
async function renderReadLad() {
  if (!READ) { app.innerHTML = topbar("القراءة") + `<div class="screen"><div class="card" style="text-align:center">يجهّز النصوص…</div></div>` + nav("practice"); await loadRead(); if (route !== "read") return; }
  const cnt = (lv, t) => t === "cw" ? "فقرات متجددة" : `${READ.filter(r => r.lv === RDLV[lv] && r.kind === t).length} نصوص`;
  const card = lv => { const open = rdOpen(lv), b = rdBest(lv);
    return `<div class="lscard ${open ? "" : "locked"}" style="--lc:${LVC[lv]}"><div class="row" style="justify-content:space-between"><b>${open ? "" : ic("lock") + " "}${LVA[lv]}</b><span class="tiny">${b ? `أفضل نتيجة ${b}%${b >= PASS ? " ✓" : ""}` : open ? "لم تبدأ بعد" : `يُفتح بعد ${PASS}% في ${LVA[lv === "hard" ? "mid" : "easy"]}`}</span></div>
     <p class="small muted" style="margin:6px 0 10px">${{ easy: "نصوص قصيرة (60 إلى 110 كلمة) بكلمات سهلة، ومعاني الكلمات الصعبة بالعربي فوق النص.", mid: "رسائل وإعلانات أطول، ونصوص أكاديمية قصيرة، وأسئلة استنتاج.", hard: "نصوص أكاديمية مثل الاختبار، وأسئلة المفردات والهدف و«ما عدا»." }[lv]}</p>
     <button class="btn ${open ? "pri" : "sec"}" data-rdgo="${lv}" ${open ? "" : "disabled"}>${ic("play")} تمرين مختلط (${LVA[lv]})</button>
     <div class="lsg">${Object.entries(RDTYPE).map(([t, [ar]]) => `<button data-rdgo="${lv}" data-t="${t}" ${open ? "" : "disabled"}><b>${ar}</b><span class="tiny">${cnt(lv, t)}</span></button>`).join("")}</div></div>`; };
  app.innerHTML = topbar("القراءة") + `<div class="screen"><a href="#practice" class="back">${ic("back")} التدريب</a>
   <div class="hero" style="--lvc:#F79009"><div class="lbl"><span class="pill">3 أنواع مثل اختبار 2026</span></div><h2 style="margin-top:12px">القراءة من السهل إلى الصعب</h2>
   <div class="lbl" style="margin-top:6px">التمرين المختلط: إكمال كلمات + نص يومي + نص أكاديمي. ${PASS}% تفتح الدرجة التالية.</div></div>
   ${["easy", "mid", "hard"].map(card).join("")}
   ${!rdOpen("mid") || !rdOpen("hard") ? `<button class="linkbtn small" id="rdskip" style="margin:10px auto;display:block">أعرف مستواي: افتح كل الدرجات</button>` : ""}</div>` + nav("practice");
  app.querySelectorAll("[data-rdgo]").forEach(b => b.onclick = () => startReadLad(b.dataset.rdgo, b.dataset.t));
  if ($("#rdskip")) $("#rdskip").onclick = () => { S.rdSkip = { mid: 1, hard: 1 }; save(); renderReadLad(); };
}

/* ---------------- AI assistant (Claude Haiku 5.5 via Supabase Edge Function) ---------------- */
const aiReady = () => !!(sb && user);
const aiNote = () => `<div class="note">${sb ? "سجّل الدخول لتستخدم المساعد." : "قارن إجابتك بالنموذج وقائمة التقييم في بطاقة المهمة، وصحّح أخطاءك في دفترك."}</div>`;
async function askAI(system, messages, max_tokens = 900) {
  const { data, error } = await sb.functions.invoke("ai", { body: { system, messages, max_tokens } });
  if (error) throw error;
  if (data && data.error) throw new Error(data.error.message || data.error);
  return (data.content || []).map(c => c.text || "").join("");
}
const EVAL_SYS = `You are an experienced TOEFL iBT (January 2026 format) rater and a kind teacher for an Arabic-speaking learner (target score 4.5 on the 1-6 scale).
Score the response on the official 0-5 task scale. Be honest and specific. Write all explanations in simple Arabic; keep English quotes from the text as they are.
Reply with JSON only, no other text: {"score": number 0-5 (halves allowed), "summary": "one Arabic sentence", "good": ["max 3 short Arabic points"], "fix": [{"wrong": "exact English phrase", "right": "corrected English", "why": "short Arabic reason"}] (max 5), "better": "an improved English version of the response, same ideas, same length range"}`;
const canEval = () => aiReady() || localAI;
async function evaluate(task, text, kind, onScore) {
  const box = $("#ai-box"), loc = localAI;
  box.innerHTML = `<div class="card" style="text-align:center">${ic("spark")} ${loc ? "Qwen على جهازك يقيّم إجابتك… (15 إلى 40 ثانية)" : "المساعد يقيّم إجابتك…"}</div>`;
  try {
    const um = `TASK TYPE: ${kind}\n${task}\n\nSTUDENT RESPONSE:\n${text}`;
    const out = loc ? await localChat([{ role: "system", content: EVAL_SYS }, { role: "user", content: um }], 1400, 0, true) : await askAI(EVAL_SYS, [{ role: "user", content: um }], 1400);
    const j = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    const sc = Math.max(0, Math.min(5, +j.score || 0));
    if (P && P.pk) pracMark(P.pk, Math.round(sc * 20)); if (onScore) onScore(sc);
    box.innerHTML = `<div class="card"><div class="row"><div class="burst" style="width:64px;height:64px;border-radius:20px;margin:0;background:${sc >= 4 ? "var(--ok)" : sc >= 3 ? "var(--warm)" : "var(--bad)"};font-size:22px;font-weight:600">${sc}</div><div><div class="tiny">الدرجة التقديرية من 5</div><b>${esc(j.summary || "")}</b></div></div>
      ${(j.good || []).map(g => `<div class="row small" style="margin-top:8px;color:var(--ok)">${ic("check")}<span style="color:var(--ink)">${esc(g)}</span></div>`).join("")}
      ${(j.fix || []).map(f => `<div class="mist"><div class="w en">${esc(f.wrong)}</div><div class="r en">${esc(f.right)}</div><div class="small muted">${esc(f.why)}</div></div>`).join("")}
      ${j.better ? `<div class="sec-h">نسخة محسّنة من إجابتك</div><div class="ex en" style="white-space:pre-wrap">${esc(j.better)}</div>` : ""}
      <p class="tiny">${loc ? "تقدير من Qwen على جهازك" : "تقدير من المساعد (Claude Haiku 5.5)"}، لا درجة رسمية.</p></div>`;
  } catch (e) { box.innerHTML = `<div class="note">تعذر التقييم الآن. تحقق من الاتصال، أو أن دالة المساعد مفعّلة. <button class="lk" id="retry">حاول مرة أخرى</button></div>`; $("#retry").onclick = () => evaluate(task, text, kind, onScore); }
}
const CHAT_SYS = `You are "مساعد التوفل", a friendly English and TOEFL iBT (2026 format, 1-6 scale) tutor inside the study website "Zero2Tofel" (based on the book "التوفل في أربعة أشهر"). The learner is an Arabic speaker preparing for a business PhD, target 4.5 in every section.
Answer in simple Arabic, short and clear. Use this format when explaining: one-line explanation, then "مثال:" with an English example and its Arabic meaning. Keep English words/sentences in English. If asked to correct English, show the corrected sentence and why. Do not invent official TOEFL rules; if unsure, say so.`;
let chatLog = [];
function openChat() {
  if (!aiReady()) probeLocalAI();
  startPlayer({ kind: "chat", steps: [{ t: "chat" }] });
}
Object.assign(STEP, {
  chatoff(s, pb, pf) { pb.innerHTML = `<div class="done-big"><div class="burst" style="background:var(--pri)">${ic("spark")}</div><div class="q">مساعد التوفل</div>${aiNote()}</div>`; footContinue(pf, "حسناً"); },
  chat(s, pb, pf) {
    const ctx = route === "rule" || route === "task" ? document.title : "";
    const draw = () => { pb.innerHTML = `<div class="kicker">${ic("spark")} مساعد التوفل · ${aiReady() ? "Claude Haiku 5.5" : localAI ? "نموذج محلي على جهازك" : "إجابات من الكتاب"}</div>${chatLog.length ? "" : `<div class="card"><b>اسألني أي شيء عن الإنجليزية أو التوفل.</b><div class="links" style="margin-top:10px">${["ما الفرق بين since و for؟", "صحّح: She don't like coffee", "كيف أبدأ إجابة المقابلة؟"].map(x => `<button class="lk sug">${x}</button>`).join("")}</div></div>`}
      ${chatLog.map(m => `<div class="${m.role === "user" ? "ex" : "card"}" style="${m.role === "user" ? "margin-inline-start:40px;background:var(--pri-soft);box-shadow:none" : ""};white-space:pre-wrap">${fmt(esc(m.content))}</div>`).join("")}<div id="typing"></div>`; pb.scrollTop = pb.scrollHeight; pb.querySelectorAll(".sug").forEach(b => b.onclick = () => send(b.textContent)); };
    const send = async q => {
      q = q.trim(); if (!q) return; chatLog.push({ role: "user", content: q }); draw(); $("#typing").innerHTML = `<div class="tiny">${ic("spark")} يكتب…</div>`;
      try { const a = aiReady() ? await askAI(CHAT_SYS, chatLog.slice(-10), 700) : await askLocal(q, chatLog.slice(-7, -1)); chatLog.push({ role: "assistant", content: a }); }
      catch (e) { chatLog.push({ role: "assistant", content: "تعذر الاتصال بالمساعد الآن. حاول مرة أخرى." }); }
      draw();
    };
    draw();
    pf.className = "p-foot"; pf.innerHTML = `<div class="row"><input class="inp" id="cq" placeholder="اكتب سؤالك" style="direction:rtl;text-align:right;font-size:16px;padding:13px"><button class="btn" id="cs" style="width:56px;flex:none" aria-label="إرسال">${ic("fwd")}</button></div>`;
    const go = () => { const v = $("#cq").value; $("#cq").value = ""; send(v); };
    $("#cs").onclick = go; $("#cq").onkeydown = e => { if (e.key === "Enter") go(); };
  },
});
document.addEventListener("click", e => { if (e.target.closest("#askbtn")) openChat(); });

/* ---------------- تعلم كيف تتعلم: جولة متحركة تفاعلية بصوت عربي ---------------- */
function arVoice() { try { const vs = speechSynthesis.getVoices().filter(v => /^ar/i.test(v.lang)); return vs.find(v => /ar[-_]SA/i.test(v.lang) && /Google|Natural|Neural/i.test(v.name)) || vs.find(v => /ar[-_]SA/i.test(v.lang)) || vs.find(v => /Google|Natural|Neural/i.test(v.name)) || vs[0] || null; } catch (e) { return null; } }
let arSeq = 0;
function speakOne(text, lang, rate) {
  const pc = playClip(lang, text, rate); if (pc) return pc.then(r => r === null ? speakOneTTS(text, lang) : r);
  return speakOneTTS(text, lang);
}
function speakOneTTS(text, lang) {
  return new Promise(res => {
    const rate = (S && S.rate) || 1;
    if (TTS) { TTS.speak(text, { language: lang, rate: lang === "en" ? Math.min(rate, 1) * 0.9 : rate, voice: (S && S.voice) || "airy" }).then(() => res(true), () => res(false)); return; }
    try {
      const v = lang === "ar" ? arVoice() : bestVoice(); if (!v) { res(null); return; }
      const u = new SpeechSynthesisUtterance(text); u.lang = v.lang; u.voice = v; u.rate = (lang === "ar" ? 0.9 : 0.85) * rate;
      u.onend = () => res(true); u.onerror = () => res(false);
      speechSynthesis.speak(u);
    } catch (e) { res(null); }
  });
}
/* النص العربي المشكّل، والإنجليزي بين { } يُنطق بصوت إنجليزي. SP: تقدّم النطق الفعلي (0–1) لمزامنة الكلمات والحركة */
let SP = null;
const spWeight = t => t.replace(/[\u064B-\u0652\s{}.,،:؛!?؟"'«»()-]/g, "").length || 1;
function speakProgress() {
  if (!SP) return null;
  const a = SP.el, cur = a && a.duration && isFinite(a.duration) ? Math.min(1, a.currentTime / a.duration) : 0;
  return (SP.before + SP.len * cur) / SP.tot;
}
async function speakAr(text, rate) {
  const my = ++arSeq;
  try { speechSynthesis.cancel(); } catch (e) {}
  const parts = text.split(/\{([^}]+)\}/).map((t, k) => [k % 2 ? "en" : "ar", t.trim()]).filter(x => x[1] && /[\p{L}\p{N}]/u.test(x[1]));
  const ws = parts.map(([, t]) => spWeight(t)), tot = ws.reduce((x, y) => x + y, 0);
  let r = true, before = 0;
  for (let k = 0; k < parts.length; k++) {
    const [lang, t] = parts[k];
    if (my !== arSeq) return false;
    if (parts[k + 1]) preloadClip(parts[k + 1][0], parts[k + 1][1]);
    const pc = playClip(lang, t, rate);
    SP = { tot, before, len: ws[k], el: pc ? curAudio : null };
    const x = pc ? await pc.then(v => v === null ? speakOneTTS(t, lang) : v) : await speakOneTTS(t, lang);
    before += ws[k];
    if (x === "blocked") { SP = null; return my === arSeq ? "blocked" : false; }
    if (x === null && lang === "ar") { SP = null; return null; }
    if (x === false) r = false;
  }
  if (my === arSeq) SP = null;
  return my === arSeq ? r : false;
}
function stopVoice() { arSeq++; SP = null; stopClip(); try { speechSynthesis.cancel(); } catch (e) {} try { if (TTS && TTS.stop) TTS.stop(); } catch (e) {} }
const TRATE = () => (S && S.trate) || 1;
const estDur = (t, rate = 1) => Math.max(3.5, t.replace(/[\u064B-\u0652{}]/g, "").length * 0.085 / rate + (t.match(/\{/g) || []).length * 0.6);

/* --- mini screens (same design as the site) --- */
const M = {
  top: (w = 30) => `<div class="p-top" style="padding:16px 18px 8px"><span class="x">${ic("x")}</span><div class="ptrack"><i style="width:${w}%"></i></div><span class="rate-pill" id="m-rate">${ic("timer")} 1×</span></div>`,
  nav: on => `<div class="nav" style="position:absolute;bottom:14px">${[["home", "home", "الرئيسية"], ["path", "path", "المسار"], ["practice", "target", "التدريب"], ["review", "review", "المراجعة"], ["profile", "user", "حسابي"]].map(([h, i, t]) => `<button class="${on === h ? "on" : ""}" id="m-nav-${h}">${ic(i)}${t}</button>`).join("")}</div>`,
  foot: (t, id = "m-next", cls = "") => `<div style="position:absolute;left:18px;right:18px;bottom:22px"><button class="btn ${cls}" id="${id}">${t}</button></div>`,
};
const SCENES = [
  { key: "welcome", title: "البداية", text: "مرحباً بك. اكتب بريدك الإلكتروني، مثل ahmad@mail.com، ثم اضغط تسجيل الدخول، ليُحفظ تقدمك على كل أجهزتك. أو اضغط: ابدأ دون حساب، فيُحفظ على هذا الجهاز فقط.",
    say: "مَرْحَبًا بِكَ. اُكْتُبْ بَرِيدَكَ الْإِلِكْتْرُونِيَّ، مِثْلَ هَذَا الْعُنْوَانِ، ثُمَّ اضْغَطْ: تَسْجِيلُ الدُّخُولِ، لِيُحْفَظَ تَقَدُّمُكَ عَلَى كُلِّ أَجْهِزَتِكَ. أَوِ اضْغَطْ: اِبْدَأْ دُونَ حِسَابٍ، فَيُحْفَظُ عَلَى هَذَا الْجِهَازِ فَقَطْ.",
    html: () => `<div class="auth" style="min-height:auto;padding:70px 22px 0"><div class="brand"><div class="logo hid" id="m-logo">4.5</div><h1 class="hid en" id="m-h" dir="ltr">Zero2Tofel</h1></div>
      <div class="card hid" id="m-card"><div class="field"><label>البريد الإلكتروني</label><input id="m-em" class="en" readonly></div><button class="btn" id="m-login">تسجيل الدخول</button></div>
      <button class="btn sec hid" id="m-local">ابدأ دون حساب (على هذا الجهاز)</button></div>`,
    acts: [[.02, "show", "#m-logo"], [.06, "show", "#m-h"], [.1, "show", "#m-card"], [.18, "type", "#m-em", "ahmad@mail.com"], [.48, "tap", "#m-login"], [.62, "show", "#m-local"], [.82, "tap", "#m-local"]] },
  { key: "home", title: "الصفحة الرئيسية", text: "في أعلى الصفحة الرئيسية درس اليوم. الرقم 01 من 112 يعني أنك في اليوم الأول من مئة واثني عشر يوماً، وعنوانه: الانطلاقة. وتحته عدد الكلمات التي تنتظر المراجعة، وعدد ما تعلمته من 730 كلمة. اضغط: ابدأ الدرس.",
    say: "فِي أَعْلَى الصَّفْحَةِ الرَّئِيسِيَّةِ دَرْسُ الْيَوْمِ. الرَّقْمُ وَاحِدٌ مِنْ مِئَةٍ وَاثْنَيْ عَشَرَ، يَعْنِي أَنَّكَ فِي الْيَوْمِ الْأَوَّلِ، وَعُنْوَانُهُ: الِانْطِلَاقَةُ. وَتَحْتَهُ عَدَدُ الْكَلِمَاتِ الَّتِي تَنْتَظِرُ الْمُرَاجَعَةَ، وَعَدَدُ مَا تَعَلَّمْتَهُ مِنْ سَبْعِمِئَةٍ وَثَلَاثِينَ كَلِمَةً. اِضْغَطْ: اِبْدَأِ الدَّرْسَ.",
    html: () => `<div class="top"><div><div class="hi">صباح الخير</div><h1>أهلاً بك</h1></div><div class="chips"><span class="chip fire">${ic("flame")} 3</span></div></div>
      <div class="screen"><div class="hero hid" id="m-hero" style="--lvc:var(--lv-a2)"><div class="lbl"><span class="pill">A2 · يعادل 2 – 2.5</span><span>الفصل 1</span></div><div class="big" id="m-num">01<small>من 112</small></div><h2>الانطلاقة: أدواتك واختبار تحديد المستوى</h2><div class="seg">${"<i></i>".repeat(8)}</div><button class="btn" id="m-start">ابدأ الدرس ${ic("fwd")}</button></div>
      <div class="bento"><div class="tile hid" id="m-t1" style="--c:#9B5DE5"><span class="ib">${ic("review")}</span><b>0</b><span>كلمة للمراجعة</span></div><div class="tile hid" id="m-t2" style="--c:#FF8A00"><span class="ib">${ic("layers")}</span><b>0</b><span>من 730 كلمة</span></div></div></div>${M.nav("home")}`,
    acts: [[.03, "show", "#m-hero"], [.12, "point", "#m-num"], [.5, "show", "#m-t1"], [.6, "show", "#m-t2"], [.9, "tap", "#m-start"]] },
  { key: "a1", title: "مراجعة A1 الاختيارية", text: "إذا كانت أساسياتك ضعيفة، ابدأ بمراجعة A1 الاختيارية: خمسة دروس قصيرة، مثل الدرس الأول: أفعال be، أي am وis وare. وفي آخر كل درس أسئلة قصيرة. وإذا كانت أساسياتك جيدة، تخطَّها وابدأ من اليوم الأول.",
    say: "إِذَا كَانَتْ أَسَاسِيَّاتُكَ ضَعِيفَةً، فَابْدَأْ بِمُرَاجَعَةِ الْمُسْتَوَى الْأَوَّلِ الِاخْتِيَارِيَّةِ: خَمْسَةُ دُرُوسٍ قَصِيرَةٍ، مِثْلُ الدَّرْسِ الْأَوَّلِ: أَفْعَالُ الْكَيْنُونَةِ: {am, is, are}. وَفِي آخِرِ كُلِّ دَرْسٍ أَسْئِلَةٌ قَصِيرَةٌ. وَإِذَا كَانَتْ أَسَاسِيَّاتُكَ جَيِّدَةً، فَتَخَطَّهَا، وَابْدَأْ مِنَ الْيَوْمِ الْأَوَّلِ.",
    html: () => `<div class="top"><h1>المسار</h1></div><div class="screen"><div class="lvtabs">${["A1", "A2", "B1", "B2", "B2+"].map((l, i) => `<span class="lvtab ${i === 0 ? "on" : ""}" style="--lvc:#64748B">${l}</span>`).join("")}</div><div class="hero" style="--lvc:#64748B"><div class="lbl"><span class="pill">اختياري: مراجعة قبل البدء</span></div><div class="big">A1</div><h2>5 دروس قصيرة</h2></div><div class="card list" style="margin-top:12px">${["أفعال be: am, is, are", "المضارع البسيط", "الماضي البسيط", "الأسماء والضمائر", "حروف الجر"].map((t, i) => `<div class="it hid" id="m-a${i}"><span class="badge">${i + 1}</span><span class="t"><b>${t}</b></span></div>`).join("")}</div></div>${M.nav("path")}`,
    acts: [0, 1, 2, 3, 4].map(i => [.12 + i * .05, "show", `#m-a${i}`]).concat([[.42, "tap", "#m-a0"]]) },
  { key: "intro", title: "هدف اليوم", text: "كل درس يبدأ بهدف اليوم. هنا الهدف: أن تعرف مستواك، وتتعلم أول 10 كلمات. وتحته توزيع الوقت: ربع ساعة للأدوات، ثم اختبار EF SET لتحديد المستوى، ثم الكلمات. اضغط: ابدأ.",
    say: "كُلُّ دَرْسٍ يَبْدَأُ بِهَدَفِ الْيَوْمِ. هُنَا الْهَدَفُ: أَنْ تَعْرِفَ مُسْتَوَاكَ، وَتَتَعَلَّمَ أَوَّلَ عَشْرِ كَلِمَاتٍ. وَتَحْتَهُ تَوْزِيعُ الْوَقْتِ: رُبْعُ سَاعَةٍ لِلْأَدَوَاتِ، ثُمَّ اخْتِبَارُ تَحْدِيدِ الْمُسْتَوَى، ثُمَّ الْكَلِمَاتُ. اِضْغَطْ: اِبْدَأْ.",
    html: () => M.top(4) + `<div class="p-body"><div class="kicker">المستوى A2 · الفصل 1 · يومك 1</div><div class="q">الانطلاقة: أدواتك واختبار تحديد المستوى</div><p class="hid" id="m-goal"><b>هدف اليوم:</b> أن تعرف مستواك العام، وتتعلم أول 10 كلمات.</p>
      <div class="blocks"><div class="blk hid" id="m-b1"><span>0:00–0:15</span><span>تجهيز الأدوات</span></div><div class="blk hid" id="m-b2"><span>0:15–1:10</span><span>اختبار EF SET</span></div><div class="blk hid" id="m-b3"><span>1:10–2:00</span><span>أول 10 كلمات</span></div></div></div>` + M.foot("ابدأ"),
    acts: [[.08, "show", "#m-goal"], [.52, "show", "#m-b1"], [.62, "show", "#m-b2"], [.74, "show", "#m-b3"], [.92, "tap", "#m-next"]] },
  { key: "word", title: "الكلمات الجديدة", text: "هذه كلمة prepare، وهي فعل معناه: يحضّر أو يستعد. اضغط زر الصوت لتسمع نطقها. ثم اقرأ الأمثلة. الأول: I need four months to prepare for the TOEFL، أي: أحتاج أربعة أشهر للاستعداد للتوفل. والثاني: حضّرت التقرير للاجتماع. والثالث: أمي تحضّر العشاء. ثم اضغط: فهمت.",
    say: "هَذِهِ كَلِمَةُ {prepare}، وَهِيَ فِعْلٌ مَعْنَاهُ: يُحَضِّرُ، أَوْ يَسْتَعِدُّ. اِضْغَطْ زِرَّ الصَّوْتِ، لِتَسْمَعَ نُطْقَهَا. ثُمَّ اقْرَأِ الْأَمْثِلَةَ. الْأَوَّلُ: {I need four months to prepare for the TOEFL.} أَيْ: أَحْتَاجُ أَرْبَعَةَ أَشْهُرٍ، لِلِاسْتِعْدَادِ لِلتُّوفِلِ. وَالثَّانِي: حَضَّرَتِ التَّقْرِيرَ لِلِاجْتِمَاعِ. وَالثَّالِثُ: أُمِّي تُحَضِّرُ الْعَشَاءَ. ثُمَّ اضْغَطْ: فَهِمْتُ.",
    html: () => M.top(12) + `<div class="p-body"><div class="kicker">كلمة جديدة · 1 من 730</div><div class="wcard hid" id="m-card" style="margin-top:12px"><div class="w en">prepare</div><span class="pos">فعل</span><div class="ar">يحضّر، يستعد</div><div style="margin-top:14px;position:relative;display:inline-block"><button class="spk" id="m-spk">${ic("vol")}</button><span class="m-waves" id="m-waves"></span></div></div>
      ${[["I need four months to prepare for the TOEFL.", "أحتاج أربعة أشهر للاستعداد للتوفل."], ["She prepared the report for the meeting.", "حضّرت التقرير للاجتماع."], ["My mother is preparing dinner.", "أمي تحضّر العشاء."]].map((e, i) => `<div class="ex hid" id="m-e${i}"><div class="e en">${e[0]}</div><div class="a">${e[1]}</div></div>`).join("")}</div>` + M.foot("فهمت"),
    acts: [[.02, "show", "#m-card"], [.2, "tap", "#m-spk", () => $("#m-waves").classList.add("on")], [.32, "show", "#m-e0"], [.64, "show", "#m-e1"], [.76, "show", "#m-e2"], [.93, "tap", "#m-next"]] },
  { key: "speed", title: "سرعة النطق", text: "النطق هنا بالسرعة العادية 1×. اضغط زر السرعة في الأعلى فيصبح 0.75×، أي أبطأ. واضغطه مرة أخرى فيصبح 1.25×، أي أسرع.",
    say: "النُّطْقُ هُنَا بِالسُّرْعَةِ الْعَادِيَّةِ. اِضْغَطْ زِرَّ السُّرْعَةِ فِي الْأَعْلَى، فَيُصْبِحَ أَبْطَأَ قَلِيلًا. وَاضْغَطْهُ مَرَّةً أُخْرَى، فَيُصْبِحَ أَسْرَعَ قَلِيلًا.",
    html: () => M.top(12) + `<div class="p-body"><div class="wcard" style="margin-top:12px"><div class="w en">prepare</div><div class="ar">يحضّر، يستعد</div></div></div>`,
    acts: [[.25, "tap", "#m-rate", () => { const r = $("#m-rate"); r.innerHTML = ic("timer") + " 0.75×"; r.classList.add("on"); }], [.7, "tap", "#m-rate", () => { $("#m-rate").innerHTML = ic("timer") + " 1.25×"; }]] },
  { key: "quiz", title: "أسئلة سريعة", text: "بعد كل خمس كلمات أسئلة قصيرة. هنا السؤال: ما معنى recommend؟ والخيارات: يشترك، يوصي، غرامة. نختار يوصي، ثم نضغط تحقق، فيظهر بالأخضر: أحسنت. ولو أخطأت، يظهر بالأحمر مع الجواب الصحيح.",
    say: "بَعْدَ كُلِّ خَمْسِ كَلِمَاتٍ، أَسْئِلَةٌ قَصِيرَةٌ. هُنَا السُّؤَالُ: مَا مَعْنَى {recommend}؟ وَالْخِيَارَاتُ: يَشْتَرِكُ، يُوصِي، غَرَامَةٌ. نَخْتَارُ: يُوصِي، ثُمَّ نَضْغَطُ: تَحَقَّقْ، فَيَظْهَرُ بِالْأَخْضَرِ: أَحْسَنْتَ. وَلَوْ أَخْطَأْتَ، يَظْهَرُ بِالْأَحْمَرِ مَعَ الْجَوَابِ الصَّحِيحِ.",
    html: () => M.top(30) + `<div class="p-body"><div class="kicker">ما معنى الكلمة؟</div><div class="q en" style="font-size:30px">recommend</div><div class="opts">${["يشترك", "يوصي", "غرامة"].map((o, i) => `<button class="opt hid" id="m-o${i}"><span class="k">${"ABC"[i]}</span><span>${o}</span></button>`).join("")}</div></div>
      <div class="p-foot" id="m-foot" style="position:absolute;left:0;right:0;bottom:4px"><button class="btn" id="m-ck">تحقق</button></div>`,
    acts: [[.25, "show", "#m-o0"], [.3, "show", "#m-o1"], [.35, "show", "#m-o2"], [.5, "tap", "#m-o1", () => $("#m-o1").classList.add("sel")], [.62, "tap", "#m-ck", () => { $("#m-o1").classList.replace("sel", "right"); $("#m-foot").innerHTML = `<div class="sheet ok"><div class="fb ok"><span class="ic">${ic("check")}</span><div>أحسنت!<small><span class="en">recommend</span> = يوصي</small></div></div><button class="btn ok">متابعة</button></div>`; }]] },
  { key: "rule", title: "قاعدة اليوم", text: "ثم قاعدة اليوم. هنا: المضارع البسيط للعادات، مثل I work every day، والمستمر لما يحدث الآن، مثل I am working now. ثم جدول يقارن بينهما. ثم خطأ شائع بالأحمر: She work every day، وتصحيحه بالأخضر: She works every day، لأن الفعل مع She يأخذ s.",
    say: "ثُمَّ قَاعِدَةُ الْيَوْمِ. هُنَا: الْمُضَارِعُ الْبَسِيطُ لِلْعَادَاتِ، مِثْلُ: {I work every day.} وَالْمُسْتَمِرُّ لِمَا يَحْدُثُ الْآنَ، مِثْلُ: {I am working now.} ثُمَّ جَدْوَلٌ يُقَارِنُ بَيْنَهُمَا. ثُمَّ خَطَأٌ شَائِعٌ بِالْأَحْمَرِ، وَتَصْحِيحُهُ بِالْأَخْضَرِ: {She works every day.} لِأَنَّ الْفِعْلَ مَعَ الْمُفْرَدِ الْغَائِبِ، يَأْخُذُ حَرْفَ {s}.",
    html: () => M.top(45) + `<div class="p-body"><div class="kicker">قاعدة اليوم</div><div class="q">المضارع البسيط والمستمر</div><p class="hid" id="m-idea">المضارع البسيط للعادات: <span class="en">I work every day</span>. والمستمر لما يحدث الآن: <span class="en">I am working now</span>.</p>
      <table class="tbl hid" id="m-tbl"><tr><th>الزمن</th><th>مثال</th></tr><tr><td>البسيط</td><td class="en">She works in a bank.</td></tr><tr><td>المستمر</td><td class="en">She is working now.</td></tr></table>
      <div class="mist hid" id="m-mist"><div class="w en">She work every day.</div><div class="r en">She works every day.</div></div></div>` + M.foot("متابعة"),
    acts: [[.08, "show", "#m-idea"], [.5, "show", "#m-tbl"], [.66, "show", "#m-mist"], [.95, "tap", "#m-next"]] },
  { key: "bas", title: "تمارين القاعدة", text: "بعد الشرح تأتي التمارين. هنا كلمات مخلوطة، نضغطها بالترتيب الصحيح فتصبح: I study English every morning، أي: أدرس الإنجليزية كل صباح. ثم نضغط تحقق.",
    say: "بَعْدَ الشَّرْحِ تَأْتِي التَّمَارِينُ. هُنَا كَلِمَاتٌ مَخْلُوطَةٌ، نَضْغَطُهَا بِالتَّرْتِيبِ الصَّحِيحِ، فَتُصْبِحُ: {I study English every morning.} أَيْ: أَدْرُسُ الْإِنْجِلِيزِيَّةَ كُلَّ صَبَاحٍ. ثُمَّ نَضْغَطُ: تَحَقَّقْ.",
    html: () => M.top(60) + `<div class="p-body"><div class="kicker">رتّب الكلمات لتكوّن جملة</div><div class="bank ans" id="m-ans" dir="ltr"></div><div class="bank" id="m-bank" dir="ltr">${["morning", "every", "study", "I", "English"].map((t, i) => `<button class="tok" id="m-k${i}">${t}</button>`).join("")}</div></div>` + M.foot("تحقق", "m-ck"),
    acts: (() => { const ord = [3, 2, 4, 1, 0]; return ord.map((k, j) => [.2 + j * .12, "tap", `#m-k${k}`, () => { const b = $(`#m-k${k}`); $("#m-ans").insertAdjacentHTML("beforeend", `<span class="tok">${b.textContent}</span>`); b.classList.add("used"); }]).concat([[.86, "tap", "#m-ck"]]); })() },
  { key: "task", title: "مهام الخطة", text: "في آخر الدرس مهام الخطة من الكتاب. هنا مهمة: تجهيز مكانك وأدواتك، وفيها ثلاث خطوات: جهّز سماعة ودفتراً، وحدّد يوم بدايتك، وافتح اختبار EF SET. علّم كل خطوة بعد أن تنجزها، وشغّل المؤقت: 15 دقيقة.",
    say: "فِي آخِرِ الدَّرْسِ، مَهَامُّ الْخُطَّةِ مِنَ الْكِتَابِ. هُنَا مُهِمَّةُ: تَجْهِيزِ مَكَانِكَ وَأَدَوَاتِكَ، وَفِيهَا ثَلَاثُ خُطُوَاتٍ: جَهِّزْ سَمَّاعَةً وَدَفْتَرًا، وَحَدِّدْ يَوْمَ بِدَايَتِكَ، وَافْتَحِ اخْتِبَارَ تَحْدِيدِ الْمُسْتَوَى. ضَعْ عَلَامَةً عَلَى كُلِّ خُطْوَةٍ بَعْدَ أَنْ تُنْجِزَهَا، وَشَغِّلِ الْمُؤَقِّتَ: رُبْعَ سَاعَةٍ.",
    html: () => M.top(85) + `<div class="p-body"><div class="kicker">مهمة من الخطة · 1 من 3</div><div class="q">تجهيز مكانك وأدواتك</div><div class="task-steps">${["جهّز سماعة ودفتراً لسجل الأخطاء.", "حدّد يوم بدايتك.", "افتح اختبار EF SET."].map((x, k) => `<div class="step"><span class="cbx" id="m-c${k}">${ic("check")}</span><span>${x}</span></div>`).join("")}</div>
      <div class="timer"><button class="btn sec sm" id="m-tm">${ic("play")} مؤقت 15 دقيقة</button><b id="m-tv"></b></div></div>` + M.foot("أنجزت المهمة"),
    acts: [[.4, "tap", "#m-c0", () => $("#m-c0").classList.add("on")], [.5, "tap", "#m-c1", () => $("#m-c1").classList.add("on")], [.62, "tap", "#m-c2", () => $("#m-c2").classList.add("on")], [.85, "tap", "#m-tm", () => { let s = 900; const tv = $("#m-tv"); const h = setInterval(() => { if (!document.body.contains(tv)) return clearInterval(h); s--; tv.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 120); }], [.95, "tap", "#m-next"]] },
  { key: "done", title: "أهم عادة يومية", text: "عندما تنهي الدرس ترى نتيجتك: الدقة 92%، و30 نقطة، ويوم واحد متتالٍ. ثم اضغط: راجع ما تعلمته الآن. هذه المراجعة القصيرة هي أهم عادة يومية.",
    say: "عِنْدَمَا تُنْهِي الدَّرْسَ، تَرَى نَتِيجَتَكَ: الدِّقَّةُ اثْنَانِ وَتِسْعُونَ بِالْمِئَةِ، وَثَلَاثُونَ نُقْطَةً، وَيَوْمٌ مُتَتَالٍ. ثُمَّ اضْغَطْ: رَاجِعْ مَا تَعَلَّمْتَهُ الْآنَ. هَذِهِ الْمُرَاجَعَةُ الْقَصِيرَةُ، هِيَ أَهَمُّ عَادَةٍ يَوْمِيَّةٍ.",
    html: () => M.top(100) + `<div class="p-body"><div class="done-big"><div class="burst hid" id="m-burst">${ic("check")}</div><div class="q">أنهيت اليوم 1!</div><div class="stat3"><div><b>92%</b><span class="tiny">الدقة</span></div><div><b>+30</b><span class="tiny">نقاط</span></div><div><b style="color:var(--warm)">1</b><span class="tiny">أيام متتالية</span></div></div></div></div>
      <div style="position:absolute;left:18px;right:18px;bottom:22px"><button class="btn sec" id="m-rc" style="margin-bottom:10px">${ic("spark")} راجع ما تعلمته الآن</button><button class="btn">متابعة</button></div>`,
    acts: [[.03, "show", "#m-burst"], [.72, "tap", "#m-rc"]] },
  { key: "recap", title: "مراجعة اليوم", text: "في مراجعة اليوم ترى المعنى العربي: يحضّر، يستعد، وتتذكر الكلمة الإنجليزية. نختار prepare، ثم تحقق، فيظهر: ممتاز. والأسئلة التي أخطأت فيها اليوم تعود إليك حتى تثبت.",
    say: "فِي مُرَاجَعَةِ الْيَوْمِ، تَرَى الْمَعْنَى الْعَرَبِيَّ: يُحَضِّرُ، يَسْتَعِدُّ، وَتَتَذَكَّرُ الْكَلِمَةَ الْإِنْجِلِيزِيَّةَ. نَخْتَارُ: {prepare}، ثُمَّ: تَحَقَّقْ، فَيَظْهَرُ: مُمْتَازٌ. وَالْأَسْئِلَةُ الَّتِي أَخْطَأْتَ فِيهَا الْيَوْمَ، تَعُودُ إِلَيْكَ حَتَّى تَثْبُتَ.",
    html: () => M.top(40) + `<div class="p-body"><div class="kicker">تذكّر الكلمة بالإنجليزية</div><div class="q" style="font-size:28px">يحضّر، يستعد</div><div class="opts">${["enroll", "prepare", "delegate"].map((o, i) => `<button class="opt" id="m-o${i}"><span class="k">${"ABC"[i]}</span><span class="en">${o}</span></button>`).join("")}</div></div>
      <div class="p-foot" id="m-foot" style="position:absolute;left:0;right:0;bottom:4px"><button class="btn" id="m-ck">تحقق</button></div>`,
    acts: [[.42, "tap", "#m-o1", () => $("#m-o1").classList.add("sel")], [.56, "tap", "#m-ck", () => { $("#m-o1").classList.replace("sel", "right"); $("#m-foot").innerHTML = `<div class="sheet ok"><div class="fb ok"><span class="ic">${ic("check")}</span><div>ممتاز!</div></div><button class="btn ok">متابعة</button></div>`; }]] },
  { key: "path", title: "المسار والمستويات", text: "في المسار ترى مستواك. هنا A2، ويعادل 2 إلى 2.5 في التوفل. والفصل 1: الأسبوع التشخيصي، فيه سبعة دروس. كلما أنهيت درساً صار أخضر، وفي آخره كأس: اختبار قصير يفتح الفصل التالي.",
    say: "فِي الْمَسَارِ تَرَى مُسْتَوَاكَ. هُنَا الْمُسْتَوَى الْأَسَاسِيُّ، وَيُعَادِلُ دَرَجَتَيْنِ إِلَى دَرَجَتَيْنِ وَنِصْفٍ فِي التُّوفِلِ. وَالْفَصْلُ الْأَوَّلُ: الْأُسْبُوعُ التَّشْخِيصِيُّ، فِيهِ سَبْعَةُ دُرُوسٍ. كُلَّمَا أَنْهَيْتَ دَرْسًا صَارَ أَخْضَرَ، وَفِي آخِرِهِ كَأْسٌ: اِخْتِبَارٌ قَصِيرٌ، يَفْتَحُ الْفَصْلَ التَّالِيَ.",
    html: () => `<div class="top"><h1>المسار</h1></div><div class="screen" style="--lvc:var(--lv-a2)"><div class="lvtabs">${["A1", "A2", "B1", "B2", "B2+"].map((l, i) => `<span class="lvtab ${i === 1 ? "on" : ""}" style="--lvc:var(--lv-a2)">${l}</span>`).join("")}</div>
      <div class="hero lvhero" style="--lvc:var(--lv-a2)"><div class="lbl"><span class="pill">يعادل 2 – 2.5 في التوفل</span></div><div class="big">A2</div><h2>الأساس</h2></div>
      <div class="chap cur" style="margin-top:12px"><div class="tiny">الفصل 1</div><h3>الأسبوع التشخيصي</h3><div class="nodes">${[1, 2, 3, 4, 5, 6, 7].map(n => `<span class="node" id="m-n${n}">${n}</span>`).join("")}<span class="node" id="m-n8">${ic("trophy")}</span></div></div></div>${M.nav("path")}`,
    acts: [1, 2, 3, 4, 5, 6, 7].map(n => [.42 + n * .045, "cls", `#m-n${n}`, "done"]).concat([[.86, "tap", "#m-n8", () => $("#m-n8").classList.add("done")]]) },
  { key: "practice", title: "التدريب وبطاقة الاستراتيجية", text: "في التدريب مهام الاختبار الاثنتا عشرة. هنا قسم الكتابة: ترتيب الجمل، وكتابة الإيميل، والنقاش الأكاديمي. نفتح كتابة الإيميل، فتظهر بطاقة الاستراتيجية: اقرأ الموقف دقيقة، واكتب خمس دقائق، وراجع دقيقة. وأول مرة تفتح أي تمرين، يظهر لك شرح سريع له.",
    say: "فِي التَّدْرِيبِ، مَهَامُّ الِاخْتِبَارِ الِاثْنَتَا عَشْرَةَ. هُنَا قِسْمُ الْكِتَابَةِ: تَرْتِيبُ الْجُمَلِ، وَكِتَابَةُ الْإِيمِيلِ، وَالنِّقَاشُ الْأَكَادِيمِيُّ. نَفْتَحُ كِتَابَةَ الْإِيمِيلِ، فَتَظْهَرُ بِطَاقَةُ الِاسْتِرَاتِيجِيَّةِ: اِقْرَأِ الْمَوْقِفَ دَقِيقَةً، وَاكْتُبْ خَمْسَ دَقَائِقَ، وَرَاجِعْ دَقِيقَةً. وَأَوَّلَ مَرَّةٍ تَفْتَحُ أَيَّ تَمْرِينٍ، يَظْهَرُ لَكَ شَرْحٌ سَرِيعٌ لَهُ.",
    html: () => `<div class="top"><h1>التدريب</h1></div><div class="screen"><div class="sec-h">الكتابة</div><div class="card list">${[["ترتيب الجمل", "Build a Sentence"], ["كتابة الإيميل", "Write an Email"], ["النقاش الأكاديمي", "Academic Discussion"]].map(([a, b], i) => `<div class="it hid" id="m-i${i}"><span class="ib2" style="--c:#9B5DE5">${ic("edit")}</span><span class="t"><b>${a}</b><br><span class="tiny en">${b}</span></span>${ic("chev")}</div>`).join("")}</div>
      <div class="card hid" id="m-cardS"><div class="kicker">بطاقة الاستراتيجية</div><div class="task-steps" style="box-shadow:none;padding:0">${["اقرأ الموقف والنقاط: دقيقة", "اكتب الإيميل: 5 دقائق", "راجع الأخطاء: دقيقة"].map(x => `<div class="step"><span class="cbx on" style="background:var(--pri)">${ic("check")}</span><span>${x}</span></div>`).join("")}</div></div></div>${M.nav("practice")}`,
    acts: [[.05, "show", "#m-i0"], [.1, "show", "#m-i1"], [.15, "show", "#m-i2"], [.42, "tap", "#m-i1"], [.52, "show", "#m-cardS"]] },
  { key: "write", title: "الكتابة", text: "في كتابة الإيميل يبدأ المؤقت من 7 دقائق. اضغط عبارة جاهزة مثل Dear Professor فتُضاف، ثم أكمل: I am writing to ask about the deadline، أي: أكتب لأسأل عن موعد التسليم. وفي النهاية يقيّمك المساعد، هنا 4 من 5.",
    say: "فِي كِتَابَةِ الْإِيمِيلِ، يَبْدَأُ الْمُؤَقِّتُ مِنْ سَبْعِ دَقَائِقَ. اِضْغَطْ عِبَارَةً جَاهِزَةً، مِثْلَ: {Dear Professor}، فَتُضَافُ، ثُمَّ أَكْمِلْ: {I am writing to ask about the deadline.} أَيْ: أَكْتُبُ لِأَسْأَلَ عَنْ مَوْعِدِ التَّسْلِيمِ. وَفِي النِّهَايَةِ يُقَيِّمُكَ الْمُسَاعِدُ، هُنَا: أَرْبَعَةٌ مِنْ خَمْسَةٍ.",
    html: () => M.top(50) + `<div class="p-body"><div class="row" style="justify-content:space-between"><span class="kicker">اكتب إيميلاً · 7 دقائق</span><span class="chip">${ic("timer")} <b id="m-clk">7:00</b></span></div>
      <div class="inp en" id="m-ed" style="min-height:150px;margin-top:10px;white-space:pre-wrap;font-size:15px"></div><div class="tiny" id="m-wc" style="margin:6px 2px">0 كلمة</div>
      <div class="links"><span class="lk en" id="m-chip">Dear Professor ___,</span><span class="lk en">Could you please</span><span class="lk en">Best regards,</span></div>
      <div class="card hid" id="m-ev" style="margin-top:12px"><div class="row"><div class="burst" style="width:48px;height:48px;border-radius:16px;margin:0;font-size:20px;font-weight:600">4</div><b>تقييم المساعد: 4 من 5</b></div></div></div>`,
    acts: [[.05, "tick", "#m-clk"], [.25, "tap", "#m-chip", () => { $("#m-ed").textContent = "Dear Professor Lee,\n"; }], [.36, "type", "#m-ed", "I am writing to ask about the deadline for the final report.", true], [.86, "show", "#m-ev"]] },
  { key: "listen", title: "الاستماع والمحادثة", text: "في الاستماع تسمع جملة وتكتبها، مثل: The class starts at nine، أي: يبدأ الصف الساعة التاسعة. والموقع يظلل الكلمة التي فاتتك. وفي الترديد تعيد الجملة بصوتك بالميكروفون، فيقارن الموقع ما قلته، ويعطيك النسبة.",
    say: "فِي الِاسْتِمَاعِ، تَسْمَعُ جُمْلَةً وَتَكْتُبُهَا، مِثْلُ: {The class starts at nine.} أَيْ: يَبْدَأُ الصَّفُّ السَّاعَةَ التَّاسِعَةَ. وَالْمَوْقِعُ يُظَلِّلُ الْكَلِمَةَ الَّتِي فَاتَتْكَ. وَفِي التَّرْدِيدِ، تُعِيدُ الْجُمْلَةَ بِصَوْتِكَ بِالْمِيكْرُوفُونِ، فَيُقَارِنُ الْمَوْقِعُ مَا قُلْتَهُ، وَيُعْطِيكَ النِّسْبَةَ.",
    html: () => M.top(40) + `<div class="p-body"><div class="kicker">اسمع واكتب</div><div style="text-align:center;margin:12px 0;position:relative"><button class="spk" id="m-spk" style="width:64px;height:64px">${ic("vol")}</button></div><div class="inp en" id="m-ed" dir="ltr" style="min-height:52px;font-size:16px"></div><div class="card hid" id="m-res" dir="ltr" style="font-size:16px">The class <b style="background:var(--bad-soft);color:var(--bad);padding:0 4px;border-radius:6px">starts</b> at nine.</div><div style="text-align:center;margin-top:14px;position:relative"><button class="spk" id="m-mic" style="width:64px;height:64px;background:var(--bad)">${ic("mic")}</button><span class="m-waves" id="m-waves" style="inset:auto;left:calc(50% - 38px);top:-6px;width:76px;height:76px"></span></div><div class="card hid" id="m-pc" style="margin-top:10px;text-align:center"><b style="color:var(--ok)">100%</b> قلتها كاملة</div></div>`,
    acts: [[.06, "tap", "#m-spk"], [.14, "type", "#m-ed", "The class start at nine."], [.38, "show", "#m-res"], [.62, "tap", "#m-mic", () => $("#m-waves").classList.add("on")], [.88, "show", "#m-pc"]] },
  { key: "grammar", title: "القواعد", text: "في صفحة التدريب تجد القواعد: إحدى وثلاثون قاعدة مرتبة حسب المستوى. افتح أي قاعدة، مثل: المضارع البسيط والمستمر، لتقرأ شرحها وأمثلتها، وتحل تمارينها متى أردت.",
    say: "فِي صَفْحَةِ التَّدْرِيبِ تَجِدُ الْقَوَاعِدَ: إِحْدَى وَثَلَاثُونَ قَاعِدَةً، مُرَتَّبَةً حَسَبَ الْمُسْتَوَى. اِفْتَحْ أَيَّ قَاعِدَةٍ، مِثْلَ: الْمُضَارِعِ الْبَسِيطِ وَالْمُسْتَمِرِّ، لِتَقْرَأَ شَرْحَهَا وَأَمْثِلَتَهَا، وَتَحُلَّ تَمَارِينَهَا مَتَى أَرَدْتَ.",
    html: () => `<div class="top"><h1>القواعد</h1></div><div class="screen"><div class="sec-h">المستوى A2 · الأساس</div><div class="card list">${["المضارع البسيط والمستمر", "الماضي البسيط", "أدوات التعريف والتنكير", "حروف الجر للزمان والمكان"].map((t, i) => `<div class="it hid" id="m-g${i}"><span class="ib2" style="--c:#5B5BF6">${ic("text")}</span><span class="t"><b>${t}</b><br><span class="tiny">اليوم ${[3, 5, 9, 12][i]}</span></span>${ic("chev")}</div>`).join("")}</div></div>${M.nav("practice")}`,
    acts: [[.1, "show", "#m-g0"], [.15, "show", "#m-g1"], [.2, "show", "#m-g2"], [.25, "show", "#m-g3"], [.62, "tap", "#m-g0"]] },
  { key: "review", title: "المراجعة الذكية", text: "في المراجعة الذكية هنا 14 كلمة حان وقت مراجعتها، لأن الكلمة تعود إليك قبل أن تنساها. وتحتها ألعاب: أكمل الجملة، ووصّل الكلمة بعكسها، وتحدي 60 ثانية. راجع كل يوم ولو دقائق قليلة.",
    say: "فِي الْمُرَاجَعَةِ الذَّكِيَّةِ، هُنَا أَرْبَعَ عَشْرَةَ كَلِمَةً حَانَ وَقْتُ مُرَاجَعَتِهَا، لِأَنَّ الْكَلِمَةَ تَعُودُ إِلَيْكَ قَبْلَ أَنْ تَنْسَاهَا. وَتَحْتَهَا أَلْعَابٌ: أَكْمِلِ الْجُمْلَةَ، وَوَصِّلِ الْكَلِمَةَ بِعَكْسِهَا، وَتَحَدِّي السِّتِّينَ ثَانِيَةً. رَاجِعْ كُلَّ يَوْمٍ، وَلَوْ دَقَائِقَ قَلِيلَةً.",
    html: () => `<div class="top"><h1>المراجعة</h1></div><div class="screen"><div class="hero" style="--lvc:#9B5DE5"><div class="lbl"><span class="pill">المراجعة الذكية</span></div><div class="big"><span id="m-cnt">0</span><small>كلمة الآن</small></div><button class="btn" id="m-srs">ابدأ المراجعة</button></div>
      <div class="card list" style="margin-top:12px">${[["edit", "أكمل الجملة"], ["link", "وصّل الكلمة بعكسها"], ["bolt", "تحدي 60 ثانية"]].map(([i, t]) => `<div class="it"><span class="ib2" style="--c:#FF8A00">${ic(i)}</span><span class="t"><b>${t}</b></span></div>`).join("")}</div></div>${M.nav("review")}`,
    acts: [[.05, "count", "#m-cnt", 14], [.88, "tap", "#m-srs"]] },
  { key: "games", title: "ألعاب المراجعة", text: "تحت المراجعة الذكية ثلاث ألعاب من كلماتك. أكمل الجملة: تختار الكلمة الناقصة. ووصّل الكلمة بعكسها: مثل increase أي يزيد، وعكسها decrease أي ينقص. وتحدي 60 ثانية: أكبر عدد من المعاني الصحيحة قبل انتهاء الوقت.",
    say: "تَحْتَ الْمُرَاجَعَةِ الذَّكِيَّةِ، ثَلَاثُ أَلْعَابٍ مِنْ كَلِمَاتِكَ. أَكْمِلِ الْجُمْلَةَ: تَخْتَارُ الْكَلِمَةَ النَّاقِصَةَ. وَوَصِّلِ الْكَلِمَةَ بِعَكْسِهَا: مِثْلُ {increase}، أَيْ: يَزِيدُ، وَعَكْسُهَا {decrease}، أَيْ: يَنْقُصُ. وَتَحَدِّي السِّتِّينَ ثَانِيَةً: أَكْبَرُ عَدَدٍ مِنَ الْمَعَانِي الصَّحِيحَةِ، قَبْلَ انْتِهَاءِ الْوَقْتِ.",
    html: () => M.top(50) + `<div class="p-body"><div class="kicker">وصّل كل كلمة بعكسها</div><div class="match">${[["increase", "ancient"], ["modern", "decrease"], ["accept", "reject"]].map(([a, b], i) => `<button class="opt en" id="m-l${i}">${a}</button><button class="opt en" id="m-r${i}">${b}</button>`).join("")}</div><div class="row" style="justify-content:space-between;margin-top:22px"><span class="chip hid" id="m-tm">${ic("timer")} <b>60</b></span><span class="chip hid" id="m-ok">${ic("check")} 0</span></div></div>`,
    acts: [[.42, "tap", "#m-l0", () => $("#m-l0").classList.add("sel")], [.5, "tap", "#m-r1", () => ["#m-l0", "#m-r1"].forEach(x => { $(x).classList.remove("sel"); $(x).classList.add("right", "gone"); })], [.72, "show", "#m-tm"], [.74, "show", "#m-ok"]] },
  { key: "words", title: "قائمة الكلمات", text: "وفي المراجعة زر: كل الكلمات. فيه كلمات الكتاب السبعمئة والثلاثون. ابحث بالإنجليزية أو بالعربية، مثل: prepare، فتظهر الكلمة ومعناها، والأخضر يعني أنك تعلمتها.",
    say: "وَفِي الْمُرَاجَعَةِ زِرُّ: كُلُّ الْكَلِمَاتِ. فِيهِ كَلِمَاتُ الْكِتَابِ السَّبْعُمِئَةِ وَالثَّلَاثُونَ. اِبْحَثْ بِالْإِنْجِلِيزِيَّةِ أَوْ بِالْعَرَبِيَّةِ، مِثْلَ: {prepare}، فَتَظْهَرُ الْكَلِمَةُ وَمَعْنَاهَا، وَالْأَخْضَرُ يَعْنِي أَنَّكَ تَعَلَّمْتَهَا.",
    html: () => `<div class="top"><h1>الكلمات</h1></div><div class="screen"><div class="search en" id="m-s" dir="ltr" style="min-height:46px;padding:12px 14px"></div><div class="small muted" style="margin:8px 2px">تعلمت 120 من 730</div><div class="card list hid" id="m-res"><div class="it"><span class="badge" style="background:var(--ok-soft);color:var(--ok)">1</span><div class="t"><b class="en">prepare</b><br><span class="tiny">يحضّر، يستعد</span></div></div><div class="it"><span class="badge" style="background:var(--ok-soft);color:var(--ok)">214</span><div class="t"><b class="en">preparation</b><br><span class="tiny">تحضير، استعداد</span></div></div></div></div>`,
    acts: [[.42, "type", "#m-s", "prepare"], [.58, "show", "#m-res"]] },
  { key: "scores1", title: "نتائجي: درجة الاختبار", text: "في الكتاب سبعة اختبارات كاملة، أولها في اليوم الثاني. بعد كل اختبار افتح نتائجي، واختر درجة كل قسم من 1 إلى 6. مثال: قراءة 4.5، واستماع 3.5، وكتابة 4، ومحادثة 4. فيحسب الموقع الدرجة الكلية 4، ويكتب لك: ينقصك نصف درجة عن الهدف.",
    say: "فِي الْكِتَابِ سَبْعَةُ اخْتِبَارَاتٍ كَامِلَةٍ، أَوَّلُهَا فِي الْيَوْمِ الثَّانِي. بَعْدَ كُلِّ اخْتِبَارٍ افْتَحْ: نَتَائِجِي، وَاخْتَرْ دَرَجَةَ كُلِّ قِسْمٍ مِنْ وَاحِدٍ إِلَى سِتَّةٍ. مِثَالٌ: الْقِرَاءَةُ أَرْبَعَةٌ وَنِصْفٌ، وَالِاسْتِمَاعُ ثَلَاثَةٌ وَنِصْفٌ، وَالْكِتَابَةُ أَرْبَعَةٌ، وَالْمُحَادَثَةُ أَرْبَعَةٌ. فَيَحْسُبُ الْمَوْقِعُ الدَّرَجَةَ الْكُلِّيَّةَ: أَرْبَعَةً، وَيَكْتُبُ لَكَ: يَنْقُصُكَ نِصْفُ دَرَجَةٍ عَنِ الْهَدَفِ.",
    html: () => `<div class="p-top" style="padding:16px 18px 8px"><span class="x">${ic("x")}</span><b style="flex:1">ورقة الاختبار الكامل: يومم 83</b></div><div class="p-body"><div class="card">${SEC4.map(([k, nm, c]) => `<div class="fs-row"><span class="dot" style="background:${c}"></span><b>${nm}</b><span class="inp" style="padding:8px 10px;text-align:center" id="m-v${k}">—</span><span class="diff" id="m-d${k}"></span></div>`).join("")}<div class="fs-row tot"><b>الدرجة الكلية</b><b id="m-o">—</b><span class="diff" id="m-do"></span></div></div></div>`,
    acts: [["r", "4.5", .3], ["l", "3.5", .36], ["w", "4", .42], ["s", "4", .48]].map(([k, v, f]) => [f, "tap", `#m-v${k}`, () => { $(`#m-v${k}`).textContent = v; const d = $(`#m-d${k}`); d.textContent = v === "4.5" ? "وصلت الهدف" : `ينقصك ${4.5 - v}`; if (v === "4.5") d.classList.add("ok"); }]).concat([[.72, "cls", "#m-o", "in", "", () => {}], [.74, "type", "#m-o", "4"], [.8, "type", "#m-do", "ينقصك 0.5"]]) },
  { key: "scores2", title: "نتائجي: ورقة التحليل", text: "وبعد كل محاكاة تعبّئ ورقة التحليل: لكل مهمة عدد الصحيح، ومن كم سؤالاً، وأكثر سبب للخطأ. مثال: المحاضرة 7 من 12، والسبب: لم أسمع جيداً. فيحسب الموقع 58%، ويكتب قرار الأسبوع: تدرّب بالإملاء.",
    say: "وَبَعْدَ كُلِّ مُحَاكَاةٍ، تُعَبِّئُ وَرَقَةَ التَّحْلِيلِ: لِكُلِّ مُهِمَّةٍ عَدَدُ الصَّحِيحِ، وَمِنْ كَمْ سُؤَالًا، وَأَكْثَرُ سَبَبٍ لِلْخَطَأِ. مِثَالٌ: الْمُحَاضَرَةُ سَبْعَةٌ مِنَ اثْنَيْ عَشَرَ، وَالسَّبَبُ: لَمْ أَسْمَعْ جَيِّدًا. فَيَحْسُبُ الْمَوْقِعُ: ثَمَانِيَةً وَخَمْسِينَ بِالْمِئَةِ، وَيَكْتُبُ قَرَارَ الْأُسْبُوعِ: تَدَرَّبْ بِالْإِمْلَاءِ.",
    html: () => `<div class="p-top" style="padding:16px 18px 8px"><span class="x">${ic("x")}</span><b style="flex:1">ورقة التحليل: يومك 69</b></div><div class="p-body"><div class="card"><div class="row" style="justify-content:space-between"><b class="en">Listen to an Academic Talk</b><span class="chip" id="m-pc"></span></div><div class="row" style="gap:8px;margin:10px 0"><label class="nf">صحيح<span class="inp" id="m-c" style="padding:9px 10px;min-height:44px"></span></label><label class="nf">من<span class="inp" id="m-t" style="padding:9px 10px;min-height:44px"></span></label></div><div class="inp" id="m-r" style="padding:10px;min-height:44px">أكثر سبب للخطأ…</div></div><div class="sec-h">قرار الأسبوع</div><div class="card hid" id="m-dec"><div class="tp-r"><span>أضعف مهمة</span><b>المحاضرة · 58%</b></div><div class="tp-r"><span>ماذا أفعل</span><b>تدرّب بالإملاء، وراجع درس الكلام المتصل.</b></div></div></div>`,
    acts: [[.4, "type", "#m-c", "7"], [.44, "type", "#m-t", "12"], [.5, "tap", "#m-r", () => { $("#m-r").textContent = "لم أسمع جيداً"; }], [.66, "type", "#m-pc", "58%"], [.78, "show", "#m-dec"]] },
  { key: "scores3", title: "نتائجي: التقدم وخطة العلاج", text: "في نتائجي ترى رسماً لتقدم كل قسم، وخطاً متقطعاً للهدف 4.5. وتحته خطة العلاج: الأولوية الأولى أضعف قسم، مثل الاستماع، مع أضعف مهمة والإجراء، 30 دقيقة كل يوم. وإذا ارتفعت النسبة 10 نقاط أو أكثر، يقول لك: العلاج ينفع، أكمل.",
    say: "فِي نَتَائِجِي تَرَى رَسْمًا لِتَقَدُّمِ كُلِّ قِسْمٍ، وَخَطًّا مُتَقَطِّعًا لِلْهَدَفِ: أَرْبَعَةٍ وَنِصْفٍ. وَتَحْتَهُ خُطَّةُ الْعِلَاجِ: الْأَوْلَوِيَّةُ الْأُولَى أَضْعَفُ قِسْمٍ، مِثْلُ الِاسْتِمَاعِ، مَعَ أَضْعَفِ مُهِمَّةٍ وَالْإِجْرَاءِ، ثَلَاثِينَ دَقِيقَةً كُلَّ يَوْمٍ. وَإِذَا ارْتَفَعَتِ النِّسْبَةُ عَشْرَ نِقَاطٍ أَوْ أَكْثَرَ، يَقُولُ لَكَ: الْعِلَاجُ يَنْفَعُ، أَكْمِلْ.",
    html: () => `<div class="top"><h1>نتائجي</h1></div><div class="screen"><div class="card hid" id="m-ch"><b>تقدم درجاتك</b><svg viewBox="0 0 300 120" width="100%" style="direction:ltr"><line x1="10" x2="290" y1="30" y2="30" stroke="var(--soft)" stroke-dasharray="4 4"/>${[["#2E90FA", "10,95 150,70 290,35"], ["#12B76A", "10,105 150,85 290,60"], ["#9B5DE5", "10,95 150,65 290,45"], ["#F0567A", "10,105 150,75 290,45"]].map(([c, p]) => `<polyline class="m-line" fill="none" stroke="${c}" stroke-width="2.5" points="${p}"/>`).join("")}</svg></div><div class="card tp hid" id="m-tp" style="--c:#12B76A"><b>الأولوية الأولى: الاستماع</b><div class="tp-r"><span>أضعف مهمة</span><b>المحاضرة · 58%</b></div><div class="tp-r"><span>الجرعة</span><b>30 دقيقة كل يوم دراسة</b></div></div><div class="note hid" id="m-dec">قبل: 58% ← بعد: 75%. ارتفعت 17 نقطة: العلاج ينفع، أكمل.</div></div>${M.nav("home")}`,
    acts: [[.03, "show", "#m-ch"], [.36, "show", "#m-tp"], [.76, "show", "#m-dec"]] },
  { key: "missed", title: "إذا فاتك يوم", text: "مثال: أنهيت ثلاثة أيام، والتقويم يقول إنك في اليوم 6. لا تبدأ من جديد: الموقع يكتب لك أنك متأخر يومين، ويفتح لك اليوم 4 لتكمل منه. والساعة الثالثة اختيارية، ومسارك A2 أو B1 تختاره من حسابي.",
    say: "مِثَالٌ: أَنْهَيْتَ ثَلَاثَةَ أَيَّامٍ، وَالتَّقْوِيمُ يَقُولُ إِنَّكَ فِي الْيَوْمِ السَّادِسِ. لَا تَبْدَأْ مِنْ جَدِيدٍ. الْمَوْقِعُ يَكْتُبُ لَكَ أَنَّكَ مُتَأَخِّرٌ يَوْمَيْنِ، وَيَفْتَحُ لَكَ الْيَوْمَ الرَّابِعَ، لِتُكْمِلَ مِنْهُ. وَالسَّاعَةُ الثَّالِثَةُ اخْتِيَارِيَّةٌ، وَمَسَارُكَ تَخْتَارُهُ مِنْ صَفْحَةِ حِسَابِي.",
    html: () => `<div class="top"><h1>أسبوعك</h1></div><div class="screen"><div class="card"><div class="week">${[1, 2, 3, 4, 5, 6, 7].map(n => `<div class="c ${n < 4 ? "done" : ""}" id="m-d${n}"><b>${n < 4 ? ic("check") : n}</b></div>`).join("")}</div></div>
      <div class="note hid" id="m-late">حسب التقويم أنت في اليوم 6. متأخر يومين، أكمل من حيث توقفت.</div>
      <div class="hero hid" id="m-h4" style="--lvc:var(--lv-a2)"><div class="big">04<small>من 112</small></div><button class="btn">أكمل الدرس</button></div>
      <div class="card hid" id="m-third" style="margin-top:12px"><b>الساعة الثالثة (اختيارية):</b> تمرين إضافي إذا كان عندك وقت.</div>
      <div class="segc hid" id="m-pth" style="margin-top:6px"><button>A2</button><button class="on" id="m-b1">B1</button></div></div>`,
    acts: [[.1, "cls", "#m-d4", "today"], [.3, "show", "#m-late"], [.48, "show", "#m-h4"], [.72, "show", "#m-third"], [.84, "show", "#m-pth"], [.9, "tap", "#m-b1"]] },
  { key: "profile", title: "حسابي والإعدادات", text: "في حسابي تختار مسارك بعد الأسبوع التشخيصي: A2 أو B1، وتحدد تاريخ بداية الخطة، وسرعة النطق، والصوت. وهنا أيضاً حالة المزامنة: متزامن مع حسابك يعني أن تقدمك محفوظ على كل أجهزتك.",
    say: "فِي حِسَابِي تَخْتَارُ مَسَارَكَ بَعْدَ الْأُسْبُوعِ التَّشْخِيصِيِّ، وَتُحَدِّدُ تَارِيخَ بِدَايَةِ الْخُطَّةِ، وَسُرْعَةَ النُّطْقِ، وَالصَّوْتَ. وَهُنَا أَيْضًا حَالَةُ الْمُزَامَنَةِ: مُتَزَامِنٌ مَعَ حِسَابِكَ، يَعْنِي أَنَّ تَقَدُّمَكَ مَحْفُوظٌ عَلَى كُلِّ أَجْهِزَتِكَ.",
    html: () => `<div class="top"><h1>حسابي</h1></div><div class="screen"><div class="card"><b class="en">ahmad@mail.com</b><div class="small muted hid" id="m-sync">متزامن مع حسابك</div></div><div class="card"><div class="field"><label>مسارك</label><div class="segc"><button id="m-a2">A2</button><button id="m-b1">B1</button></div></div><div class="field"><label>تاريخ بداية الخطة</label><div class="inp" style="padding:10px">2026-11-21</div></div><div class="field"><label>سرعة النطق</label><div class="segc"><button id="m-s1">بطيء</button><button class="on" id="m-s2">عادي</button><button>سريع</button></div></div></div></div>${M.nav("profile")}`,
    acts: [[.2, "tap", "#m-b1", () => $("#m-b1").classList.add("on")], [.46, "point", ".inp"], [.58, "tap", "#m-s1", () => { $("#m-s1").classList.add("on"); $("#m-s2").classList.remove("on"); }], [.8, "show", "#m-sync"]] },
  { key: "ask", title: "اسأل المساعد", text: "اضغط زر اسأل في أي صفحة. مثال: ما الفرق بين since و for؟ فيجيبك المساعد: since مع بداية الوقت، مثل since 2020، و for مع المدة، مثل for 3 years.",
    say: "اِضْغَطْ زِرَّ: اِسْأَلْ، فِي أَيِّ صَفْحَةٍ. مِثَالٌ: مَا الْفَرْقُ بَيْنَ {since} وَ {for}؟ فَيُجِيبُكَ الْمُسَاعِدُ: {since} مَعَ بِدَايَةِ الْوَقْتِ، مِثْلُ: {since 2020}، وَ {for} مَعَ الْمُدَّةِ، مِثْلُ: {for three years}.",
    html: () => `<div class="top"><h1>أهلاً بك</h1></div><div class="screen"><div class="hero" style="--lvc:var(--lv-a2)"><div class="big">05<small>من 112</small></div></div>
      <div class="ex hid" id="m-q" style="margin-inline-start:40px;background:var(--pri-soft);box-shadow:none;margin-top:14px">ما الفرق بين since و for؟</div><div class="card hid" id="m-a"><span id="m-at"></span></div></div>
      <button class="fab" id="m-ask" style="position:absolute">${ic("spark")}<span>اسأل</span></button>${M.nav("home")}`,
    acts: [[.08, "tap", "#m-ask"], [.2, "show", "#m-q"], [.45, "show", "#m-a"], [.47, "type", "#m-at", "since مع بداية الوقت: since 2020. و for مع المدة: for 3 years."]] },
  { key: "routine", title: "يومك في ثلاث خطوات", text: "خلاصة الطريقة الصحيحة: أولاً درس اليوم كاملاً. ثانياً مراجعة ما تعلمته اليوم. ثالثاً المراجعة الذكية للكلمات.",
    say: "خُلَاصَةُ الطَّرِيقَةِ الصَّحِيحَةِ: أَوَّلًا، دَرْسُ الْيَوْمِ كَامِلًا. ثَانِيًا، مُرَاجَعَةُ مَا تَعَلَّمْتَهُ الْيَوْمَ. ثَالِثًا، الْمُرَاجَعَةُ الذَّكِيَّةُ لِلْكَلِمَاتِ.",
    html: () => `<div class="screen" style="padding-top:90px"><div class="troutine">${[["home", "درس اليوم", "كاملاً بخطواته", "#0FA996"], ["spark", "مراجعة اليوم", "ما تعلمته وأخطاؤك", "#5B5BF6"], ["review", "المراجعة الذكية", "الكلمات المستحقة", "#9B5DE5"]].map(([i, a, b, c], k) => `<div class="tr-step hid" id="m-r${k}" style="animation:none"><span class="ib2" style="--c:${c}">${ic(i)}</span><div><b>${k + 1}. ${a}</b><br><span class="tiny">${b}</span></div></div>`).join("")}</div></div>`,
    acts: [[.12, "show", "#m-r0"], [.42, "show", "#m-r1"], [.7, "show", "#m-r2"]] },
];
/* --- الجولة المختصرة: 10 مشاهد (TOUR9 + مشهد الخطة). كل مشهد قد يعرض أكثر من شاشة بالترتيب (parts) --- */
const OLDS = Object.fromEntries(SCENES.map(s => [s.key, s]));
function mkScene({ key, title, text, parts, c }) {
  const ws = parts.map(p => spWeight(p.say)), tot = ws.reduce((a, b) => a + b, 0);
  let acc = 0; const acts = [];
  parts.forEach((p, k) => {
    const a = acc / tot, b = (acc + ws[k]) / tot; acc += ws[k];
    const html = typeof p.html === "function" ? p.html : OLDS[p.html].html;
    if (k > 0) acts.push([a, "screen", html]);
    (p.acts || []).forEach(x => acts.push([a + x[0] * (b - a) * 0.97, ...x.slice(1)]));
  });
  return { key, title, text, c, say: parts.map(p => p.say).join(" "), html: typeof parts[0].html === "function" ? parts[0].html : OLDS[parts[0].html].html, acts };
}
const M2 = {
  planHome: () => `<div class="top"><div><div class="hi">صباح الخير</div><h1>أهلاً بك</h1></div><div class="chips"><span class="chip fire">${ic("flame")} 3</span></div></div>
    <div class="screen"><div class="hero" style="--lvc:var(--lv-a2)"><div class="lbl"><span class="pill">A2 · يعادل 2 – 2.5</span><span>الفصل 1</span></div><div class="big">01<small>من 112</small></div><h2>الانطلاقة: أدواتك واختبار تحديد المستوى</h2><button class="btn">ابدأ الدرس ${ic("fwd")}</button></div>
    <button class="tile wide hid" id="m-plan" style="--c:#0FA996;margin-top:12px;width:100%"><span class="ib">${ic("timer")}</span><div class="t"><div style="font-weight:600">خطة الدراسة (PDF)</div><span>112 يوماً بالدقيقة</span></div>${ic("chev")}</button></div>${M.nav("home")}`,
  planPage: () => `<div class="top"><h1>خطة الدراسة</h1></div><div class="screen"><div class="hero" style="--lvc:#0FA996"><div class="lbl"><span class="pill">ملف PDF</span><span>59 صفحة</span></div><div class="big" style="font-size:30px">112 يوماً<small>ساعتان كل يوم</small></div></div>
    <div class="card list" style="margin-top:12px">${[["timer", "ساعتان كل يوم بالدقيقة", "ماذا تفعل بين كل وقت والذي بعده"], ["target", "توزيع الوقت على المهارات", "كم دقيقة لكل مهارة"], ["book", "رقم الصفحة في الكتاب", "لكل مهمة في كل يوم"]].map(([i, t, d], k) => `<div class="it hid" id="m-p${k}"><span class="ib2" style="--c:#0FA996">${ic(i)}</span><span class="t"><b>${t}</b><br><span class="tiny">${d}</span></span></div>`).join("")}</div>
    <div class="card" style="margin-top:12px;display:grid;gap:10px"><button class="btn" id="m-read">${ic("book")} اقرأ الآن</button><button class="btn sec" id="m-dl">${ic("dl")} حمّل على جهازك</button></div></div>`,
  timer: () => M.top(4) + `<div class="m-dt hid" id="m-dt"><div class="dt-l"><span class="dt-k" id="m-dtk">يومك 6 · الجزء 1 من 4</span><b class="dt-n" id="m-dtn">إكمال الكلمات</b></div><div class="dt-t" id="m-dtt" dir="ltr">40:00</div><i class="dt-bar" id="m-dtb" style="width:0%"></i></div>
    <div class="p-body" style="padding-top:80px"><div class="kicker">المستوى A2 · الفصل 1 · يومك 6</div><div class="q" style="font-size:21px">أدوات التعريف، ومدخل إلى إكمال الكلمات، والترديد</div>
    <div class="focus-tip hid" id="m-tip">${ic("bolt")}<span>ابدأ بالأصعب وأنت في أعلى تركيزك، والكلمات في آخر الساعتين.</span></div>
    <div class="blocks">${[["0:00–0:40", "إكمال الكلمات"], ["0:40–1:05", "الترديد"], ["1:05–1:40", "القواعد"], ["1:40–2:00", "المفردات"]].map(([a, b], k) => `<div class="blk hid" id="m-k${k + 1}"><span>${a}</span><span>${b}</span></div>`).join("")}</div>
    <button class="btn sec" id="m-tmgo" style="margin-top:14px">${ic("timer")} ابدأ مؤقت الساعتين</button></div>` + M.foot("ابدأ"),
  focus: () => `<div class="top"><h1>ساعتا اليوم</h1></div><div class="screen"><div class="card m-focus-card"><div class="kicker">تركيزك خلال الساعتين</div>
    <svg viewBox="0 0 320 170" width="100%" style="direction:ltr;margin-top:8px"><defs><linearGradient id="m-fg" x1="0" x2="1"><stop offset="0" stop-color="#F0567A"/><stop offset=".82" stop-color="#5B5BF6"/><stop offset="1" stop-color="#FF8A00"/></linearGradient></defs>
     <line x1="20" x2="310" y1="140" y2="140" stroke="var(--hair-2)"/><path class="m-curve" id="m-fc" d="M20 34 C 110 30, 180 52, 236 86 S 300 124, 310 130" fill="none" stroke="url(#m-fg)" stroke-width="5" stroke-linecap="round"/>
     <text x="20" y="160" class="ch-t">0:00</text><text x="150" y="160" class="ch-t">1:00</text><text x="286" y="160" class="ch-t">2:00</text></svg>
    <div class="m-fz"><div class="hid" id="m-fh" style="--c:#F0567A"><b>المهام الثقيلة والاختبارات</b><span>أول الساعتين: تركيزك في أعلاه</span></div><div class="hid" id="m-fr" style="--c:#5B5BF6"><b>القاعدة</b><span>بعد المهام</span></div><div class="hid" id="m-fw" style="--c:#FF8A00"><b>الكلمات</b><span>آخر 20 دقيقة: أخف على الذهن</span></div></div></div></div>${M.nav("home")}`,
  lesson: () => `<div class="top"><h1>الدرس</h1></div><div class="screen lesson" style="--lvc:var(--lv-a2)">
    <div class="hero" style="--lvc:var(--lv-a2);padding:14px 16px"><div class="lbl"><span class="pill">A2 · الفصل 1</span><span>يومك 6 من 112</span></div><h2 style="margin-top:8px;font-size:16px">أدوات التعريف، ومدخل إلى إكمال الكلمات، والترديد</h2></div>
    <div class="stepper" style="margin-top:10px">
     <div class="sc done"><div class="sc-h"><span class="num">${ic("check")}</span><span class="t"><b>الإحماء</b><span class="tiny">2 د</span></span>${ic("chev")}</div></div>
     <div class="sc open" id="m-s2"><div class="sc-h"><span class="num" id="m-n2">2</span><span class="t"><b>مدخل إلى <span class="en">Complete the Words</span></b><span class="tiny">مهمة · 40 د</span></span>${ic("chev")}</div>
      <div class="sc-b"><p class="why" style="font-size:13px"><b>لماذا؟</b> هذه المهمة تقيس القواعد والكلمات معاً.</p>
       <div class="its"><div class="it2" id="m-c0"><span class="cbx">${ic("check")}</span><span style="font-size:13px">اقرأ طريقة الحل في القسم 2.1 · 10 د</span></div><div class="it2" id="m-c1"><span class="cbx">${ic("check")}</span><span style="font-size:13px">حلّ المثال الأول · 15 د</span></div></div>
       <div class="drill"><div class="row" style="justify-content:space-between"><b style="font-size:13px">${ic("play")} تمرين داخل الدرس</b><span class="lvp">تمهيدي</span></div><div class="drow"><button class="btn pri" id="m-dgo" style="height:40px;font-size:14px">ابدأ التمرين</button></div></div>
       <div class="hid" id="m-dh" style="margin-top:8px;background:var(--bg);border-radius:14px;padding:10px;box-shadow:inset 0 0 0 1px var(--hair)"><div class="kicker">أكمل الحروف الناقصة</div><div class="en" style="text-align:left;line-height:2.2;font-size:14px">Students who sleep well remem<input class="cwi" id="m-cw" readonly style="width:34px"> new words more easily.</div><button class="btn" id="m-ck" style="height:40px;font-size:14px;margin-top:6px">تحقق</button></div>
      </div></div>
     ${[["3", "الترديد", "مهمة · 25 د"], ["4", "أدوات التعريف a / an / the", "القاعدة · 35 د"], ["5", "المفردات", "الكلمات · 20 د"], ["6", "كويز الخروج", "3 د"]].map(([n, t, m]) => `<div class="sc"><div class="sc-h"><span class="num">${n}</span><span class="t"><b>${t}</b><span class="tiny">${m}</span></span>${ic("chev")}</div></div>`).join("")}
    </div></div>${M.nav("path")}`,
  path2: () => `<div class="top"><h1>المسار</h1></div><div class="screen"><div class="lvtabs">${["A1", "A2", "B1", "B2", "B2+"].map((l, i) => `<span class="lvtab ${i === 1 ? "on" : ""}" style="--lvc:var(--lv-a2)">${l}</span>`).join("")}</div>
    <div class="chap cur" style="margin-top:6px;--lvc:var(--lv-a2)"><div class="tiny">الفصل 1</div><h3>البداية: أدواتك وأساسيات الجملة</h3><div class="meta"><span class="tiny">8 من 8 دروس</span></div>
     <div class="nodes">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<span class="node done">${ic("check")}</span>`).join("")}<span class="node cp" id="m-cp">${ic("flag")}</span></div>
     <div class="note hid" id="m-cpn" style="margin-top:10px">نقطة التفتيش: 80% تفتح الفصل التالي</div></div>
    <div class="chap locked hid" id="m-ch2"><div class="tiny">الفصل 2</div><h3>التشخيص الكامل: اعرف أين تقف</h3><div class="nodes">${[9, 10, 11, 12, 13, 14].map(() => `<span class="node">${ic("lock")}</span>`).join("")}</div></div>
    <div class="chap lvend hid" id="m-lve"><div class="tiny">نهاية المستوى A2</div><h3>${ic("trophy")} اختبار نهاية المستوى والشهادة</h3></div></div>${M.nav("path")}`,
  results: () => `<div class="top"><h1>نتائجي</h1></div><div class="screen"><div class="sec-h" style="margin-top:0">تقدّمك في الدورة</div><div class="card"><div class="lvrow">${[["A2", "✓ 92%", 1], ["B1", "6/28", 0], ["B2", "0/28", 0], ["B2+", "0/28", 0]].map(([l, t, ok]) => `<span class="lvc ${ok ? "ok" : ""}" style="--lvc:var(--lv-${l === "B2+" ? "b2p" : l.toLowerCase()})"><b>${l}</b><span>${t}</span></span>`).join("")}</div>
    <div class="sec-h" style="margin-top:12px">متوسط تمارينك</div>${[["القراءة", 82, "var(--ok)"], ["الاستماع", 48, "var(--bad)"], ["الكتابة", 70, "var(--warm)"], ["القواعد", 88, "var(--ok)"]].map(([n, v, c], k) => `<div class="skb hid" id="m-sk${k}"><span>${n}</span><div class="sb"><i style="width:${v}%;background:${c}"></i></div><b>${v}%</b></div>`).join("")}</div>
    <div class="tile wide focus hid" id="m-fo" style="--c:var(--warm);margin-top:12px;width:100%"><span class="ib">${ic("target")}</span><div class="t"><div style="font-weight:600">ركّز اليوم على الاستماع</div><span>متوسطك فيها 48% · إملاء: 5 جمل</span></div></div></div>${M.nav("home")}`,
  prac2: () => `<div class="top"><h1>التدريب</h1></div><div class="screen"><div class="hero" style="--lvc:#2E90FA"><div class="lbl"><span class="pill">القراءة</span></div><div class="big en" style="font-size:24px" dir="ltr">Read in Daily Life</div><h2>نصوص الحياة اليومية</h2></div>
    <div class="card" style="margin-top:12px"><div class="kicker">ماذا تفعل</div><p style="margin:4px 0">نص قصير من الحياة الجامعية، ثم أسئلة مع شرح كل إجابة.</p></div>
    <div class="lvsel"><span class="tiny">المستوى</span><button id="m-lv0" class="on">تمهيدي</button><button id="m-lv1">عادي</button><button id="m-lv2">متقدم</button></div><button class="btn pri" id="m-pgo">${ic("play")} ابدأ التمرين</button></div>${M.nav("practice")}`,
  routine: () => `<div class="screen" style="padding-top:90px"><div class="kicker" style="text-align:center;margin-bottom:6px">يومك في ثلاث خطوات</div><div class="troutine">${[["bolt", "الثقيل أولاً", "المهام والاختبارات في أول الساعتين", "#F0567A"], ["layers", "ثم الكلمات", "في آخر 20 دقيقة", "#FF8A00"], ["review", "ثم المراجعة", "مراجعة اليوم، والمراجعة الذكية", "#9B5DE5"]].map(([i, a, b, c], k) => `<div class="tr-step hid" id="m-r${k}" style="animation:none"><span class="ib2" style="--c:${c}">${ic(i)}</span><div><b>${k + 1}. ${a}</b><br><span class="tiny">${b}</span></div></div>`).join("")}</div></div>`,
};
/* الجولة: 10 مشاهد بترتيب «ابدأ بالأصعب». c = لون توهج المشهد */
const TOUR9 = [
  mkScene({ key: "start", title: "ابدأ بالأصعب", c: "#F0567A",
    text: "في الصفحة الرئيسية درس اليوم: 01 من 112. اضغط: ابدأ الدرس. وفي أول الساعتين يكون تركيزك في أعلاه، فابدأ بالمهام الثقيلة والاختبارات. الكلمات أخف، فتأتي في آخر اليوم.",
    parts: [{ html: "home", say: "فِي الصَّفْحَةِ الرَّئِيسِيَّةِ دَرْسُ الْيَوْمِ: وَاحِدٌ مِنْ مِئَةٍ وَاثْنَيْ عَشَرَ. اِضْغَطْ: اِبْدَأِ الدَّرْسَ.",
        acts: [[.03, "show", "#m-hero"], [.3, "point", "#m-num"], [.55, "show", "#m-t1"], [.62, "show", "#m-t2"], [.86, "tap", "#m-start"]] },
      { html: M2.focus, say: "وَفِي أَوَّلِ السَّاعَتَيْنِ يَكُونُ تَرْكِيزُكَ فِي أَعْلَاهُ، فَابْدَأْ بِالْمَهَامِّ الثَّقِيلَةِ وَالِاخْتِبَارَاتِ. الْكَلِمَاتُ أَخَفُّ، فَتَأْتِي فِي آخِرِ الْيَوْمِ.",
        acts: [[.02, "cls", "#m-fc", "on"], [.22, "show", "#m-fh"], [.4, "point", "#m-fh"], [.62, "show", "#m-fr"], [.78, "show", "#m-fw"], [.86, "point", "#m-fw"]] }] }),
  mkScene({ key: "task", title: "الدرس خطوة بخطوة ومؤقت الساعتين", c: "#0FA996",
    text: "صفحة الدرس خطوات مرقمة، تُفتح خطوة واحدة في كل مرة. في كل خطوة: لماذا، وماذا تفعل، وكم دقيقة. علّم ما تنجزه، ثم اضغط: ابدأ التمرين، فتحلّه داخل الخطوة نفسها ويُصحَّح فوراً. والساعتان مقسّمتان إلى أجزاء: المهام الثقيلة أولاً، ثم القاعدة، ثم الكلمات في آخر 20 دقيقة. اضغط: ابدأ مؤقت الساعتين، فيعدّ معك كل جزء، وينبهك بصوت عند الانتقال إلى الجزء التالي.",
    parts: [{ html: M2.lesson, say: "صَفْحَةُ الدَّرْسِ خُطُوَاتٌ مُرَقَّمَةٌ، تُفْتَحُ خُطْوَةٌ وَاحِدَةٌ فِي كُلِّ مَرَّةٍ. فِي كُلِّ خُطْوَةٍ: لِمَاذَا، وَمَاذَا تَفْعَلُ، وَكَمْ دَقِيقَةً. عَلِّمْ مَا تُنْجِزُهُ، ثُمَّ اضْغَطْ: اِبْدَأِ التَّمْرِينَ، فَتَحُلُّهُ دَاخِلَ الْخُطْوَةِ نَفْسِهَا، وَيُصَحَّحُ فَوْرًا.",
        acts: [[.04, "point", "#m-s2"], [.36, "tap", "#m-c0", () => $("#m-c0").classList.add("on")], [.44, "tap", "#m-c1", () => $("#m-c1").classList.add("on")], [.56, "tap", "#m-dgo", () => { const x = $("#m-s2 .its"), w = $("#m-s2 .why"); if (x) x.style.display = "none"; if (w) w.style.display = "none"; }], [.6, "show", "#m-dh"], [.7, "type", "#m-cw", "ber"], [.86, "tap", "#m-ck", () => { const i = $("#m-cw"); if (i) i.classList.add("cw-ok"); const n = $("#m-n2"); if (n) n.innerHTML = ic("check"); const c = $("#m-s2"); if (c) c.classList.add("done"); }]] },
      { html: M2.timer, say: "السَّاعَتَانِ مُقَسَّمَتَانِ إِلَى أَجْزَاءٍ، وَلِكُلِّ جُزْءٍ وَقْتُهُ: الْمَهَامُّ الثَّقِيلَةُ أَوَّلًا، ثُمَّ الْقَاعِدَةُ، ثُمَّ الْكَلِمَاتُ فِي آخِرِ عِشْرِينَ دَقِيقَةً. اِضْغَطْ: اِبْدَأْ مُؤَقِّتَ السَّاعَتَيْنِ، فَيَعُدُّ مَعَكَ كُلَّ جُزْءٍ، وَيُنَبِّهُكَ بِصَوْتٍ عِنْدَ الِانْتِقَالِ إِلَى الْجُزْءِ التَّالِي.",
        acts: [[.02, "show", "#m-tip"], [.08, "show", "#m-k1"], [.14, "show", "#m-k2"], [.2, "show", "#m-k3"], [.27, "show", "#m-k4"], [.27, "point", "#m-k4"],
          [.52, "tap", "#m-tmgo", () => { const b = $("#m-tmgo"); if (b) b.innerHTML = ic("timer") + " مؤقت الساعتين يعمل الآن"; let s = 2400; const t = $("#m-dtt"), bar = $("#m-dtb"); const h = setInterval(() => { if (!t || !document.body.contains(t)) return clearInterval(h); s = Math.max(0, s - 19); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (bar) bar.style.width = (100 - s / 24) + "%"; }, 100); }], [.58, "show", "#m-dt"], [.62, "cls", "#m-k1", "on"],
          [.86, "cls", "#m-dt", "flash"], [.88, "tap", "#m-dt", () => { const k = $("#m-dtk"), n = $("#m-dtn"); if (k) k.textContent = "يومك 6 · الجزء 2 من 4"; if (n) n.textContent = "الترديد"; const a = $("#m-k1"), b = $("#m-k2"); a && a.classList.remove("on"); b && b.classList.add("on"); }]] }] }),
  mkScene({ key: "practice", title: "التدريب ومستوياته", c: "#F0567A",
    text: "في التدريب مهام الاختبار الاثنتا عشرة، ولكل مهمة بطاقة استراتيجية تشرح وقتها وخطواتها. تدرّب على أي مهمة متى أردت. واختر المستوى: تمهيدي أو عادي أو متقدم.",
    parts: [{ html: "practice", say: "فِي التَّدْرِيبِ مَهَامُّ الِاخْتِبَارِ الِاثْنَتَا عَشْرَةَ، وَلِكُلِّ مُهِمَّةٍ بِطَاقَةُ اسْتِرَاتِيجِيَّةٍ، تَشْرَحُ وَقْتَهَا وَخُطُوَاتِهَا. تَدَرَّبْ عَلَى أَيِّ مُهِمَّةٍ مَتَى أَرَدْتَ.",
        acts: [[.06, "show", "#m-i0"], [.12, "show", "#m-i1"], [.18, "show", "#m-i2"], [.45, "tap", "#m-i1"], [.58, "show", "#m-cardS"]] },
      { html: M2.prac2, say: "وَاخْتَرِ الْمُسْتَوَى: تَمْهِيدِيٌّ، أَوْ عَادِيٌّ، أَوْ مُتَقَدِّمٌ.", acts: [[.25, "tap", "#m-lv1", () => { $("#m-lv0").classList.remove("on"); $("#m-lv1").classList.add("on"); }], [.6, "tap", "#m-lv0", () => { $("#m-lv1").classList.remove("on"); $("#m-lv0").classList.add("on"); }], [.85, "tap", "#m-pgo"]] }] }),
  mkScene({ key: "scores", title: "المسار ونقاط التفتيش ونتائجي", c: "#2E90FA",
    text: "في المسار مستويات وفصول. بعد كل فصل نقطة تفتيش: 80% تفتح لك الفصل التالي، وفي آخر كل مستوى اختبار وشهادة. وفي نتائجي ترى متوسط كل مهارة، والموقع يقترح عليك: ركّز اليوم على أضعفها.",
    parts: [{ html: M2.path2, say: "فِي الْمَسَارِ مُسْتَوَيَاتٌ وَفُصُولٌ. بَعْدَ كُلِّ فَصْلٍ نُقْطَةُ تَفْتِيشٍ: ثَمَانُونَ بِالْمِئَةِ تَفْتَحُ لَكَ الْفَصْلَ التَّالِيَ، وَفِي آخِرِ كُلِّ مُسْتَوًى اخْتِبَارٌ وَشَهَادَةٌ.",
        acts: [[.12, "point", "#m-cp"], [.3, "show", "#m-cpn"], [.45, "tap", "#m-cp", () => $("#m-cp").classList.add("done")], [.6, "show", "#m-ch2"], [.8, "show", "#m-lve"], [.86, "point", "#m-lve"]] },
      { html: M2.results, say: "وَفِي نَتَائِجِي تَرَى مُتَوَسِّطَ كُلِّ مَهَارَةٍ، وَالْمَوْقِعُ يَقْتَرِحُ عَلَيْكَ: رَكِّزِ الْيَوْمَ عَلَى أَضْعَفِهَا.",
        acts: [[.1, "show", "#m-sk0"], [.18, "show", "#m-sk1"], [.26, "show", "#m-sk2"], [.34, "show", "#m-sk3"], [.42, "point", "#m-sk1"], [.7, "show", "#m-fo"], [.86, "tap", "#m-fo"]] }] }),
  mkScene({ key: "rule", title: "القاعدة وتمارينها", c: "#5B5BF6",
    text: "بعد المهام الثقيلة قاعدة اليوم، مع جدول وخطأ شائع مصحَّح. ثم تمارين، مثل ترتيب كلمات مخلوطة: I study English every morning. وفي التدريب 31 قاعدة مرتبة حسب المستوى.",
    parts: [{ html: "rule", say: "بَعْدَ الْمَهَامِّ الثَّقِيلَةِ، قَاعِدَةُ الْيَوْمِ، مَعَ جَدْوَلٍ، وَخَطَأٍ شَائِعٍ مُصَحَّحٍ.", acts: [[.05, "show", "#m-idea"], [.45, "show", "#m-tbl"], [.75, "show", "#m-mist"]] },
      { html: "bas", say: "ثُمَّ تَمَارِينُ، مِثْلُ تَرْتِيبِ كَلِمَاتٍ مَخْلُوطَةٍ: {I study English every morning.}",
        acts: [3, 2, 4, 1, 0].map((k, j) => [.3 + j * .11, "tap", `#m-k${k}`, () => { const b = $(`#m-k${k}`); $("#m-ans").insertAdjacentHTML("beforeend", `<span class="tok">${b.textContent}</span>`); b.classList.add("used"); }]).concat([[.95, "tap", "#m-ck"]]) },
      { html: "grammar", say: "وَفِي التَّدْرِيبِ إِحْدَى وَثَلَاثُونَ قَاعِدَةً، مُرَتَّبَةً حَسَبَ الْمُسْتَوَى.", acts: [[.1, "show", "#m-g0"], [.2, "show", "#m-g1"], [.3, "show", "#m-g2"], [.4, "show", "#m-g3"], [.8, "tap", "#m-g0"]] }] }),
  mkScene({ key: "plan", title: "خطة الدراسة", c: "#0FA996",
    text: "في الرئيسية زر: خطة الدراسة PDF. فيها الأيام الـ112، ولكل يوم ماذا تفعل في الساعتين بالدقيقة، ورقم الصفحة في الكتاب. اقرأها في الموقع، أو حمّلها على جهازك.",
    parts: [{ html: M2.planHome, say: "فِي الرَّئِيسِيَّةِ زِرُّ: خُطَّةِ الدِّرَاسَةِ {PDF}.", acts: [[.1, "show", "#m-plan"], [.6, "tap", "#m-plan"]] },
      { html: M2.planPage, say: "فِيهَا الْأَيَّامُ الْمِئَةُ وَالِاثْنَا عَشَرَ، وَلِكُلِّ يَوْمٍ مَاذَا تَفْعَلُ فِي السَّاعَتَيْنِ بِالدَّقِيقَةِ، وَرَقْمُ الصَّفْحَةِ فِي الْكِتَابِ. اِقْرَأْهَا فِي الْمَوْقِعِ، أَوْ حَمِّلْهَا عَلَى جِهَازِكَ.",
        acts: [[.15, "show", "#m-p0"], [.35, "show", "#m-p1"], [.55, "show", "#m-p2"], [.8, "point", "#m-read"], [.92, "tap", "#m-dl"]] }] }),
  mkScene({ key: "words", title: "الكلمات في آخر الساعتين", c: "#FF8A00",
    text: "في آخر 20 دقيقة الكلمات الجديدة: prepare، أي يستعد. اضغط زر الصوت لتسمعها، وزر السرعة في الأعلى يبطئ النطق. وبعد كل خمس كلمات سؤال سريع: recommend؟ نختار يوصي.",
    parts: [{ html: "word", say: "فِي آخِرِ عِشْرِينَ دَقِيقَةً، الْكَلِمَاتُ الْجَدِيدَةُ: {prepare}، أَيْ: يَسْتَعِدُّ. اِضْغَطْ زِرَّ الصَّوْتِ لِتَسْمَعَهَا، وَزِرُّ السُّرْعَةِ فِي الْأَعْلَى يُبْطِئُ النُّطْقَ.",
        acts: [[.02, "show", "#m-card"], [.4, "tap", "#m-spk", () => $("#m-waves") && $("#m-waves").classList.add("on")], [.55, "show", "#m-e0"], [.68, "show", "#m-e1"], [.82, "tap", "#m-rate", () => { const r = $("#m-rate"); if (r) { r.innerHTML = ic("timer") + " 0.75×"; r.classList.add("on"); } }]] },
      { html: "quiz", say: "وَبَعْدَ كُلِّ خَمْسِ كَلِمَاتٍ سُؤَالٌ سَرِيعٌ: {recommend}؟ نَخْتَارُ: يُوصِي.",
        acts: [[.2, "show", "#m-o0"], [.25, "show", "#m-o1"], [.3, "show", "#m-o2"], [.62, "tap", "#m-o1", () => $("#m-o1").classList.add("sel")], [.82, "tap", "#m-ck", () => { $("#m-o1").classList.replace("sel", "right"); $("#m-foot").innerHTML = `<div class="sheet ok"><div class="fb ok"><span class="ic">${ic("check")}</span><div>أحسنت!<small><span class="en">recommend</span> = يوصي</small></div></div><button class="btn ok">متابعة</button></div>`; }]] }] }),
  mkScene({ key: "recap", title: "مراجعة اليوم والمراجعة الذكية", c: "#9B5DE5",
    text: "عندما تنهي الدرس اضغط: راجع ما تعلمته الآن، فتراجع كلمات اليوم وأخطاءه. هذه أهم عادة يومية. ثم المراجعة الذكية: كلمات حان وقت مراجعتها، تعود إليك قبل أن تنساها.",
    parts: [{ html: "done", say: "عِنْدَمَا تُنْهِي الدَّرْسَ اضْغَطْ: رَاجِعْ مَا تَعَلَّمْتَهُ الْآنَ،", acts: [[.08, "show", "#m-burst"], [.7, "tap", "#m-rc"]] },
      { html: "recap", say: "فَتُرَاجِعُ كَلِمَاتِ الْيَوْمِ وَأَخْطَاءَهُ. هَذِهِ أَهَمُّ عَادَةٍ يَوْمِيَّةٍ.",
        acts: [[.25, "tap", "#m-o1", () => $("#m-o1").classList.add("sel")], [.5, "tap", "#m-ck", () => { $("#m-o1").classList.replace("sel", "right"); $("#m-foot").innerHTML = `<div class="sheet ok"><div class="fb ok"><span class="ic">${ic("check")}</span><div>ممتاز!</div></div><button class="btn ok">متابعة</button></div>`; }]] },
      { html: "review", say: "ثُمَّ الْمُرَاجَعَةُ الذَّكِيَّةُ: كَلِمَاتٌ حَانَ وَقْتُ مُرَاجَعَتِهَا، تَعُودُ إِلَيْكَ قَبْلَ أَنْ تَنْسَاهَا.", acts: [[.05, "count", "#m-cnt", 14], [.85, "tap", "#m-srs"]] }] }),
  mkScene({ key: "missed", title: "إذا فاتك يوم، ومراجعة A1", c: "#64748B",
    text: "إذا فاتتك أيام فلا تبدأ من جديد: الموقع يكتب كم أنت متأخر، ويفتح لك الدرس التالي لتكمل منه. وإذا كنت مبتدئاً، فابدأ بمراجعة A1 الاختيارية: خمسة دروس قصيرة.",
    parts: [{ html: "missed", say: "إِذَا فَاتَتْكَ أَيَّامٌ، فَلَا تَبْدَأْ مِنْ جَدِيدٍ. الْمَوْقِعُ يَكْتُبُ كَمْ أَنْتَ مُتَأَخِّرٌ، وَيَفْتَحُ لَكَ الدَّرْسَ التَّالِيَ لِتُكْمِلَ مِنْهُ.", acts: [[.1, "cls", "#m-d4", "today"], [.4, "show", "#m-late"], [.7, "show", "#m-h4"]] },
      { html: "a1", say: "وَإِذَا كُنْتَ مُبْتَدِئًا، فَابْدَأْ بِمُرَاجَعَةِ {A1} الِاخْتِيَارِيَّةِ: خَمْسَةُ دُرُوسٍ قَصِيرَةٍ.", acts: [0, 1, 2, 3, 4].map(i => [.35 + i * .1, "show", `#m-a${i}`]) }] }),
  mkScene({ key: "routine", title: "اسأل، ويومك في ثلاث خطوات", c: "#12B76A",
    text: "في أي صفحة اضغط: اسأل. مثال: ما الفرق بين since و for؟ فيجيبك المساعد من الكتاب. وخلاصة يومك: الثقيل أولاً، ثم الكلمات، ثم المراجعة.",
    parts: [{ html: "ask", say: "فِي أَيِّ صَفْحَةٍ اضْغَطْ: اِسْأَلْ. مِثَالٌ: مَا الْفَرْقُ بَيْنَ {since} وَ {for}؟ فَيُجِيبُكَ الْمُسَاعِدُ مِنَ الْكِتَابِ.",
        acts: [[.08, "tap", "#m-ask"], [.3, "show", "#m-q"], [.6, "show", "#m-a"], [.62, "type", "#m-at", "since مع نقطة البداية: since 2021. و for مع المدة: for two years."]] },
      { html: M2.routine, say: "وَخُلَاصَةُ يَوْمِكَ: الثَّقِيلُ أَوَّلًا، ثُمَّ الْكَلِمَاتُ، ثُمَّ الْمُرَاجَعَةُ.", acts: [[.15, "show", "#m-r0"], [.45, "show", "#m-r1"], [.75, "show", "#m-r2"]] }] }),
];
const TOUR = TOUR9;
const TOUR_GROUPS = [["الدرس اليومي", "start"], ["التدريب والنتائج", "practice"], ["الكلمات والمراجعة", "words"]];
const TOUR_QUIZ = [
  ["ماذا تفعل بعد أن تنهي درس اليوم؟", ["أغلق الموقع", "أراجع ما تعلمته اليوم", "أبدأ درس الغد"], 1, "مَاذَا تَفْعَلُ بَعْدَ أَنْ تُنْهِيَ دَرْسَ الْيَوْمِ؟", "أُرَاجِعُ مَا تَعَلَّمْتُهُ الْيَوْمَ"],
  ["فاتك يومان من الخطة. ماذا تفعل؟", ["أبدأ الخطة من جديد", "أكمل من حيث توقفت", "أتخطى الدروس الفائتة"], 1, "فَاتَكَ يَوْمَانِ مِنَ الْخُطَّةِ. مَاذَا تَفْعَلُ؟", "أُكْمِلُ مِنْ حَيْثُ تَوَقَّفْتُ"],
  ["النطق سريع عليك. أين تبطئه؟", ["زر السرعة في أعلى الدرس", "من إعدادات الهاتف فقط", "لا يمكن"], 0, "النُّطْقُ سَرِيعٌ عَلَيْكَ. أَيْنَ تُبْطِئُهُ؟", "زِرُّ السُّرْعَةِ، فِي أَعْلَى الدَّرْسِ"],
  ["أنهيت اختباراً كاملاً. أين تسجّل درجاتك؟", ["في دفتري فقط", "في صفحة نتائجي", "لا داعي لتسجيلها"], 1, "أَنْهَيْتَ اخْتِبَارًا كَامِلًا. أَيْنَ تُسَجِّلُ دَرَجَاتِكَ؟", "فِي صَفْحَةِ نَتَائِجِي"],
];
const TOUR_FAQ = [
  [/(مسار|a2|b1)/i, "مسارك تختاره من «حسابي» بعد الأسبوع التشخيصي: A2 إذا كان مستواك أقل، وB1 إذا كان أعلى. كل درس يخبرك بما تضيفه حسب مسارك.", "تَخْتَارُ مَسَارَكَ مِنْ صَفْحَةِ حِسَابِي، بَعْدَ الْأُسْبُوعِ التَّشْخِيصِيِّ. اِخْتَرِ الْمَسَارَ الْأَوَّلَ إِذَا كَانَ مُسْتَوَاكَ أَقَلَّ، وَالْمَسَارَ الثَّانِيَ إِذَا كَانَ أَعْلَى. وَكُلُّ دَرْسٍ يُخْبِرُكَ بِمَا تُضِيفُهُ حَسَبَ مَسَارِكَ."],
  [/(فات|تأخر|متأخر)/, "لا تبدأ من جديد. أكمل من حيث توقفت، والرئيسية تخبرك كم أنت متأخر عن التقويم.", "لَا تَبْدَأْ مِنْ جَدِيدٍ. أَكْمِلْ مِنْ حَيْثُ تَوَقَّفْتَ، وَالصَّفْحَةُ الرَّئِيسِيَّةُ تُخْبِرُكَ كَمْ أَنْتَ مُتَأَخِّرٌ."],
  [/(صوت|نطق|سرعة)/, "اضغط زر السماعة لتسمع النطق، وزر السرعة في أعلى الدرس لتبطئه أو تسرعه.", "اِضْغَطْ زِرَّ السَّمَّاعَةِ لِتَسْمَعَ النُّطْقَ، وَزِرَّ السُّرْعَةِ فِي أَعْلَى الدَّرْسِ، لِتُبْطِئَهُ أَوْ تُسْرِعَهُ."],
  [/(مراجع|انسى|أنسى|نسيت)/, "راجع ما تعلمته بعد كل درس، ثم افتح المراجعة الذكية كل يوم: الكلمات تعود إليك قبل أن تنساها.", "رَاجِعْ مَا تَعَلَّمْتَهُ بَعْدَ كُلِّ دَرْسٍ، ثُمَّ افْتَحِ الْمُرَاجَعَةَ الذَّكِيَّةَ كُلَّ يَوْمٍ، فَالْكَلِمَاتُ تَعُودُ إِلَيْكَ قَبْلَ أَنْ تَنْسَاهَا."],
  [/(حساب|بريد|مزامن|جهاز|تقدم)/, "تقدمك محفوظ في هذا المتصفح على جهازك. افتح الموقع من نفس المتصفح لتكمل من حيث توقفت.", "تَقَدُّمُكَ مَحْفُوظٌ فِي هَذَا الْمُتَصَفِّحِ عَلَى جِهَازِكَ. اِفْتَحِ الْمَوْقِعَ مِنْ نَفْسِ الْمُتَصَفِّحِ، لِتُكْمِلَ مِنْ حَيْثُ تَوَقَّفْتَ."],
  [/(وقت|ساعة|ساعتين|كم)/, "الخطة ساعتان يومياً، والساعة الثالثة اختيارية إذا كان عندك وقت.", "الْخُطَّةُ سَاعَتَانِ يَوْمِيًّا، وَالسَّاعَةُ الثَّالِثَةُ اخْتِيَارِيَّةٌ، إِذَا كَانَ عِنْدَكَ وَقْتٌ."],
];

/* --- engine --- */
function openTour(from = 0, LIST = TOUR, miniName = "", onDone = null) {
  const SCENES = LIST; let i = from, playing = true, token = 0, raf = 0;
  document.body.style.overflow = "hidden";
  const el = document.createElement("div"); el.className = "player tour"; document.body.appendChild(el);
  const onRz = () => window.__tourFit && window.__tourFit(); window.addEventListener("resize", onRz);
  const stopAll = () => { token++; cancelAnimationFrame(raf); stopVoice(); };
  const close = () => { stopAll(); window.removeEventListener("resize", onRz); document.removeEventListener("keydown", onKey); el.remove(); document.body.style.overflow = ""; if (miniName) { if (!el.dataset.abort) onDone && setTimeout(onDone, 50); return; } S.tourOffered = 1; save(); render(); };
  const shell = (body, foot) => {
    el.innerHTML = `<div class="p-top"><button class="x" id="tx" aria-label="إغلاق">${ic("x")}</button><div class="tsegs">${SCENES.map((_, k) => `<i class="${k < i ? "on" : ""}" data-k="${k}" title="المشهد ${k + 1}"><b id="ts${k}" style="width:${k < i ? 100 : 0}%"></b></i>`).join("")}</div></div>
      <div class="p-body tour-body">${body}</div><div class="p-foot">${foot}</div>`;
    $("#tx").onclick = close;
    el.querySelectorAll(".tsegs i").forEach(sg => sg.onclick = () => { i = +sg.dataset.k; playing = true; scene(); });
  };
  const karaoke = (box, text) => { box.innerHTML = text.split(/\s+/).map(w => `<span class="kw">${esc(w)}</span>`).join(" "); return [...box.querySelectorAll(".kw")]; };
  /* شريط حالة الهاتف، وبقعة الضوء، ومؤشر اللمس: تُضاف إلى كل شاشة */
  const MOCK_X = `<div class="m-sbar"><b>9:41</b><i class="m-isl"></i><span class="m-ind"><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.6 5.6 9.1a3.4 3.4 0 0 1 4.8 0z"/><path d="M3.3 6.8a6.6 6.6 0 0 1 9.4 0l-1.5 1.5a4.5 4.5 0 0 0-6.4 0z"/><path d="M1 4.5a9.9 9.9 0 0 1 14 0l-1.5 1.5a7.8 7.8 0 0 0-11 0z"/></svg><svg width="27" height="12" viewBox="0 0 27 12" fill="currentColor"><rect x=".6" y=".6" width="22.8" height="10.8" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".4"/><rect x="2.2" y="2.2" width="17" height="7.6" rx="2"/><path d="M25 4.2v3.6a1.9 1.9 0 0 0 0-3.6z" opacity=".4"/></svg></span></div><div class="m-spot"></div><div class="m-hand"></div>`;
  let zt = 0;
  function focusOn(stage, x, y, w, h) {
    const sp = stage.querySelector(".m-spot"); if (!sp || (w > 320 && h > 380)) return;
    const p = 8; Object.assign(sp.style, { left: x - p + "px", top: y - p + "px", width: w + 2 * p + "px", height: h + 2 * p + "px" }); sp.classList.add("on");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { stage.style.transformOrigin = `${Math.min(100, Math.max(0, (x + w / 2) / 3.6))}% ${Math.min(100, Math.max(0, (y + h / 2) / 7.8))}%`; stage.classList.add("zoom"); }
    clearTimeout(zt); zt = setTimeout(() => { sp.classList.remove("on"); stage.classList.remove("zoom"); }, 1600);
  }
  /* موقع العنصر داخل شاشة الهاتف نفسها، فيبقى المؤشر دقيقاً والهاتف مائل */
  const mockRect = (t, m) => { let x = 0, y = 0, e = t; while (e && e !== m && e.offsetParent !== undefined) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return e === m ? { x, y, w: t.offsetWidth, h: t.offsetHeight } : null; };
  function hand(stage, sel, then) {
    const t = stage.querySelector(sel), h = stage.querySelector(".m-hand"), m = stage.querySelector(".mock"); if (!t || !h || !m) { then && then(); return; }
    let q = mockRect(t, m); if (!q) { const sr = m.getBoundingClientRect(), b = t.getBoundingClientRect(), sc = sr.width / 360; q = { x: (b.left - sr.left) / sc, y: (b.top - sr.top) / sc, w: b.width / sc, h: b.height / sc }; }
    const { x, y, w } = q, hh = q.h;
    h.style.opacity = 1; h.style.transform = `translate(${x + w / 2 - 18}px,${y + hh / 2 - 18}px)`;
    focusOn(stage, x, y, w, hh);
    return h;
  }
  function act(stage, a) {
    const [, kind, sel, x, y] = a;
    if (kind === "screen") { const m = stage.querySelector(".mock"); if (!m) return; m.innerHTML = sel() + MOCK_X; m.classList.remove("m-swap"); void m.offsetWidth; m.classList.add("m-swap"); return; }
    const t = stage.querySelector(sel);
    if (kind === "show") { t && t.classList.add("in"); }
    else if (kind === "cls") { t && t.classList.add(x); }
    else if (kind === "point") { hand(stage, sel); }
    else if (kind === "tap") {
      const hd = hand(stage, sel);
      setTimeout(() => { if (hd) { hd.classList.remove("tap"); void hd.offsetWidth; hd.classList.add("tap"); } if (!t || !t.isConnected) return; t.classList.add("m-press"); const rp = document.createElement("span"); rp.className = "m-rip"; t.style.position = t.style.position || "relative"; t.appendChild(rp); setTimeout(() => { t.classList.remove("m-press"); rp.remove(); }, 650); typeof x === "function" && x(); }, 620);
    }
    else if (kind === "type") { if (!t) return; let k = 0; const base = y ? t.textContent : ""; const h = setInterval(() => { if (!document.body.contains(t)) return clearInterval(h); k++; t.textContent = base + x.slice(0, k); const wc = stage.querySelector("#m-wc"); if (wc) wc.textContent = (t.textContent.match(/\S+/g) || []).length + " كلمة"; if (k >= x.length) clearInterval(h); }, 45); }
    else if (kind === "count") { if (!t) return; let k = 0; const h = setInterval(() => { k++; t.textContent = k; if (k >= x) clearInterval(h); }, 70); }
    else if (kind === "tick2") { if (!t) return; let n = 60; const h = setInterval(() => { if (!document.body.contains(t) || n <= 44) return clearInterval(h); n--; t.textContent = n; }, 1000); }
    else if (kind === "tick") { if (!t) return; let s = 420; const h = setInterval(() => { if (!document.body.contains(t)) return clearInterval(h); s--; t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 1000); }
  }
  function scene() {
    stopAll(); const my = token;
    if (i >= SCENES.length) { if (!miniName) { S.tourAt = 0; save(false); } return miniName ? close() : quiz(0, 0); }
    const sc = SCENES[i];
    if (!miniName && S.tourAt !== i) { S.tourAt = i; save(false); }
    const grp = miniName ? "شرح سريع: " + miniName : (TOUR_GROUPS.filter(([, k]) => SCENES.findIndex(x => x.key === k) <= i).pop() || ["تعلم كيف تتعلم"])[0];
    el.style.setProperty("--tc", sc.c || "#5B5BF6");
    shell(`<div class="tdev"><i class="tbtn b1"></i><i class="tbtn b2"></i><i class="tbtn b3"></i><i class="tbtn b4"></i><div class="tframe"><div class="tstage" id="tstage"><div class="mock">${sc.html()}${MOCK_X}</div></div><i class="tglass"></i><i class="thome"></i></div></div>
      <div class="tcap"><div class="tkick"><span class="tbadge">${esc(grp)}</span><span>${i + 1} من ${SCENES.length}</span><span class="tleft" id="tleft"></span></div><h2>${sc.title}</h2><p id="kar"></p></div>`,
      `<div class="tctl"><button class="tc-s" id="tprev" aria-label="السابق" ${i ? "" : "disabled"}>${ic("back")}</button>
       <button class="tc-p" id="tplay" aria-label="${playing ? "إيقاف" : "تشغيل"}">${ic(playing ? "pause" : "play")}</button>
       <button class="tc-s" id="tnext" aria-label="التالي">${ic("chev")}</button></div><p class="tiny" id="tnote"></p>`);
    const stage = $("#tstage"), words = karaoke($("#kar"), sc.text), bar = $("#ts" + i);
    const fit = () => { const body = el.querySelector(".tour-body"); if (!body) return; if (innerWidth >= 760) { /* شاشة عريضة: الشرح بجانب الهاتف، فيأخذ الهاتف الارتفاع كله */ const k2 = el.querySelector("#kar"); if (k2) k2.style.maxHeight = ""; el.style.setProperty("--tfh", Math.round(Math.max(300, Math.min(780, body.clientHeight - 34))) + "px"); const m2 = stage.querySelector(".mock"); if (m2) { m2.style.transform = "none"; m2.style.zoom = stage.clientWidth / 360; } return; } const cap = el.querySelector(".tcap"), kp = el.querySelector("#kar"); const lh = kp ? parseFloat(getComputedStyle(kp).lineHeight) || 26 : 26; if (kp) kp.style.maxHeight = ""; const need = cap && kp ? cap.scrollHeight - kp.clientHeight + Math.min(kp.scrollHeight, lh * 3 + 2) + 22 : 150; if (kp && kp.scrollHeight > lh * 3 + 2 && body.clientHeight - (cap.scrollHeight - kp.clientHeight + kp.scrollHeight + 22) < 330) kp.style.maxHeight = (lh * 3 + 2) + "px"; const tfh = Math.round(Math.max(230, Math.min(700, body.clientHeight - need - 34))) /* 34 = هوامش الهاتف 20 + إطاره 14 */; el.style.setProperty("--tfh", tfh + "px"); if (kp && !kp.style.maxHeight) { const ov = kp.scrollHeight - kp.clientHeight; if (ov > 0 && tfh > 230) el.style.setProperty("--tfh", Math.max(230, tfh - ov - 2) + "px"); } const m = stage.querySelector(".mock"); if (m) { m.style.transform = "none"; m.style.zoom = stage.clientWidth / 360; } /* zoom بدل scale: النص يُرسم بمقاسه الفعلي فيكون أوضح */ };
    fit(); window.__tourFit = fit;
    const tfr = el.querySelector(".tframe"); if (tfr) { tfr.title = "اضغط لعرض الشاشة بحجمها الكامل"; tfr.onclick = openFull; }
    el.querySelector(".p-top").insertAdjacentHTML("beforeend", `<button class="chb" id="trate" aria-label="سرعة الشرح">${ic("timer")} ${rateLbl(TRATE())}</button>`);
    $("#trate").onclick = () => { const L = [1, 1.25, 1.5, 0.75], r = L[(L.indexOf(TRATE()) + 1) % L.length]; S.trate = r; save(false); $("#trate").innerHTML = ic("timer") + " " + rateLbl(r); AUD.forEach(a => { try { a.playbackRate = r; } catch (e) {} }); };
    if (!miniName) { el.querySelector(".p-top").insertAdjacentHTML("beforeend", `<button class="chb" id="tch">${ic("layers")} الفصول</button>`); $("#tch").onclick = chapters; }
    $("#tprev").onclick = () => { if (i > 0) { i--; scene(); } };
    $("#tnext").onclick = () => { i++; scene(); };
    $("#tplay").onclick = () => { playing = !playing; scene(); };
    /* estDur أقصر من صوت حامد الفعلي بنحو 30%، ومعه 1.4 ثانية بين كل مشهدين */
    const TR = TRATE(), D = estDur(sc.say, TR), later = SCENES.slice(i + 1).reduce((a, x) => a + estDur(x.say, TR) * 1.3 + 1.4, 0), tl = $("#tleft");
    const showLeft = f => { if (!tl) return; const s = Math.max(0, Math.round(later + (1 - Math.min(1, f)) * D * 1.3)); tl.textContent = `نحو ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} متبقية`; };
    showLeft(0);
    if (!playing) { words.forEach(w => w.classList.add("on")); sc.acts.forEach(a => act(stage, a)); bar.style.width = "100%"; return; }
    let ended = false, voice = true, fa = 0;
    const nx = SCENES[i + 1];
    if (nx) setTimeout(() => { if (my !== token) return; nx.say.split(/\{([^}]+)\}/).map((t, k) => [k % 2 ? "en" : "ar", t.trim()]).filter(x => x[1] && /[\p{L}\p{N}]/u.test(x[1])).forEach(([l, t]) => { const u = clipUrl(l, t); if (u) fetch(u).catch(() => {}); }); }, 1500);
    speakAr(sc.say, TR).then(r => { if (my !== token) return;
      if (r === "blocked") { playing = false; words.forEach(w => w.classList.add("on")); sc.acts.forEach(a => act(stage, a)); bar.style.width = "100%"; cancelAnimationFrame(raf); $("#tplay").innerHTML = ic("play"); $("#tplay").setAttribute("aria-label", "تشغيل"); $("#tnote").textContent = "المتصفح أوقف الصوت. اضغط «تشغيل» لتسمع الشرح."; return; }
      ended = true; if (r === null) { voice = false; $("#tnote").textContent = "لا يوجد صوت عربي في جهازك. اقرأ الشرح، أو ثبّت صوتاً عربياً من إعدادات النطق."; } });
    const t0 = performance.now(), done = new Set();
    const loop = now => {
      if (my !== token) return;
      const el2 = (now - t0) / 1000; let f = el2 / D;
      const sp = voice && !ended ? speakProgress() : null;
      if (sp !== null) { fa = Math.max(fa, sp); f = Math.min(fa, .99); }
      else if (voice && !ended) f = Math.min(f, .97); else if (!voice) ended = el2 >= D;
      if (ended) f = Math.max(f, 1);
      sc.acts.forEach((a, k) => { if (!done.has(k) && a[0] <= f) { done.add(k); act(stage, a); } });
      const n = Math.floor(Math.min(1, f) * words.length); words.forEach((w, k) => { w.classList.toggle("on", k < n); w.classList.toggle("cur", k === n - 1 && f < 1); });
      showLeft(f);
      if (n > 0) { const kp = $("#kar"), lw = words[n - 1]; if (kp && lw && kp.scrollHeight > kp.clientHeight) { const y = lw.offsetTop - kp.offsetTop; if (y + lw.offsetHeight > kp.scrollTop + kp.clientHeight - 4 || y < kp.scrollTop) kp.scrollTo({ top: Math.max(0, y - kp.clientHeight / 3), behavior: "smooth" }); } }
      bar.style.width = Math.min(100, f * 100) + "%";
      if (f >= 1 && done.size === sc.acts.length) { setTimeout(() => { if (my === token && playing) { i++; scene(); } }, 1400); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function chapters() {
    stopAll();
    const starts = TOUR_GROUPS.map(([g, k]) => [g, SCENES.findIndex(x => x.key === k)]);
    const sh = document.createElement("div"); sh.className = "chsheet";
    sh.innerHTML = `<div class="chdim"></div><div class="chpanel"><div class="grab"></div><div class="row" style="justify-content:space-between"><b style="font-size:18px">اختر المشهد</b><button class="x" id="chx" aria-label="إغلاق">${ic("x")}</button></div><div class="chlist">${SCENES.map((x, k) => { const g = starts.find(st => st[1] === k); return (g ? `<div class="cg">${g[0]}</div>` : "") + `<button class="ci ${k < i ? "done" : k === i ? "cur" : ""}" data-i="${k}"><span class="cn">${k + 1}</span><span class="ct">${x.title}</span>${k === i ? `<span class="nw">الآن</span>` : ""}</button>`; }).join("")}</div></div>`;
    el.appendChild(sh);
    const cur = sh.querySelector(".ci.cur"); if (cur) cur.scrollIntoView({ block: "center" });
    const shut = () => sh.remove();
    sh.querySelector(".chdim").onclick = () => { shut(); scene(); };
    sh.querySelector("#chx").onclick = () => { shut(); scene(); };
    sh.querySelectorAll(".ci").forEach(b => b.onclick = () => { i = +b.dataset.i; playing = true; shut(); scene(); });
  }
  function quiz(q, right) {
    stopAll(); const my = token;
    if (q >= TOUR_QUIZ.length) return tryOffer(right);
    const [qq, opts, ans, say, ansSay] = TOUR_QUIZ[q];
    shell(`<div class="kicker">اختبار صغير · ${q + 1} من ${TOUR_QUIZ.length}</div><div class="q" id="kar"></div><div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${"ABC"[k]}</span><span>${o}</span></button>`).join("")}</div>`, `<div id="qf"></div>`);
    const words = karaoke($("#kar"), qq); words.forEach(w => w.classList.add("on"));
    speakAr(say, TRATE());
    el.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (my !== token) return; const k = +b.dataset.k, ok = k === ans;
      el.querySelectorAll(".opt").forEach((x, j) => { x.disabled = true; if (j === ans) x.classList.add("right"); else if (j === k) x.classList.add("wrong"); });
      stopVoice(); speakAr(ok ? "أَحْسَنْتَ." : "لَيْسَتْ هَذِهِ. الصَّحِيحُ: " + ansSay, TRATE());
      $("#qf").innerHTML = `<div class="sheet ${ok ? "ok" : "bad"}"><div class="fb ${ok ? "ok" : "bad"}"><span class="ic">${ic(ok ? "check" : "x")}</span><div>${ok ? "أحسنت!" : "الصحيح: " + opts[ans]}</div></div><button class="btn ${ok ? "ok" : "bad"}" id="qn">متابعة</button></div>`;
      $("#qn").onclick = () => quiz(q + 1, right + (ok ? 1 : 0));
    });
  }
  function tryOffer(right) {
    stopAll(); S.tourDone = 1; S.tourAt = 0; save();
    const say = "أَنْهَيْتَ الْجَوْلَةَ. هَلْ تُرِيدُ أَنْ تُجَرِّبَ بِنَفْسِكَ؟";
    shell(`<div class="done-big"><div class="burst">${ic("check")}</div><div class="q">أنهيت الجولة! ${right}/${TOUR_QUIZ.length} في الاختبار</div><p class="muted" id="kar"></p></div>`,
      `<button class="btn pri" id="ttry" style="margin-bottom:10px">${ic("hand")} جرّب بنفسك</button><button class="btn sec" id="tskip">لا، شكراً</button>`);
    karaoke($("#kar"), "هل تريد أن تجرب بنفسك؟ ندخل درساً حقيقياً، وأنا أشير لك إلى كل زر.").forEach(w => w.classList.add("on"));
    speakAr(say, TRATE());
    $("#ttry").onclick = () => { stopAll(); el.remove(); document.body.style.overflow = ""; S.tourOffered = 1; save(); startTry(); };
    $("#tskip").onclick = () => askQ();
  }
  function askQ() {
    stopAll(); const my = token;
    shell(`<div class="done-big" style="padding-top:10px"><div class="burst" style="background:var(--pri)">${ic("spark")}</div><div class="q">هل لديك أي سؤال؟</div></div>
      <div id="qa"></div>`,
      `<div class="row"><input class="inp" id="tq" placeholder="اكتب سؤالك عن طريقة الاستخدام" style="direction:rtl;text-align:right;font-size:16px;padding:13px"><button class="btn" id="tqs" style="width:56px;flex:none" aria-label="إرسال">${ic("fwd")}</button></div><button class="btn sec" id="tend" style="margin-top:10px">لا، لنبدأ التعلم</button>`);
    speakAr("هَلْ لَدَيْكَ أَيُّ سُؤَالٍ؟ اُكْتُبْهُ هُنَا، وَسَأُجِيبُكَ.");
    const send = async () => {
      const q = $("#tq").value.trim(); if (!q) return; $("#tq").value = "";
      const qa = $("#qa"); qa.insertAdjacentHTML("beforeend", `<div class="ex" style="margin-inline-start:40px;background:var(--pri-soft);box-shadow:none">${esc(q)}</div><div class="card"><p class="tcapp" style="margin:0">…</p></div>`);
      const box = qa.lastElementChild.querySelector("p");
      let a = null;
      if (aiReady()) { try { a = (await askAI(CHAT_SYS + "\nThe user just finished the site tour and asks how to use the website. Site sections: الرئيسية (درس اليوم), المسار (المستويات والفصول واختبار الفصل), التدريب (12 مهمة وبطاقات الاستراتيجية والقواعد), المراجعة (المراجعة الذكية والألعاب ومراجعة اليوم), حسابي (المسار A2/B1، تاريخ البداية، سرعة النطق)، وزر اسأل. Answer in 2-4 short Arabic sentences. Also give a fully vowelized (تشكيل) copy for text-to-speech. Reply as JSON only: {\"text\":\"...\",\"say\":\"...\"}", [{ role: "user", content: q }], 600)); } catch (e) { a = null; } }
      let text, say;
      if (a) { try { const j = JSON.parse(a.slice(a.indexOf("{"), a.lastIndexOf("}") + 1)); text = j.text; say = j.say || j.text; } catch (e) { text = say = a; } }
      else { const f = TOUR_FAQ.find(([re]) => re.test(q)); text = f ? f[1] : "سؤال جيد. اضغط زر «اسأل» في أي صفحة، والمساعد يجيبك بالتفصيل."; say = f ? f[2] : "سُؤَالٌ جَيِّدٌ. اِضْغَطْ زِرَّ: اِسْأَلْ، فِي أَيِّ صَفْحَةٍ، وَالْمُسَاعِدُ يُجِيبُكَ بِالتَّفْصِيلِ."; }
      const ws = karaoke(box, text); const D = estDur(say, TRATE()), t0 = performance.now(); let fin = false;
      speakAr(say, TRATE()).then(() => fin = true);
      const step = now => { if (my !== token) return; let f = (now - t0) / 1000 / D; const sp = fin ? null : speakProgress(); if (sp !== null) f = Math.min(sp, .99); else if (!fin) f = Math.min(f, .97); else f = 1; const n = Math.floor(f * ws.length); ws.forEach((w, k) => w.classList.toggle("on", k < n)); if (f < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
      $(".tour-body").scrollTop = 1e6;
    };
    $("#tqs").onclick = send; $("#tq").onkeydown = e => { if (e.key === "Enter") send(); };
    $("#tend").onclick = close;
  }
  /* عرض الشاشة بحجمها الكامل: نسخة من شاشة الهاتف، والجولة متوقفة حتى تُغلق */
  function openFull() {
    const m = el.querySelector(".mock"); if (!m || el.querySelector(".tzv")) return;
    stopAll(); playing = false; const pb = $("#tplay"); if (pb) { pb.innerHTML = ic("play"); pb.setAttribute("aria-label", "تشغيل"); }
    const c = m.cloneNode(true); c.querySelectorAll(".m-hand,.m-spot").forEach(x => x.remove()); c.classList.remove("m-swap"); c.style.transform = "none";
    c.style.zoom = Math.min(1.15, (Math.min(innerWidth, 560) - 40) / 360, innerWidth >= 760 ? (innerHeight - 120) / 780 : 9); /* الكمبيوتر: الشاشة كلها في النافذة. الجوال: بعرض الشاشة، مع تمرير */
    const ov = document.createElement("div"); ov.className = "tzv";
    ov.innerHTML = `<div class="tzv-bar"><b>الشاشة بحجمها الكامل</b><button class="x" aria-label="إغلاق">${ic("x")}</button></div><div class="tzv-body"></div><p class="tiny tzv-hint">بعد الإغلاق اضغط «تشغيل» لتكمل المشهد</p>`;
    ov.querySelector(".tzv-body").appendChild(c); el.appendChild(ov);
    const shut = () => ov.remove(); ov.querySelector(".x").onclick = shut; ov.onclick = e => { if (e.target === ov || e.target.classList.contains("tzv-body")) shut(); };
  }
  /* لوحة المفاتيح: المسافة تشغيل/إيقاف، والسهم الأيسر التالي، والأيمن السابق (الاتجاه العربي) */
  function onKey(e) {
    if (!el.isConnected) return;
    const zv = el.querySelector(".tzv"); if (zv) { if (e.key === "Escape") { e.preventDefault(); zv.remove(); } return; }
    if (el.querySelector(".chsheet") || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") || !$("#tplay")) return;
    if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); $("#tplay").click(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); $("#tnext").click(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); if (!$("#tprev").disabled) $("#tprev").click(); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
  }
  document.addEventListener("keydown", onKey);
  /* السحب على الجوال: إلى اليمين للتالي، وإلى اليسار للسابق */
  let tx0 = 0, ty0 = 0, tt0 = 0;
  el.addEventListener("touchstart", e => { const t = e.touches[0]; tx0 = t.clientX; ty0 = t.clientY; tt0 = Date.now(); }, { passive: true });
  el.addEventListener("touchend", e => {
    if (el.querySelector(".tzv,.chsheet") || !$("#tplay")) return;
    const t = e.changedTouches[0], dx = t.clientX - tx0, dy = t.clientY - ty0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - tt0 < 700) { if (dx > 0) $("#tnext").click(); else if (!$("#tprev").disabled) $("#tprev").click(); }
  }, { passive: true });
  /* تكملة الجولة من حيث توقفت */
  function resumeAsk() {
    const k = S.tourAt;
    shell(`<div class="done-big" style="padding-top:20px"><div class="burst" style="background:var(--pri)">${ic("play")}</div><div class="q">تكمل من حيث توقفت؟</div><p class="muted">توقفت عند المشهد ${k + 1} من ${SCENES.length}: ${esc(SCENES[k].title)}</p></div>`,
      `<button class="btn pri" id="tres" style="margin-bottom:10px">${ic("play")} أكمل من المشهد ${k + 1}</button><button class="btn sec" id="tbeg">ابدأ من الأول</button>`);
    $("#tres").onclick = () => { i = k; scene(); };
    $("#tbeg").onclick = () => { i = 0; scene(); };
  }
  if (!miniName && !from && S.tourAt > 0 && S.tourAt < SCENES.length) resumeAsk(); else scene();
}

/* --- جرّب بنفسك: درس حقيقي مع إشارات --- */
let TRY = false;
const TRY_TIPS = {
  intro: ["#nx", "اقرأ هدف اليوم، ثم اضغط «ابدأ»", "اِقْرَأْ هَدَفَ الْيَوْمِ، ثُمَّ اضْغَطْ: اِبْدَأْ."], word: [".wcard .spk", "اضغط زر الصوت لتسمع النطق", "اِضْغَطْ زِرَّ الصَّوْتِ، لِتَسْمَعَ النُّطْقَ."], wmean: [".opt", "اختر المعنى الصحيح، ثم «تحقق»", "اِخْتَرِ الْمَعْنَى الصَّحِيحَ، ثُمَّ اضْغَطْ: تَحَقَّقْ."],
  wfill: [".opt", "اختر الكلمة المناسبة للجملة", "اِخْتَرِ الْكَلِمَةَ الْمُنَاسِبَةَ لِلْجُمْلَةِ."], ridea: ["#nx", "اقرأ الفكرة ببساطة، ثم «متابعة»", "اِقْرَأِ الْفِكْرَةَ، ثُمَّ اضْغَطْ: مُتَابَعَةٌ."], gfill: [".inp", "اكتب الكلمة الناقصة هنا", "اُكْتُبِ الْكَلِمَةَ النَّاقِصَةَ هُنَا."],
  bas: ["#bk .tok", "اضغط الكلمات بالترتيب الصحيح", "اِضْغَطِ الْكَلِمَاتِ بِالتَّرْتِيبِ الصَّحِيحِ."], task: [".step", "علّم الخطوة بعد أن تنجزها", "ضَعْ عَلَامَةً عَلَى الْخُطْوَةِ، بَعْدَ أَنْ تُنْجِزَهَا."], done: ["#rc", "اضغط هنا لتراجع ما تعلمته", "اِضْغَطْ هُنَا، لِتُرَاجِعَ مَا تَعَلَّمْتَهُ."],
};
function startTry() { TRY = { seen: {} }; openLessonP(Math.max(1, Math.min(nextDay(), 112))); toast("وضع التجربة: اتبع الإشارات البرتقالية"); }
function tryMark() {
  if (!TRY || !P) return;
  document.querySelectorAll(".coach").forEach(e => e.remove());
  const s = P.steps[P.i]; if (!s) return; const tip = TRY_TIPS[s.t]; if (!tip || TRY.seen[s.t]) return;
  TRY.seen[s.t] = 1;
  setTimeout(() => {
    const t = $(tip[0]); if (!t) return; const r = t.getBoundingClientRect();
    const c = document.createElement("div"); c.className = "coach";
    c.innerHTML = `<span class="coach-ring" style="left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px"></span><span class="coach-tip" style="top:${r.bottom + 14 > innerHeight - 120 ? r.top - 64 : r.bottom + 14}px">${tip[1]}</span>`;
    document.body.appendChild(c); c.onclick = () => c.remove(); setTimeout(() => c.remove(), 6000);
    stopVoice(); speakAr(tip[2]);
  }, 900);
  if (Object.keys(TRY.seen).length >= Object.keys(TRY_TIPS).length) TRY = false;
}


/* --- جولة مصغّرة لكل نوع تمرين (أول دخول) --- */
const MINI = {
  cw: [
    { title: "إكمال الكلمات", text: "هنا فقرة فيها كلمات ناقص نصفها: Students who wo__ part-time often le__ to manage their time. نضغط الفراغ الأول ونكتب rk فتصبح work، وفي الثاني تصبح learn. والمعنى: الطلاب الذين يعملون بدوام جزئي يتعلمون تنظيم وقتهم.",
      say: "هُنَا فِقْرَةٌ فِيهَا كَلِمَاتٌ نَاقِصٌ نِصْفُهَا. نَضْغَطُ الْفَرَاغَ الْأَوَّلَ، وَنَكْتُبُ الْحُرُوفَ النَّاقِصَةَ، فَتُصْبِحُ: {work}. وَفِي الثَّانِي تُصْبِحُ: {learn}. وَمَعْنَى الْجُمْلَةِ: الطُّلَّابُ الَّذِينَ يَعْمَلُونَ بِدَوَامٍ جُزْئِيٍّ، يَتَعَلَّمُونَ تَنْظِيمَ وَقْتِهِمْ.",
      html: () => M.top(20) + `<div class="p-body"><div class="kicker">أكمل الحروف الناقصة</div><p class="en" dir="ltr" style="font-size:18px;line-height:2.2">Students who wo<input class="cwi" id="m-w1" size="3" readonly> part-time often le<input class="cwi" id="m-w2" size="3" readonly> to manage their time.</p></div>` + M.foot("تحقق", "m-ck"),
      acts: [[.22, "tap", "#m-w1"], [.28, "type", "#m-w1", "rk"], [.42, "tap", "#m-w2"], [.48, "type", "#m-w2", "arn"]] },
    { title: "النتيجة", text: "نضغط تحقق: الأولى work صحيحة بالأخضر. والثانية كُتبت rn ونقصها حرف، فظهرت بالأحمر، والصحيح learn.",
      say: "نَضْغَطُ: تَحَقَّقْ. الْأُولَى صَحِيحَةٌ بِالْأَخْضَرِ. وَالثَّانِيَةُ نَقَصَهَا حَرْفٌ، فَظَهَرَتْ بِالْأَحْمَرِ، وَالصَّحِيحُ: {learn}.",
      html: () => M.top(20) + `<div class="p-body"><div class="kicker">أكمل الحروف الناقصة</div><p class="en" dir="ltr" style="font-size:18px;line-height:2.2">Students who wo<input class="cwi" id="m-w1" size="3" value="rk" readonly> part-time often le<input class="cwi" id="m-w2" size="3" value="rn" readonly> to manage their time.</p><p class="hid" id="m-fx" style="color:var(--bad)">الصحيح: <span class="en">learn</span></p></div>` + M.foot("تحقق", "m-ck"),
      acts: [[.2, "tap", "#m-ck", () => { $("#m-w1").classList.add("cw-ok"); $("#m-w2").classList.add("cw-bad"); }], [.5, "show", "#m-fx"]] },
  ],
  dict: [
    { title: "اسمع واكتب", text: "نضغط زر الصوت فنسمع: The class starts at nine، أي: يبدأ الصف الساعة التاسعة. ثم نكتب ما سمعناه. ويمكنك أن تسمعها أكثر من مرة.",
      say: "نَضْغَطُ زِرَّ الصَّوْتِ، فَنَسْمَعُ: {The class starts at nine.} أَيْ: يَبْدَأُ الصَّفُّ السَّاعَةَ التَّاسِعَةَ. ثُمَّ نَكْتُبُ مَا سَمِعْنَاهُ، وَيُمْكِنُكَ أَنْ تَسْمَعَهَا أَكْثَرَ مِنْ مَرَّةٍ.",
      html: () => M.top(30) + `<div class="p-body"><div class="kicker">اسمع واكتب الجملة</div><div style="text-align:center;margin:20px 0;position:relative"><button class="spk" id="m-spk" style="width:72px;height:72px">${ic("vol")}</button><span class="m-waves" id="m-waves" style="inset:auto;left:calc(50% - 42px);top:-6px;width:84px;height:84px"></span></div><div class="inp en" id="m-ed" dir="ltr" style="min-height:70px;font-size:17px"></div></div>` + M.foot("تحقق", "m-ck"),
      acts: [[.12, "tap", "#m-spk", () => $("#m-waves").classList.add("on")], [.62, "type", "#m-ed", "The class start at nine."]] },
    { title: "ما فاتك", text: "كتبنا start بدل starts. نضغط تحقق، فيظلل الموقع الكلمة الصحيحة starts، لننتبه لحرف s في المرة القادمة.",
      say: "كَتَبْنَا الْفِعْلَ دُونَ حَرْفِ {s}. نَضْغَطُ: تَحَقَّقْ، فَيُظَلِّلُ الْمَوْقِعُ الْكَلِمَةَ الصَّحِيحَةَ: {starts}، لِنَنْتَبِهَ لَهَا فِي الْمَرَّةِ الْقَادِمَةِ.",
      html: () => M.top(30) + `<div class="p-body"><div class="kicker">اسمع واكتب الجملة</div><div class="inp en" dir="ltr" style="min-height:70px;font-size:17px;margin-top:20px">The class start at nine.</div><div class="card hid" id="m-res" dir="ltr" style="font-size:18px">The class <b style="background:var(--bad-soft);color:var(--bad);padding:0 4px;border-radius:6px">starts</b> at nine.</div></div>` + M.foot("تحقق", "m-ck"),
      acts: [[.3, "tap", "#m-ck"], [.45, "show", "#m-res"]] },
  ],
  bas: [
    { title: "ترتيب الجمل", text: "الكلمات مخلوطة: it, sent, I, yesterday. نضغطها بالترتيب: I sent it yesterday، أي: أرسلته أمس. وإذا أخطأت، اضغط الكلمة في الأعلى لتعيدها.",
      say: "الْكَلِمَاتُ مَخْلُوطَةٌ. نَضْغَطُهَا بِالتَّرْتِيبِ: {I sent it yesterday.} أَيْ: أَرْسَلْتُهُ أَمْسِ. وَإِذَا أَخْطَأْتَ، فَاضْغَطِ الْكَلِمَةَ فِي الْأَعْلَى لِتُعِيدَهَا.",
      html: () => M.top(40) + `<div class="p-body"><div class="kicker">رتّب الكلمات</div><div class="bank ans" id="m-ans" dir="ltr"></div><div class="bank" dir="ltr">${["it", "sent", "I", "yesterday"].map((t, i) => `<button class="tok" id="m-k${i}">${t}</button>`).join("")}</div></div>` + M.foot("تحقق", "m-ck"),
      acts: [2, 1, 0, 3].map((k, j) => [.12 + j * .1, "tap", `#m-k${k}`, () => { const b = $(`#m-k${k}`); $("#m-ans").insertAdjacentHTML("beforeend", `<span class="tok">${b.textContent}</span>`); b.classList.add("used"); }]).concat([[.8, "tap", "#m-ck"]]) },
  ],
  email: [
    { title: "كتابة الإيميل", text: "الموقف: تكتب لأستاذك Lee تسأل عن موعد تسليم التقرير. المؤقت 7 دقائق. نضغط العبارة الجاهزة Dear Professor، ثم نكتب: I am writing to ask about the deadline، أي: أكتب لأسأل عن موعد التسليم.",
      say: "الْمَوْقِفُ: تَكْتُبُ لِأُسْتَاذِكَ، تَسْأَلُ عَنْ مَوْعِدِ تَسْلِيمِ التَّقْرِيرِ. الْمُؤَقِّتُ سَبْعُ دَقَائِقَ. نَضْغَطُ الْعِبَارَةَ الْجَاهِزَةَ: {Dear Professor}، ثُمَّ نَكْتُبُ: {I am writing to ask about the deadline.} أَيْ: أَكْتُبُ لِأَسْأَلَ عَنْ مَوْعِدِ التَّسْلِيمِ.",
      html: () => SCENES.find(s => s.key === "write").html(),
      acts: [[.05, "tick", "#m-clk"], [.38, "tap", "#m-chip", () => { $("#m-ed").textContent = "Dear Professor Lee,\n"; }], [.5, "type", "#m-ed", "I am writing to ask about the deadline.", true]] },
    { title: "النموذج والتقييم", text: "عندما تنتهي تقرأ الإيميل النموذجي وتقارن. ثم يقيّمك المساعد، هنا 4 من 5، مع نصيحة: أضف سبباً واضحاً لطلبك.",
      say: "عِنْدَمَا تَنْتَهِي، تَقْرَأُ الْإِيمِيلَ النَّمُوذَجِيَّ وَتُقَارِنُ. ثُمَّ يُقَيِّمُكَ الْمُسَاعِدُ، هُنَا: أَرْبَعَةٌ مِنْ خَمْسَةٍ، مَعَ نَصِيحَةٍ: أَضِفْ سَبَبًا وَاضِحًا لِطَلَبِكَ.",
      html: () => M.top(80) + `<div class="p-body"><div class="kicker">الإيميل النموذجي</div><div class="card hid en" id="m-mod" dir="ltr" style="font-size:14px;line-height:1.7">Dear Professor Lee,<br>I am writing to ask about the deadline for the final report...</div><div class="card hid" id="m-ev"><div class="row"><div class="burst" style="width:48px;height:48px;border-radius:16px;margin:0;font-size:20px;font-weight:600">4</div><b>تقييم المساعد: 4 من 5</b></div><p class="small" style="margin:8px 0 0">أضف سبباً واضحاً لطلبك.</p></div></div>`,
      acts: [[.05, "show", "#m-mod"], [.4, "show", "#m-ev"]] },
  ],
  disc: [
    { title: "النقاش الأكاديمي", text: "سؤال الأستاذ: هل يجب منع الهواتف في الصفوف؟ سارة تقول: نعم، لأنها تشتت الطلاب. وعمر يقول: لا، لأنها تساعدنا في البحث. ثم تكتب رأيك في 10 دقائق، مثل: I agree with Sara because، مع سببين ومثال.",
      say: "سُؤَالُ الْأُسْتَاذِ: هَلْ يَجِبُ مَنْعُ الْهَوَاتِفِ فِي الصُّفُوفِ؟ سَارَةُ تَقُولُ: نَعَمْ، لِأَنَّهَا تُشَتِّتُ الطُّلَّابَ. وَعُمَرُ يَقُولُ: لَا، لِأَنَّهَا تُسَاعِدُنَا فِي الْبَحْثِ. ثُمَّ تَكْتُبُ رَأْيَكَ فِي عَشْرِ دَقَائِقَ، مِثْلَ: {I agree with Sara because}، مَعَ سَبَبَيْنِ وَمِثَالٍ.",
      html: () => M.top(30) + `<div class="p-body"><div class="card hid" id="m-pr"><b>الأستاذ:</b> <span class="en">Should phones be banned in classrooms?</span></div><div class="ex hid" id="m-s1"><b>Sara:</b> <span class="en">Yes, they distract students.</span></div><div class="ex hid" id="m-s2"><b>Omar:</b> <span class="en">No, they help us search.</span></div><div class="inp en" id="m-ed" dir="ltr" style="min-height:90px;font-size:15px;margin-top:10px"></div></div>`,
      acts: [[.04, "show", "#m-pr"], [.3, "show", "#m-s1"], [.48, "show", "#m-s2"], [.76, "type", "#m-ed", "I agree with Sara because..."]] },
  ],
  lr: [
    { title: "الترديد", text: "نسمع: The library opens at eight، أي: تفتح المكتبة الساعة الثامنة. نضغط الميكروفون ونعيدها بصوتنا، فيقارن الموقع، ويظهر: 100%، قلتها كاملة.",
      say: "نَسْمَعُ: {The library opens at eight.} أَيْ: تَفْتَحُ الْمَكْتَبَةُ السَّاعَةَ الثَّامِنَةَ. نَضْغَطُ الْمِيكْرُوفُونَ، وَنُعِيدُهَا بِصَوْتِنَا، فَيُقَارِنُ الْمَوْقِعُ، وَيَظْهَرُ: مِئَةٌ بِالْمِئَةِ، قُلْتَهَا كَامِلَةً.",
      html: () => M.top(30) + `<div class="p-body"><div class="kicker">اسمع ثم أعد</div><div class="card en" dir="ltr" style="font-size:18px;text-align:center">The library opens at eight.</div><div style="text-align:center;margin:26px 0;position:relative"><button class="spk" id="m-mic" style="width:80px;height:80px;background:var(--bad)">${ic("mic")}</button><span class="m-waves" id="m-waves" style="inset:auto;left:calc(50% - 46px);top:-6px;width:92px;height:92px"></span></div><div class="card hid" id="m-res"><b style="color:var(--ok)">✓ 100%</b> قلتها كاملة.</div></div>`,
      acts: [[.5, "tap", "#m-mic", () => $("#m-waves").classList.add("on")], [.8, "show", "#m-res"]] },
  ],
  iv: [
    { title: "المقابلة", text: "السؤال: Do you prefer working alone or in a team? أي: هل تفضل العمل وحدك أم مع فريق؟ نضغط الميكروفون ونجيب 45 ثانية، ثم نسمع تسجيلنا، ويقيّمنا المساعد: 4 من 5.",
      say: "السُّؤَالُ: {Do you prefer working alone or in a team?} أَيْ: هَلْ تُفَضِّلُ الْعَمَلَ وَحْدَكَ أَمْ مَعَ فَرِيقٍ؟ نَضْغَطُ الْمِيكْرُوفُونَ، وَنُجِيبُ خَمْسًا وَأَرْبَعِينَ ثَانِيَةً، ثُمَّ نَسْمَعُ تَسْجِيلَنَا، وَيُقَيِّمُنَا الْمُسَاعِدُ: أَرْبَعَةٌ مِنْ خَمْسَةٍ.",
      html: () => M.top(30) + `<div class="p-body"><div class="kicker">سؤال المقابلة</div><div class="card en" dir="ltr" style="font-size:17px">Do you prefer working alone or in a team?</div><div style="text-align:center;margin:20px 0;position:relative"><button class="spk" id="m-mic" style="width:80px;height:80px;background:var(--bad)">${ic("mic")}</button><span class="m-waves" id="m-waves" style="inset:auto;left:calc(50% - 46px);top:-6px;width:92px;height:92px"></span><div style="margin-top:12px"><span class="chip">${ic("timer")} <b id="m-clk">0:45</b></span></div></div><div class="card hid" id="m-ev"><b>تقييم المساعد: 4 من 5</b></div></div>`,
      acts: [[.5, "tap", "#m-mic", () => { $("#m-waves").classList.add("on"); let s = 45; const t = $("#m-clk"); const h = setInterval(() => { if (!document.body.contains(t) || s <= 30) return clearInterval(h); s--; t.textContent = "0:" + s; }, 300); }], [.88, "show", "#m-ev"]] },
  ],
  ext: [
    { title: "التدريب من مصادر مجانية", text: "هذه المهمة تحتاج نصوصاً طويلة. نضغط بطاقة الاستراتيجية أولاً لنعرف الوقت والخطوات، ثم نفتح رابطاً مثل Test Ninjas، ونحل 5 أسئلة، ونسجل نسبتنا.",
      say: "هَذِهِ الْمُهِمَّةُ تَحْتَاجُ نُصُوصًا طَوِيلَةً. نَضْغَطُ بِطَاقَةَ الِاسْتِرَاتِيجِيَّةِ أَوَّلًا، لِنَعْرِفَ الْوَقْتَ وَالْخُطُوَاتِ، ثُمَّ نَفْتَحُ رَابِطًا مِثْلَ: {Test Ninjas}، وَنَحُلُّ خَمْسَةَ أَسْئِلَةٍ، وَنُسَجِّلُ نِسْبَتَنَا.",
      html: () => `<div class="top"><h1>التدريب</h1></div><div class="screen"><button class="btn sec" id="m-card" style="margin-bottom:10px">${ic("target")} بطاقة الاستراتيجية</button><div class="links"><span class="lk" id="m-l1">${ic("ext")} Test Ninjas</span><span class="lk">${ic("ext")} TOEFLMock</span></div></div>`,
      acts: [[.3, "tap", "#m-card"], [.62, "tap", "#m-l1"]] },
  ],
};
MINI.fill = [
  { title: "أكمل الجملة", text: "ترى جملة فيها فراغ: I need to ___ for the exam، أي: أحتاج أن ___ للامتحان. والخيارات من كلماتك: prepare, enroll, delegate. نختار prepare، أي: أستعد، ثم تحقق، فيظهر بالأخضر.",
    say: "تَرَى جُمْلَةً فِيهَا فَرَاغٌ: {I need to, blank, for the exam.} أَيْ: أَحْتَاجُ أَنْ، فَرَاغٌ، لِلِامْتِحَانِ. وَالْخِيَارَاتُ مِنْ كَلِمَاتِكَ. نَخْتَارُ: {prepare}، أَيْ: أَسْتَعِدُّ، ثُمَّ: تَحَقَّقْ، فَيَظْهَرُ بِالْأَخْضَرِ.",
    html: () => M.top(20) + `<div class="p-body"><div class="kicker">اختر الكلمة المناسبة</div><div class="q en" dir="ltr" style="font-size:22px">I need to ____ for the exam.</div><div class="opts">${["enroll", "prepare", "delegate"].map((o, i) => `<button class="opt hid" id="m-o${i}"><span class="k">${"ABC"[i]}</span><span class="en">${o}</span></button>`).join("")}</div></div>
      <div class="p-foot" id="m-foot" style="position:absolute;left:0;right:0;bottom:4px"><button class="btn" id="m-ck">تحقق</button></div>`,
    acts: [[.3, "show", "#m-o0"], [.34, "show", "#m-o1"], [.38, "show", "#m-o2"], [.55, "tap", "#m-o1", () => $("#m-o1").classList.add("sel")], [.78, "tap", "#m-ck", () => { $("#m-o1").classList.replace("sel", "right"); $("#m-foot").innerHTML = `<div class="sheet ok"><div class="fb ok"><span class="ic">${ic("check")}</span><div>أحسنت!</div></div><button class="btn ok">متابعة</button></div>`; }]] },
];
MINI.match = [
  { title: "وصّل الكلمة بعكسها", text: "في عمودين كلمات وأضدادها. اضغط كلمة، ثم اضغط عكسها. مثال: increase أي يزيد، وعكسها decrease أي ينقص. فإذا كانت صحيحة تختفي الاثنتان، والخطأ يهتز بالأحمر.",
    say: "فِي عَمُودَيْنِ، كَلِمَاتٌ وَأَضْدَادُهَا. اِضْغَطْ كَلِمَةً، ثُمَّ اضْغَطْ عَكْسَهَا. مِثَالٌ: {increase}، أَيْ: يَزِيدُ، وَعَكْسُهَا: {decrease}، أَيْ: يَنْقُصُ. فَإِذَا كَانَتْ صَحِيحَةً تَخْتَفِي الِاثْنَتَانِ، وَالْخَطَأُ يَهْتَزُّ بِالْأَحْمَرِ.",
    html: () => M.top(50) + `<div class="p-body"><div class="kicker">وصّل كل كلمة بعكسها</div><div class="match">${[["increase", "ancient"], ["modern", "decrease"], ["accept", "reject"]].map(([a, b], i) => `<button class="opt en" id="m-l${i}">${a}</button><button class="opt en" id="m-r${i}">${b}</button>`).join("")}</div></div>`,
    acts: [[.3, "tap", "#m-l0", () => $("#m-l0").classList.add("sel")], [.42, "tap", "#m-r1", () => ["#m-l0", "#m-r1"].forEach(x => { $(x).classList.remove("sel"); $(x).classList.add("right", "gone"); })], [.72, "tap", "#m-l1", () => $("#m-l1").classList.add("sel")], [.8, "tap", "#m-r2", () => { $("#m-r2").classList.add("wrong"); setTimeout(() => { $("#m-r2").classList.remove("wrong"); $("#m-l1").classList.remove("sel"); }, 500); }]] },
];
MINI.speed = [
  { title: "تحدي 60 ثانية", text: "العداد يبدأ من 60 ثانية. تظهر كلمة مثل recommend، فتختار معناها بسرعة: يوصي، وتأتي الكلمة التالية فوراً. هدفك أكبر عدد من الإجابات الصحيحة قبل انتهاء الوقت.",
    say: "الْعَدَّادُ يَبْدَأُ مِنْ سِتِّينَ ثَانِيَةً. تَظْهَرُ كَلِمَةٌ مِثْلُ: {recommend}، فَتَخْتَارُ مَعْنَاهَا بِسُرْعَةٍ: يُوصِي، وَتَأْتِي الْكَلِمَةُ التَّالِيَةُ فَوْرًا. هَدَفُكَ أَكْبَرُ عَدَدٍ مِنَ الْإِجَابَاتِ الصَّحِيحَةِ، قَبْلَ انْتِهَاءِ الْوَقْتِ.",
    html: () => M.top(50) + `<div class="p-body"><div class="row" style="justify-content:space-between"><span class="chip">${ic("timer")} <b id="m-sv">60</b></span><span class="chip xp">${ic("check")} <b id="m-sc">0</b></span></div><div class="q en" id="m-w" style="text-align:center;margin:28px 0">recommend</div><div class="opts">${["يشترك", "يوصي", "غرامة"].map((o, i) => `<button class="opt" id="m-o${i}">${o}</button>`).join("")}</div></div>`,
    acts: [[.05, "tick2", "#m-sv"], [.4, "tap", "#m-o1", () => { $("#m-sc").textContent = "1"; $("#m-w").textContent = "prepare"; ["يحضّر", "يرفض", "قديم"].forEach((t, i) => $("#m-o" + i).textContent = t); }], [.6, "tap", "#m-o0", () => { $("#m-sc").textContent = "2"; $("#m-w").textContent = "reject"; ["يقبل", "يرفض", "يزيد"].forEach((t, i) => $("#m-o" + i).textContent = t); }], [.75, "tap", "#m-o1", () => { $("#m-sc").textContent = "3"; }]] },
];
function miniTour(act, name, force, onDone, list) {
  S.mini = S.mini || {}; if (!(list || MINI[act]) || (S.mini[act] && !force)) return false;
  S.mini[act] = 1; save(false);
  openTour(0, list || MINI[act], name, onDone); return true;
}

/* --- نصيحة أول مرة في كل صفحة --- */
const FIRST_TIPS = {
  home: "ابدأ كل يوم من هنا: درس اليوم في الأعلى.", path: "هنا مستواك وفصولك. أنهِ دروس الفصل ليفتح اختباره.", practice: "تدرّب على أي مهمة متى أردت. اقرأ بطاقتها أولاً.",
  review: "راجع هنا كل يوم، ولو 5 دقائق.", profile: "اختر مسارك وتاريخ البداية وسرعة النطق.", scores: "سجّل درجة كل اختبار هنا، والموقع يرسم تقدمك ويبني خطة علاجك.", grammar: "كل قاعدة بشرحها وتمارينها.",
};
function firstTip(r) {
  if (document.querySelector(".player")) return; S.tips = S.tips || {}; if (S.tips[r] || !FIRST_TIPS[r]) return; S.tips[r] = 1; save(false);
  const c = document.createElement("div"); c.className = "ftip"; c.innerHTML = `${ic("spark")}<span>${FIRST_TIPS[r]}</span><button aria-label="إغلاق">${ic("x")}</button>`;
  app.querySelector(".top") ? app.querySelector(".top").insertAdjacentElement("afterend", c) : app.prepend(c);
  c.querySelector("button").onclick = () => c.remove();
}

function renderWelcome() {
  app.innerHTML = `<div class="auth"><div class="brand"><div class="logo">4.5</div><h1>أهلاً بك</h1><p class="muted">قبل أن تبدأ: جولة قصيرة بالصوت تشرح لك كيف تتعلم على الموقع خطوة بخطوة.</p></div>
   <div class="card" style="text-align:center"><span class="ib2" style="--c:#5B5BF6;margin:0 auto 10px;width:56px;height:56px">${ic("spark")}</span>
    <b style="font-size:18px">تعلم كيف تتعلم</b><p class="small muted">${TOUR.length} مشهداً متحركاً · حوالي 3 دقائق · بصوت عربي</p>
    <button class="btn pri" id="wgo">${ic("play")} ابدأ الجولة</button><button class="linkbtn" id="wlater">لاحقاً</button></div>
   <div class="card"><b>متى تبدأ خطتك؟</b><p class="small muted" style="margin:4px 0 10px">يوم البداية هو «اليوم 1» عندك، وتُحسب منه كل تواريخ الدروس الـ112. تغيّره متى شئت من «حسابي».</p>
    <div class="segc" id="wst">${[["0", "اليوم"], ["1", "غداً"], ["sat", "السبت القادم"]].map(([v, t], i) => `<button data-s="${v}" class="${i ? "" : "on"}">${t}</button>`).join("")}</div>
    <div class="field" style="margin:10px 0 0"><label>أو اختر تاريخاً</label><input type="date" id="wsd" value="${S.start}"></div>
    <p class="small" id="wend" style="margin:8px 0 0"></p></div>
   <p class="tiny" style="text-align:center">تجد الجولة دائماً في الرئيسية وفي «حسابي».</p></div>`;
  const showEnd = () => { $("#wend").innerHTML = `${ic("cal")} تبدأ ${dateAr(S.start)}، وتنتهي خطتك ${dateAr(addDays(S.start, 111))} ${addDays(S.start, 111).slice(0, 4)}`; };
  const setStart = iso => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return; S.start = iso; $("#wsd").value = iso; showEnd(); save(false); };
  $("#wst").onclick = e => { const b = e.target.closest("[data-s]"); if (!b) return; $("#wst").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); const v = b.dataset.s; setStart(v === "sat" ? addDays(today(), ((6 - new Date().getDay() + 7) % 7) || 7) : addDays(today(), +v)); };
  $("#wsd").onchange = e => { $("#wst").querySelectorAll("button").forEach(x => x.classList.remove("on")); setStart(e.target.value); };
  showEnd();
  $("#wgo").onclick = () => { S.tourOffered = 1; save(); go("home"); openTour(0); };
  $("#wlater").onclick = () => { S.tourOffered = 1; save(); go("home"); };
}


/* ---------------- نتائجي: الاختبارات، أوراق التحليل، لوحة الدرجات، خطة العلاج ---------------- */
const FULL_DAYS = [2, 27, 55, 83, 90, 96, 102];
const SEC4 = [["r", "القراءة", "#2E90FA"], ["l", "الاستماع", "#12B76A"], ["w", "الكتابة", "#9B5DE5"], ["s", "المحادثة", "#F0567A"]];
const TASK_SEC = { cw: "r", dl: "r", ap: "r", cr: "l", cv: "l", an: "l", tk: "l", bas: "w", bas2: "w", em: "w", ad: "w", lr: "s", i1: "s", i2: "s", i3: "s", i4: "s", iv: "s" };
const TASK_PRAC = { bas2: "bas", i1: "iv", i2: "iv", i3: "iv", i4: "iv" };
const TASK_NAME = k => ({ bas2: "ترتيب الجمل (ETS)", i1: "المقابلة: السؤال 1", i2: "المقابلة: السؤال 2", i3: "المقابلة: السؤال 3", i4: "المقابلة: السؤال 4" }[k] || (TASKS.find(t => t.k === k) || {}).ar || k);
const TARGET = 4.5;
const SCALE = ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5", "5.5", "6"];
const rich = s => fmt(esc(String(s ?? "").replace(/\*\*/g, "\u0001"))).replace(/\u0001([^\u0001]*)\u0001/g, "<b>$1</b>").replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
const SC = () => (S.scores = S.scores || { f: {}, s: {} });
const FULL_SRC = { 2: "Magoosh", 27: "Galvanize", 55: "ETS 1", 83: "TOEFL TestReady", 90: "LingoLeap", 96: "Prepiva", 102: "ETS 2" };
const fullName = n => plain(D.days[n - 1].title) + (FULL_SRC[n] ? ` (${FULL_SRC[n]})` : "");
const overall = f => { const v = SEC4.map(([k]) => +f[k]).filter(x => x > 0); return v.length === 4 ? Math.round(v.reduce((a, b) => a + b, 0) / 4 * 2) / 2 : null; };
const fullsDone = () => FULL_DAYS.filter(n => { const f = SC().f[n]; return f && SEC4.some(([k]) => +f[k] > 0); });
function rowMax(n, k) { const sm = D.sc.sims[n]; if (sm.mode === "rl") return null; return /bas/.test(k) ? 10 : k === "lr" ? 7 : 5; }
function rowPct(n, k) {
  const r = ((SC().s[n] || {}).rows || {})[k]; if (!r) return null;
  if (D.sc.sims[n].mode === "rl") { const c = +r.c, t = +r.t; return t > 0 && r.c !== "" && r.c != null ? Math.round(100 * Math.min(c, t) / t) : null; }
  return r.c !== "" && r.c != null ? Math.round(100 * Math.min(+r.c, rowMax(n, k)) / rowMax(n, k)) : null;
}
function weakest(n, sec) {
  const sm = D.sc.sims[n]; let w = null;
  sm.rows.forEach(([name, k]) => { if (sec && TASK_SEC[k] !== sec) return; const p = rowPct(n, k); if (p != null && (!w || p < w.p)) w = { k, name, p, r: ((SC().s[n] || {}).rows || {})[k].r || "" }; });
  return w;
}
const reasonAct = (mode, r) => (D.sc.reasons[mode].find(x => x[0] === r) || [])[2] || "";
const simsDone = () => Object.keys(D.sc.sims).map(Number).filter(n => D.sc.sims[n].rows.some(([, k]) => rowPct(n, k) != null)).sort((a, b) => a - b);

/* --- خطة العلاج التلقائية --- */
function treatPlan() {
  const fd = fullsDone(), last = fd.length ? SC().f[fd[fd.length - 1]] : null;
  if (!last) return null;
  const secs = SEC4.filter(([k]) => +last[k] > 0).map(([k, name, c]) => ({ k, name, c, v: +last[k] })).sort((a, b) => a.v - b.v);
  const under = secs.filter(x => x.v < TARGET), pri = (under.length ? under : secs).slice(0, 2);
  return { day: fd[fd.length - 1], maint: !under.length, items: pri.map((s, i) => {
    const sims = simsDone().filter(n => D.sc.sims[n].rows.some(([, k]) => TASK_SEC[k] === s.k && rowPct(n, k) != null));
    const sn = sims[sims.length - 1], w = sn ? weakest(sn, s.k) : null;
    let dec = null;
    if (w) { const hist = sims.map(n => rowPct(n, w.k)).filter(x => x != null); if (hist.length >= 2) { const d = hist[hist.length - 1] - hist[hist.length - 2]; dec = { before: hist[hist.length - 2], after: hist[hist.length - 1], d }; } }
    return { ...s, sim: sn, w, act: w ? reasonAct(D.sc.sims[sn].mode, w.r) : "", dose: i === 0 ? "30 دقيقة كل يوم دراسة" : "في الساعة الثالثة، مرتين أسبوعياً", dec };
  }) };
}
function planHTML(tp) {
  if (!tp) return `<div class="card"><p class="muted" style="margin:0">سجّل درجاتك في أول اختبار كامل (يومك 9)، فتظهر هنا خطة علاجك تلقائياً.</p></div>`;
  return `<p class="small muted" style="margin:0 4px 8px">${tp.maint ? "كل أقسامك 4.5 أو أكثر: هاتان أضعف مهمتين للصيانة." : `من درجات اختبار يومك ${pos(tp.day)}: القسم الأقل تحت 4.5 هو أولويتك الأولى.`}</p>` + tp.items.map((it, i) => `
    <div class="card tp" style="--c:${it.c}"><div class="row" style="justify-content:space-between"><b>${i ? "الأولوية الثانية" : "الأولوية الأولى"}: ${it.name}</b><span class="chip">${it.v}</span></div>
    ${it.w ? `<div class="tp-r"><span>أضعف مهمة</span><b>${esc(TASK_NAME(it.w.k))} · ${it.w.p}%</b></div>
      <div class="tp-r"><span>أكثر سبب للخطأ</span><b>${esc(it.w.r || "لم تختر السبب بعد")}</b></div>
      ${it.act ? `<div class="tp-r"><span>ماذا تفعل</span><b>${rich(it.act)}</b></div>` : ""}
      <div class="tp-r"><span>الجرعة</span><b>${it.dose}</b></div>
      ${it.dec ? `<div class="note" style="margin:10px 0 0">قبل: ${it.dec.before}% ← بعد: ${it.dec.after}%. ${it.dec.d >= 10 ? `ارتفعت ${it.dec.d} نقطة: العلاج ينفع، أكمل نفس الإجراء أسبوعاً آخر.` : `ارتفعت ${Math.max(0, it.dec.d)} نقطة فقط: غيّر الإجراء، وارجع إلى سبب الخطأ في آخر ورقة.`}</div>` : ""}
      <a class="btn sec sm" href="#task/${TASK_PRAC[it.w.k] || it.w.k}" style="margin-top:10px">${ic("target")} تدرّب على ${esc(TASK_NAME(TASK_PRAC[it.w.k] || it.w.k))}</a>`
      : `<p class="small muted" style="margin:8px 0 0">عبّئ ورقة تحليل محاكاة ${it.name} لتعرف أضعف مهمة فيه وسببها. الجرعة: ${it.dose}.</p>`}</div>`).join("");
}

/* --- الرسم البياني لتقدم الدرجات --- */
function scoreChart() {
  const fd = fullsDone(); if (fd.length < 1) return "";
  const W = 340, H = 200, L = 24, R = 66, T = 12, B = 26, y = v => T + (H - T - B) * (6 - v) / 5, x = i => fd.length === 1 ? (L + W - R) / 2 : L + (W - R - L) * i / (fd.length - 1);
  const grid = [1, 2, 3, 4, 5, 6].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--hair)" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="ch-t">${v}</text>`).join("");
  const tgt = `<line x1="${L}" x2="${W - R}" y1="${y(TARGET)}" y2="${y(TARGET)}" stroke="var(--soft)" stroke-dasharray="4 4" stroke-width="1.5"/>`;
  const xs = fd.map((n, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" class="ch-t">يوم ${n}</text>`).join("");
  const ends = [];
  const lines = SEC4.map(([k, name, c]) => {
    const pts = fd.map((n, i) => [x(i), +SC().f[n][k] || null, n]).filter(p => p[1]);
    if (!pts.length) return "";
    const lp = pts[pts.length - 1]; ends.push({ y: y(lp[1]), name, c });
    return `<polyline fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p => `${p[0]},${y(p[1])}`).join(" ")}"/>` +
      pts.map(p => `<circle cx="${p[0]}" cy="${y(p[1])}" r="4.5" fill="${c}" stroke="var(--surface)" stroke-width="2"/><circle class="ch-hit" cx="${p[0]}" cy="${y(p[1])}" r="14" fill="transparent" data-tip="${name} · اليوم ${p[2]}: ${p[1]}"/>`).join("");
  }).join("");
  ends.sort((a, b) => a.y - b.y); ends.push({ y: y(TARGET), name: "الهدف 4.5", c: "", t: 1 }); ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
  const lab = ends.map(e => `<text x="${W - R + 6}" y="${e.y + 4}" class="ch-t" style="fill:var(--${e.t ? "soft" : "ink"})">${e.name}</text>`).join("");
  return `<div class="card chart"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b>تقدم درجاتك في الاختبارات الكاملة</b></div>
    <div class="legend">${SEC4.map(([, n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>
    <div style="position:relative"><svg dir="ltr" style="direction:ltr" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="رسم تقدم الدرجات">${grid}${tgt}${lines}${xs}${lab}</svg><div class="ch-tip" hidden></div></div></div>`;
}
function bindChart(root) {
  const tip = root.querySelector(".ch-tip"); if (!tip) return;
  root.querySelectorAll(".ch-hit").forEach(h => { const show = () => { const b = h.closest("div").getBoundingClientRect(), r = h.getBoundingClientRect(); tip.textContent = h.dataset.tip; tip.hidden = false; tip.style.left = Math.max(0, Math.min(b.width - 150, r.left - b.left - 60)) + "px"; tip.style.top = (r.top - b.top - 34) + "px"; }; h.onmouseenter = show; h.onclick = show; h.onmouseleave = () => tip.hidden = true; });
}

/* --- صفحة نتائجي --- */
function renderScores() {
  const fd = fullsDone(), last = fd.length ? SC().f[fd[fd.length - 1]] : null, ov = last && overall(last);
  app.innerHTML = topbar("نتائجي") + `<div class="screen">
   <div class="hero" style="--lvc:#5B5BF6"><div class="lbl"><span class="pill">${last ? `آخر اختبار: يومك ${pos(fd[fd.length - 1])}` : "لم تسجّل اختباراً بعد"}</span><span>الهدف ${TARGET}</span></div>
    <div class="big">${ov ?? "—"}<small>الدرجة الكلية من 6</small></div>
    ${last ? `<div class="secbars">${SEC4.map(([k, n, c]) => `<div><span>${n}</span><div class="sb"><i style="width:${100 * (+last[k] || 0) / 6}%;background:#fff"></i><u style="right:${100 * TARGET / 6}%"></u></div><b>${last[k] || "—"}</b></div>`).join("")}</div>` : `<p style="margin:6px 0 0;opacity:.9">سجّل درجات اختبار يومك 9 لتبدأ لوحتك.</p>`}
   </div>
   ${courseResultsHTML()}
   ${scoreChart()}
   <div class="sec-h">خطة العلاج</div>${planHTML(treatPlan())}
   <div class="sec-h">الاختبارات الكاملة</div><div class="card list">${FULL_DAYS.map(n => { const f = SC().f[n], o = f && overall(f); return `<button class="it" data-sheet="f:${n}"><span class="ib2" style="--c:#5B5BF6">${ic("trophy")}</span><span class="t"><b>يومك ${pos(n)}</b><br><span class="tiny">${esc(fullName(n))}</span></span><span class="chip">${o ?? (f && SEC4.some(([k]) => f[k]) ? "ناقصة" : "سجّل")}</span>${ic("chev")}</button>`; }).join("")}</div>
   <div class="sec-h">المحاكاة وأوراق التحليل</div><div class="card list">${Object.keys(D.sc.sims).map(Number).sort((a, b) => a - b).map(n => { const sm = D.sc.sims[n], w = weakest(n); return `<button class="it" data-sheet="s:${n}"><span class="ib2" style="--c:#FF8A00">${ic("edit")}</span><span class="t"><b>يومك ${pos(n)}: ${sm.sec}</b><br><span class="tiny">${w ? `أضعف مهمة: ${esc(TASK_NAME(w.k))} · ${w.p}%` : "لم تُعبّأ بعد"}</span></span>${ic("chev")}</button>`; }).join("")}</div>
   <button class="btn sec" data-sheet="g" style="margin-top:12px">${ic("book")} شرح ورقة التحليل وأسباب الخطأ</button>
  </div>` + nav("home");
  bindChart(app);
  app.querySelectorAll("[data-cp]").forEach(x => x.onclick = () => openCheckpoint(+x.dataset.cp));
  app.querySelectorAll("[data-cert]").forEach(x => x.onclick = () => showCert(x.dataset.cert));
}

/* --- النوافذ: ورقة اختبار كامل، ورقة محاكاة، الشرح، خطة العلاج --- */
function openSheet(spec) {
  const [kind, nn] = spec.split(":"), n = +nn;
  const el = document.createElement("div"); el.className = "player sheetx"; document.body.appendChild(el);
  const prevOv = document.body.style.overflow; document.body.style.overflow = "hidden";
  const close = () => { el.remove(); document.body.style.overflow = $(".player") ? "hidden" : prevOv; if (route === "scores") renderScores(); };
  let title = "", body = "";
  if (kind === "f") {
    const f = SC().f[n] = SC().f[n] || {};
    title = `ورقة الاختبار الكامل: يومك ${pos(n)}`;
    body = `<p class="small muted">${esc(fullName(n))}. اكتب درجة كل قسم من 1 إلى 6 كما أعطاك الموقع.</p>
      <div class="card">${SEC4.map(([k, nm, c]) => `<div class="fs-row"><span class="dot" style="background:${c}"></span><b>${nm}</b><select data-k="${k}"><option value="">—</option>${SCALE.map(v => `<option ${f[k] == v ? "selected" : ""}>${v}</option>`).join("")}</select><span class="diff" id="df-${k}"></span></div>`).join("")}
      <div class="fs-row tot"><b>الدرجة الكلية</b><b id="fov"></b><span class="diff" id="df-o"></span></div></div>
      <div class="field"><label>أكثر شيء أتعبني في الاختبار</label><textarea class="inp" data-t="hard" rows="2">${esc(f.hard || "")}</textarea></div>
      <div class="field"><label>ماذا أغيّر في خطة العلاج</label><textarea class="inp" data-t="chg" rows="2">${esc(f.chg || "")}</textarea></div>`;
  } else if (kind === "s") {
    const sm = D.sc.sims[n], s = SC().s[n] = SC().s[n] || { rows: {} }, rs = D.sc.reasons[sm.mode];
    title = `ورقة التحليل: يومك ${pos(n)} (${sm.sec})`;
    const guide = sm.before ? `<details class="card sg"><summary><b>دليل المحاكاة</b> · المصدر والخطوات</summary><p>${rich(sm.src)}</p>
        <table class="tbl">${sm.facts.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${rich(b)}</td></tr>`).join("")}</table>
        ${[["قبل البدء", sm.before], ["أثناء المحاكاة", sm.during], ["بعد المحاكاة", sm.after]].map(([h, l]) => `<div class="kicker" style="margin-top:12px">${h}</div><ol class="sg-ol">${l.map(x => `<li>${rich(x)}</li>`).join("")}</ol>`).join("")}
        <p class="small muted">${rich(sm.alt)}</p></details>`
      : `<details class="card sg"><summary><b>دليل المحاكاة</b> · اختبار المعلمين ${sm.k} من ETS</summary><p>نفس خطوات محاكاة الشهر الثالث، والقسمان متتاليان كما في الاختبار الحقيقي.</p><div class="links"><a class="lk" href="${sm.url}" target="_blank" rel="noopener">${ic("ext")} ملف الاختبار</a><a class="lk" href="${sm.audio}" target="_blank" rel="noopener">${ic("ext")} ملف الصوت</a></div></details>`;
    body = guide + `<p class="small muted">${sm.mode === "rl" ? "لكل مهمة: عدد الصحيح، ومن كم سؤالاً، ثم أكثر سبب للخطأ." : "لكل مهمة: الدرجة من التقييم، ثم أكثر سبب للضعف."}</p>` +
      sm.rows.map(([name, k]) => { const r = s.rows[k] || {}; return `<div class="card simrow" data-k="${k}"><div class="row" style="justify-content:space-between"><b class="en" style="font-size:14.5px">${esc(name)}</b><span class="chip pct" id="pc-${k}"></span></div>
        <div class="row" style="gap:8px;margin:10px 0">${sm.mode === "rl" ? `<label class="nf">صحيح<input type="number" min="0" inputmode="numeric" data-f="c" value="${r.c ?? ""}"></label><label class="nf">من<input type="number" min="1" inputmode="numeric" data-f="t" value="${r.t ?? ""}"></label>` : `<label class="nf">الدرجة من ${rowMax(n, k)}<input type="number" min="0" max="${rowMax(n, k)}" step="0.5" inputmode="decimal" data-f="c" value="${r.c ?? ""}"></label>`}</div>
        <select data-f="r" class="rsel"><option value="">أكثر سبب للخطأ…</option>${rs.map(x => `<option ${r.r === x[0] ? "selected" : ""}>${x[0]}</option>`).join("")}</select></div>`; }).join("") +
      (sm.mode === "rl" && sm.k ? `<div class="field"><label>هل انخفض تركيزي في آخر الاستماع؟</label><textarea class="inp" data-t="focus" rows="2">${esc(s.focus || "")}</textarea></div>` : "") +
      (sm.mode === "ws" && sm.k ? `<div class="field"><label>أقرب عينة ETS إلى تسجيلي (3 أو 4 أو 5)</label><input class="inp" data-t="near" value="${esc(s.near || "")}"></div>` : "") +
      `<div class="sec-h">قرار الأسبوع</div><div class="card" id="dec"></div>`;
  } else if (kind === "g") {
    title = "ورقة التحليل: كيف تحوّل أخطاءك إلى خطة";
    const tb = rows => `<table class="tbl"><tr><th>السبب</th><th>ماذا تفعل</th></tr>${rows.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b><br><span class="tiny">${esc(b)}</span></td><td>${rich(c)}</td></tr>`).join("")}</table>`;
    body = `<div class="card"><p style="margin-top:0"><b>ما هي؟</b> ورقة تعبئها بعد كل محاكاة، تخبرك بالأرقام أين تضيع درجاتك، وأي مهمة تحتاج تدريباً، ولماذا تخطئ فيها.</p>
      <p><b>متى؟</b> بعد المحاكاة مباشرة، في نفس اليوم، في حوالي 20 دقيقة.</p><p style="margin-bottom:0"><b>النسبة</b> = صحيح ÷ من × 100. مثال: 7 من 10 = 70%. والموقع يحسبها لك.</p></div>
      <div class="sec-h">أسباب الخطأ في القراءة والاستماع</div>${tb(D.sc.reasons.rl)}
      <div class="sec-h">في الكتابة والمحادثة</div>${tb(D.sc.reasons.ws)}
      <div class="note">مثال: في محاكاة الاستماع حصل أحمد على 7 من 12 في المحاضرة (58%)، وهي أقل نسبة عنده، وأكثر سبب «لم أسمع جيداً». فيتدرب الأسبوع القادم بالإملاء من محاضرات قصيرة.</div>
      <p class="small muted">لا تقلق من النسب المنخفضة: الورقة لا تقيس مستواك، بل تدلك أين تعطي وقتك. والنسبة التي ترتفع من أسبوع لأسبوع هي دليل تقدمك.</p>`;
  } else {
    title = "خطة العلاج";
    body = `<div class="card"><p style="margin:0">صفحة تحوّل نتائجك إلى خطة يومية: ورقة التحليل تقول لك <b>أين</b> المشكلة، وخطة العلاج تقول لك <b>ماذا تفعل</b> بها كل يوم، ثم <b>هل نفع</b>. الموقع يبنيها تلقائياً من آخر اختبار كامل وآخر أوراق محاكاة.</p></div>` + planHTML(treatPlan()) +
      `<div class="sec-h">قاعدة القرار</div><div class="card"><ol class="sg-ol" style="margin:0"><li><b>ارتفعت 10 نقاط أو أكثر:</b> أكمل نفس الإجراء أسبوعاً آخر.</li><li><b>أقل من 10 نقاط:</b> غيّر الإجراء، فقد يكون السبب تغيّر.</li><li><b>وصل القسم إلى 4.5:</b> اجعل الأولوية الثانية أولى، وأعطه جلسة صيانة أسبوعياً.</li></ol></div>`;
  }
  el.innerHTML = `<div class="p-top"><button class="x" id="sx" aria-label="إغلاق">${ic("x")}</button><b style="flex:1;font-size:16px">${title}</b></div><div class="p-body">${body}</div>
    <div class="p-foot"><button class="btn" id="sdone">${kind === "f" || kind === "s" ? "حفظ" : "تم"}</button></div>`;
  $("#sx").onclick = close; $("#sdone").onclick = () => { if (kind === "f" || kind === "s") toast("تم الحفظ"); close(); };
  if (kind === "f") {
    const f = SC().f[n];
    const upd = () => { SEC4.forEach(([k]) => { const v = +f[k], d = el.querySelector("#df-" + k); d.textContent = v ? (v >= TARGET ? "وصلت الهدف" : `ينقصك ${TARGET - v}`) : ""; d.className = "diff " + (v >= TARGET ? "ok" : ""); });
      const o = overall(f); el.querySelector("#fov").textContent = o ?? "—"; const d = el.querySelector("#df-o"); d.textContent = o ? (o >= TARGET ? "وصلت الهدف" : `ينقصك ${TARGET - o}`) : ""; d.className = "diff " + (o >= TARGET ? "ok" : ""); };
    el.querySelectorAll("select[data-k]").forEach(s => s.onchange = () => { f[s.dataset.k] = s.value; f.o = overall(f); save(); upd(); });
    el.querySelectorAll("[data-t]").forEach(t => t.oninput = () => { f[t.dataset.t] = t.value; save(); });
    upd();
  }
  if (kind === "s") {
    const sm = D.sc.sims[n], s = SC().s[n];
    const upd = () => {
      sm.rows.forEach(([, k]) => { const p = rowPct(n, k), c = el.querySelector("#pc-" + k); c.textContent = p == null ? "" : p + "%"; });
      const w = weakest(n), dec = el.querySelector("#dec");
      dec.innerHTML = w ? `<div class="tp-r"><span>أضعف مهمة</span><b>${esc(TASK_NAME(w.k))} · ${w.p}%</b></div><div class="tp-r"><span>أكثر سبب</span><b>${esc(w.r || "اختر السبب")}</b></div>
        ${w.r ? `<div class="tp-r"><span>ماذا أفعل</span><b>${rich(reasonAct(sm.mode, w.r))}</b></div>` : ""}<div class="tp-r"><span>متى</span><b>في جلسة الساعة الثالثة، في الأسبوع التالي</b></div>` : `<p class="small muted" style="margin:0">عبّئ الأرقام، فيظهر هنا أضعف مهمة وماذا تفعل بها.</p>`;
    };
    el.querySelectorAll(".simrow").forEach(row => { const k = row.dataset.k; row.querySelectorAll("[data-f]").forEach(i => i.oninput = i.onchange = () => { (s.rows[k] = s.rows[k] || {})[i.dataset.f] = i.value; save(); upd(); }); });
    el.querySelectorAll("[data-t]").forEach(t => t.oninput = () => { s[t.dataset.t] = t.value; save(); });
    upd();
  }
}
document.addEventListener("click", e => { const b = e.target.closest("[data-sheet]"); if (b) { e.preventDefault(); openSheet(b.dataset.sheet); } });

/* ---------------- boot ---------------- */
const SB_LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js";
const loadScript = src => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
async function boot() {
  const [days, words, weeks, rules, a1, prac, sc] = await Promise.all(["days", "words", "weeks", "rules", "a1", "practice", "scores"].map(f => fetch(`data/${f}.json`).then(r => r.json())));
  Object.assign(D, { days, words, weeks, rules, a1, prac, sc });
  rules.forEach(r => { RULE[r.id] = r; RULE_BY_DAY[+r.day] = r; });
  buildChapters();
  if (CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) {
    try {
      if (!window.supabase) await loadScript(SB_LIB); /* المكتبة تُحمَّل فقط عند تفعيل تسجيل الدخول */
      sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
      const { data } = await sb.auth.getSession(); user = data.session ? data.session.user : null;
      if (user) await pullRemote();
      sb.auth.onAuthStateChange(async (ev, session) => { const was = user; user = session ? session.user : null; if (user && !was) { await pullRemote(); render(); } });
    } catch (e) { sb = null; }
  }
  booted = true; render();
  try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (e) {}
}
boot().catch(e => { app.innerHTML = `<div class="auth"><div class="card"><b>تعذر تحميل المحتوى.</b><p class="small muted">افتح الموقع من رابطه على الإنترنت، لا كملف من الجهاز. ${esc(e.message)}</p></div></div>`; });
/* ---------------- install as an app (PWA) ---------------- */
let installEvt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOSdev = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
addEventListener("appinstalled", () => { installEvt = null; toast("تم تثبيت التطبيق على جهازك"); if (route === "home" || route === "profile") render(); });
function installTile(style = "") {
  if (isStandalone()) return "";
  return `<button class="tile wide" id="instT" style="--c:#4353E8;${style}"><span class="ib">${ic("dl")}</span><div class="t"><div style="font-weight:600">ثبّت التطبيق على جهازك</div><span>أيقونة على الشاشة، ويعمل دون إنترنت</span></div>${ic("chev")}</button>`;
}
function openInstall() {
  if (installEvt) { installEvt.prompt(); installEvt.userChoice.then(() => { installEvt = null; }); return; }
  const ios = isIOSdev(), android = /Android/i.test(navigator.userAgent);
  const steps = ios ? ["افتح الموقع في متصفح <b>Safari</b>.", "اضغط زر المشاركة ⬆️ في أسفل الشاشة.", "اختر «<b>إضافة إلى الشاشة الرئيسية</b>»، ثم «إضافة»."]
    : android ? ["افتح الموقع في متصفح <b>Chrome</b>.", "اضغط القائمة ⋮ في أعلى الشاشة.", "اختر «<b>تثبيت التطبيق</b>» أو «إضافة إلى الشاشة الرئيسية»."]
    : ["افتح الموقع في <b>Chrome</b> أو <b>Edge</b>.", "اضغط أيقونة التثبيت في شريط العنوان، أو القائمة ⋮ ثم «تثبيت Zero2Tofel».", "يفتح التطبيق في نافذة خاصة به، وتجده في قائمة البرامج."];
  const sh = document.createElement("div"); sh.className = "chsheet";
  sh.innerHTML = `<div class="chdim"></div><div class="chpanel"><div class="grab"></div>
   <div class="row" style="justify-content:space-between"><b style="font-size:18px">ثبّت Zero2Tofel على جهازك</b><button class="x" id="inx" aria-label="إغلاق">${ic("x")}</button></div>
   <p class="small muted" style="margin:6px 0 12px">يصير له أيقونة مثل أي تطبيق، ويفتح بملء الشاشة، والدروس والأصوات التي فتحتها تعمل دون إنترنت.</p>
   <div class="card list">${steps.map((t, i) => `<div class="it"><span class="ib2" style="--c:#4353E8"><b>${i + 1}</b></span><span class="t">${t}</span></div>`).join("")}</div></div>`;
  document.body.appendChild(sh);
  const shut = () => sh.remove(); sh.querySelector(".chdim").onclick = shut; sh.querySelector("#inx").onclick = shut;
}
document.addEventListener("click", e => { if (e.target.closest("#instT")) openInstall(); });

/* ---------------- two-hour timer that follows the day's blocks ---------------- */
function parseBlocks(d) {
  const out = [];
  for (const [r, lab] of d.blocks || []) {
    const m = String(r).match(/(\d+):(\d+)\s*[–-]\s*(\d+):(\d+)/);
    if (!m) return null;
    out.push({ a: +m[1] * 60 + +m[2], b: +m[3] * 60 + +m[4], lab: plain(lab) });
  }
  return out.length ? out : null;
}
function tmState() {
  const t = S && S.timer; if (!t) return null;
  const d = D.days[t.n - 1], bl = d && parseBlocks(d); if (!bl) return null;
  const sec = ((t.paused || Date.now()) - t.t0) / 1000, total = bl[bl.length - 1].b * 60;
  const i = bl.findIndex(x => sec < x.b * 60);
  if (i < 0) return { done: true, bl, total, sec: total };
  return { i, x: bl[i], bl, total, sec, left: Math.max(0, Math.ceil(bl[i].b * 60 - sec)) };
}
function startTimer(n) { S.timer = { n, t0: Date.now(), paused: null, lastI: 0 }; save(); tmTick(); toast("بدأ مؤقت الساعتين"); }
function toggleTimer() { const t = S.timer; if (!t) return; if (t.paused) { t.t0 += Date.now() - t.paused; t.paused = null; } else t.paused = Date.now(); save(); tmTick(); }
function stopTimer() { S.timer = null; save(); tmTick(); }
function tmBeep() {
  try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start(); setTimeout(() => { o.stop(); c.close(); }, 350); } catch (e) {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
}
function tmTick() {
  let el = document.getElementById("dtimer"); const st = tmState();
  document.body.classList.toggle("has-timer", !!st);
  if (!st) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("div"); el.id = "dtimer"; el.className = "dtimer";
    el.innerHTML = `<div class="dt-l"><span class="dt-k"></span><b class="dt-n"></b></div><div class="dt-t" dir="ltr"></div><button class="dt-p" aria-label="إيقاف مؤقت أو متابعة"></button><button class="dt-s">إنهاء</button><i class="dt-bar"></i>`;
    document.body.appendChild(el);
    el.querySelector(".dt-p").onclick = toggleTimer;
    el.querySelector(".dt-s").onclick = ev => { const b = ev.currentTarget; if (b.dataset.c || !S.timer || tmState().done) { stopTimer(); return; } b.dataset.c = 1; b.textContent = "تأكيد"; setTimeout(() => { if (b.isConnected) { delete b.dataset.c; b.textContent = "إنهاء"; } }, 3000); };
  }
  const q = c => el.querySelector(c);
  if (st.done) {
    if (S.timer.lastI !== -1) { S.timer.lastI = -1; save(); tmBeep(); toast("انتهت ساعتا اليوم، أحسنت"); }
    q(".dt-k").textContent = `يومك ${pos(S.timer.n)}`; q(".dt-n").textContent = "انتهت ساعتا اليوم"; q(".dt-t").textContent = "✓"; q(".dt-p").style.display = "none"; q(".dt-s").textContent = "إغلاق"; q(".dt-bar").style.width = "100%"; return;
  }
  if (st.i !== S.timer.lastI) { S.timer.lastI = st.i; save(); if (!S.timer.paused) { tmBeep(); toast(`انتقل الآن إلى: ${st.x.lab}`); } }
  q(".dt-k").textContent = `يومك ${pos(S.timer.n)} · الجزء ${st.i + 1} من ${st.bl.length}`;
  q(".dt-n").textContent = st.x.lab;
  q(".dt-t").textContent = `${String(Math.floor(st.left / 60)).padStart(2, "0")}:${String(st.left % 60).padStart(2, "0")}`;
  q(".dt-p").style.display = ""; q(".dt-p").innerHTML = S.timer.paused ? ic("play") : "❚❚";
  q(".dt-bar").style.width = `${Math.min(100, st.sec / st.total * 100)}%`;
  el.classList.toggle("paused", !!S.timer.paused);
}
setInterval(() => { try { if (typeof S !== "undefined" && S && S.timer) tmTick(); } catch (e) {} }, 1000);
/* ---------------- local assistant: Strata (Qwen3.8-Flash-Next) on this computer, via tools/ai_bridge.py on 127.0.0.1:8095 ----------------
   Answers only from the book's own rules, words and task cards, so a small model stays correct. */
const LOCAL_AI = (location.port === "8766" || location.port === "8443") ? location.origin + "/llm" : "http://127.0.0.1:8095"; /* 8766 = tools/local_proxy.py, 8443 = the bridge serving the tablet on the home network */
const LNA = /^http:\/\/127\./.test(LOCAL_AI) ? { targetAddressSpace: "loopback" } : {};
let localAI = false;
/* Qwen on Strata thinks before answering. Light tasks (fix a sentence, answer from the book) skip thinking; grading keeps it. */
async function localChat(msgs, mt, temperature, think, ms = 180000) {
  const c = new AbortController(), tm = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(LOCAL_AI + "/v1/chat/completions", { ...LNA, method: "POST", headers: { "Content-Type": "application/json" }, signal: c.signal,
      body: JSON.stringify({ messages: msgs, max_tokens: mt + (think ? 1500 : 200), temperature, ...(think ? {} : { chat_template_kwargs: { enable_thinking: false } }) }) });
    const j = await r.json();
    return (((j.choices || [])[0] || {}).message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*<\/think>/, "").trim();
  } finally { clearTimeout(tm); }
}
async function probeLocalAI() {
  const was = localAI;
  try { const c = new AbortController(); setTimeout(() => c.abort(), 1500); const j = await (await fetch(LOCAL_AI + "/health", { signal: c.signal, ...LNA })).json(); localAI = j.status === "ok"; } catch (e) { localAI = false; }
  if (localAI !== was && booted && !$(".player")) render();
}
const flatTxt = x => typeof x === "string" ? plain(x) : Array.isArray(x) ? x.map(flatTxt).join(" | ") : x && typeof x === "object" ? Object.values(x).map(flatTxt).join(" ") : "";
const AR_STOP = new Set(["الفرق", "بين", "متى", "كيف", "ماذا", "لماذا", "هل", "على", "إلى", "الى", "في", "من", "عن", "مع", "أو", "او", "التي", "الذي", "هذه", "هذا", "أستخدم", "استخدم", "معنى", "كلمة", "اشرح", "أعط", "اعط", "أمثلة", "امثلة", "مثال", "يعني", "أريد", "اريد", "ممكن", "سؤال", "التوفل", "الاختبار", "فرق", "توفل", "اختبار", "قاعدة", "جملة", "كلمات", "شرح", "مهمة", "أحل", "احل", "أكتب", "اكتب", "هي", "ما"]);
const EN_STOP = new Set("what is are was were how do does did i me my you your we it its this that these those and or of with about between difference differences when where why use using used mean means meaning explain example examples please tell give word words rule rules question english toefl".split(" "));
function localContext(q) {
  let lat = [...new Set((q.toLowerCase().match(/[a-z][a-z'-]*/g) || []).filter(w => (w.length > 1 || w === "a") && !EN_STOP.has(w)))];
  if (lat.some(w => !["a", "an", "the"].includes(w))) lat = lat.filter(w => !["a", "an", "the"].includes(w));
  const ara = [...new Set((q.match(/[\u0621-\u064A]{3,}/g) || []).map(w => w.replace(/^(و|ف|ب|ل)?ال/, "")).filter(w => w.length >= 3 && !AR_STOP.has(w)).flatMap(w => w.length >= 4 && /^[أاينت]/.test(w) ? [w, w.slice(1)] : [w]))];
  const parts = [], src = [];
  D.words.forEach(w => { if (lat.includes(w.word.toLowerCase())) { parts.push(`كلمة ${w.word} (${POS[w.pos] || w.pos}): ${w.ar}. ${w.rel || ""}\nأمثلة: ${w.e1} (${w.a1}) / ${w.e2} (${w.a2}) / ${w.e3} (${w.a3})`); src.push(`كلمة ${w.word}`); } });
  const esc_ = w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const has = (txt, w) => new RegExp(`(^|[^a-z])${esc_(w)}([^a-z]|$)`).test(txt);
  const pairs = ara.slice(1).map((w, i) => ara[i] + " " + w);
  const bodies = D.__bodies || (D.__bodies = D.rules.map(r => (plain(r.title) + " " + plain(r.idea) + " " + flatTxt(r.parts)).toLowerCase()));
  const dfc = {}; const DF = w => dfc[w] ?? (dfc[w] = bodies.filter(t => has(t, w)).length);
  let scored = D.rules.map(r => {
    const title = plain(r.title).toLowerCase(), heads = (r.parts || []).map(p => plain(p[0]).toLowerCase()).join(" ¦ "), body = (plain(r.idea) + " " + flatTxt(r.parts)).toLowerCase();
    const titleN = title.replace(/(^|\s)(و|ف|ب|ل)?ال/g, "$1");
    let sc = 0;
    lat.forEach(w => { if (has(title, w)) sc += 6; else if (has(heads, w)) sc += 5; else if (has(body, w)) { const df = DF(w); sc += df <= 2 ? 4 : df <= 4 ? 3 : df <= 7 ? 1 : 0.5; } });
    ara.forEach(w => { if (titleN.includes(w)) sc += 5; else if (heads.includes(w)) sc += 3; else if (body.includes(w)) sc += 1; });
    pairs.forEach(pr => { if (titleN.includes(pr)) sc += 8; });
    if (lat.filter(w => has(body, w) || has(title, w)).length >= 2) sc += 3;
    return { r, sc };
  }).filter(x => x.sc >= 4).sort((a, b) => b.sc - a.sc);
  const taskAsk = (D.prac.cards || []).some(c => q.toLowerCase().includes(c.en.toLowerCase())) || /مهمة|مهام|قسم ال/.test(q);
  if (taskAsk) scored = scored.filter(x => x.sc >= 10);
  if (scored.length) scored = scored.filter(x => x.sc >= scored[0].sc * 0.6).slice(0, 2);
  const how = (/كيف|صيغة|أكون|اكون|how|form/i.test(q) ? ["صيغ", "تكو", "be "] : []).concat(/متى|when/i.test(q) ? ["متى"] : []);
  const toks = [...lat, ...ara, ...how];
  scored.forEach(({ r }) => {
    const tbl = p => { const [hd, rows] = p[2] || []; return "\n" + (rows || []).map(rw => "- " + plain(rw[0]) + ": " + rw.slice(1).map((c, i) => plain((hd || [])[i + 1] || "") + " = " + plain(c)).join("؛ ")).join("\n"); };
    const secs = (r.parts || []).map(p => ({ t: plain(p[0]) + ": " + (p[1] === "table" && Array.isArray(p[2]) && Array.isArray(p[2][1]) ? tbl(p) : flatTxt(p.slice(2)).replace(/\s*\|\s*(table|list)\s*\|/g, " | ")), sc: 0 }));
    secs.forEach(x => { const lo = x.t.toLowerCase(); toks.forEach(w => { if (w.length > 1 ? lo.includes(w) : has(lo, w)) x.sc += lo.slice(0, 40).includes(w) ? 3 : 1; }); });
    const top = secs.filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 2);
    const body = (top.length ? top : secs.slice(0, 2)).map(x => x.t.slice(0, 900)).join("\n");
    parts.push(plain(r.title) + "\n" + plain(r.idea).slice(0, 350) + "\n" + body); src.push(`قاعدة «${plain(r.title)}»`);
  });
  const TASK_AR = [[/إيميل|ايميل|البريد/, "write an email"], [/نقاش/, "academic discussion"], [/ترتيب الجمل|بناء الجمل/, "build a sentence"], [/إكمال الكلمات|اكمال الكلمات/, "complete the words"], [/محاضرة/, "academic talk"], [/مقابلة/, "interview"], [/ترديد|نطق|النطق|لفظ|اللفظ|تكرار الجمل/, "listen and repeat"], [/التحدث|المحادثة الشفوية|الكلام/, "interview"], [/إعلان|الاعلان/, "announcement"], [/محادث/, "conversation"], [/الرد المناسب/, "choose a response"], [/الحياة اليومية/, "daily life"], [/النص الأكاديمي|النص الاكاديمي/, "academic passage"]];
  const wantT = TASK_AR.filter(([re]) => re.test(q)).map(x => x[1]);
  (D.prac.cards || []).forEach(c => { const en = c.en.toLowerCase(); const lw = lat.filter(w => w.length > 2); if (lw.length >= 2 && lw.filter(w => has(en, w)).length >= 2 || q.includes(c.en) || wantT.some(t => en.includes(t))) { parts.push(`مهمة ${c.en}: ${plain(c.facts)} الوقت: ${plain(c.time)} الخطوات: ${(c.steps || []).map(plain).join(" ")}`); src.push(`بطاقة مهمة ${c.en}`); } });
  return { ctx: parts.join("\n\n").slice(0, 5000), src };
}
const LOCAL_SYS = "أنت «مساعد التوفل» في موقع Zero2Tofel، لطالب عربي يستعد لاختبار TOEFL iBT. أجب عن سؤال الطالب نفسه بالعربية البسيطة في 3 إلى 6 أسطر، واذكر مثالاً إنجليزياً واحداً على الأقل من المرجع. اعتمد فقط على «مرجع الكتاب» المرفق، ولا تخترع قواعد أو أمثلة تخالفه، وانسخ الأمثلة الإنجليزية من المرجع كما هي. ابدأ جوابك بالعربية مباشرة، ولا تبدأه بعبارة «مرجع الكتاب» ولا تكتب سطر مرجع في آخره.";
const LOCAL_FIX = "You are an English grammar corrector. Rewrite the user's sentence with correct grammar, keeping its meaning and words as much as possible. Time words like yesterday, ago, last week need the simple past (not have/has). Comparatives: taller / more important, never more taller. Output ONLY the corrected sentence, nothing else.";
async function askLocal(q, hist) {
  const fix = /صح(ّ)?ح|صحح|correct/i.test(q) && /[A-Za-z]{2,}.*[A-Za-z]{2,}/.test(q);
  let { ctx, src } = fix ? { ctx: "", src: [] } : localContext(q);
  if (!ctx && !fix && /مثال|أمثلة|امثلة|أكثر|اكثر|وضح|وضّح|اشرح|أعد|اعد|كمان|ماذا عن|another|more|again|example/i.test(q)) { const prev = [...hist].reverse().find(m => m.role === "user" && !/صح(ّ)?ح|correct/i.test(m.content)); if (prev) ({ ctx, src } = localContext(prev.content + " " + q)); }
  if (!ctx && !fix) return "لم أجد هذا في الكتاب. أستطيع أن أشرح لك قاعدة من قواعد الكتاب (مثل: since و for، أو a و an)، أو معنى كلمة من كلمات الدروس (مثل: eligible)، أو طريقة مهمة من مهام الاختبار، أو أصحح لك جملة إنجليزية (اكتب: صحح الجملة: ...).";
  if (!localAI) await probeLocalAI();
  if (!localAI) {
    if (fix) return "تصحيح الجمل يحتاج المساعد الذكي، وهو غير متاح على هذا الجهاز. اكتب سؤالك عن قاعدة أو كلمة، فأعرض لك شرحها من الكتاب.";
    return bookAnswer(q, ctx, src);
  }
  const c = new AbortController(); const tm = setTimeout(() => c.abort(), 120000);
  const call = (msgs, mt, t) => localChat(msgs, mt, t, false, 60000);
  try {
    if (fix) {
      const sent = (q.match(/[A-Za-z][A-Za-z'’ ,.!?-]*[A-Za-z.!?]/g) || []).sort((x, y) => y.length - x.length)[0] || q;
      const out = (await call([{ role: "system", content: LOCAL_FIX }, { role: "user", content: sent }], 80, 0)).split("\n")[0].replace(/^["“]|["”]$/g, "").trim();
      if (!out) throw new Error("empty");
      const same = out.replace(/[.!?\s]+$/, "").toLowerCase() === sent.replace(/[.!?\s]+$/, "").toLowerCase();
      return (same ? "جملتك صحيحة: " : "الصواب: ") + out + "\n\n(تصحيح آلي من نموذج صغير على جهازك، فتأكد منه إن شككت.)";
    }
    const msgs = [{ role: "system", content: LOCAL_SYS + "\n\nمرجع الكتاب:\n" + ctx }, ...hist.filter((m, i, arr) => (m.role === "user" && !(arr[i + 1] && /^(من الكتاب|لم أجد|تصحيح الجمل يحتاج|تعذر الاتصال)/.test(arr[i + 1].content))) || (m.role === "assistant" && !/^(من الكتاب|لم أجد|تصحيح الجمل يحتاج|تعذر الاتصال)/.test(m.content))).slice(-4).map(m => ({ role: m.role, content: m.role === "assistant" ? m.content.split(/\n+(من الكتاب:|المرجع في الكتاب|\(تصحيح آلي)/)[0].trim() : m.content })), { role: "user", content: q }];
    let a = await call(msgs, 450, 0.1);
    a = a.replace(/^من الكتاب \(المساعد[^\n]*\n+/, "");
    a = a.replace(/^\s*(مرجع الكتاب:?|According to[^,:\n]{0,40}[,:])\s*/i, "").split(/\n+\**\s*(من الكتاب:|المرجع)/)[0].replace(/\n+\(استخدم[^\n]*\)\s*$/, "").trim();
    if (!a) throw new Error("empty");
    const keys = bookKeys(q, ctx);
    return a + (keys ? "\n\nمن الكتاب:\n" + keys : "") + `\n\nالمرجع في الكتاب والموقع: ${src.join("، ")}.`;
  } finally { clearTimeout(tm); }
}
setTimeout(probeLocalAI, 400); setInterval(probeLocalAI, 30000);
function bookKeys(q, ctx) {
  let lat = [...new Set((q.toLowerCase().match(/[a-z][a-z'-]*/g) || []).filter(w => !EN_STOP.has(w)))];
  if (lat.some(w => !["a", "an", "the"].includes(w))) lat = lat.filter(w => !["a", "an", "the"].includes(w));
  if (!lat.length) return "";
  const re = w => new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i");
  const lines = [...new Set(ctx.split(/\n|\s\|\s/).map(x => x.replace(/^[-–•\s]+/, "").trim()).filter(x => x.length > 8 && x.length < 220 && !x.startsWith("أمثلة")))];
  const titles = new Set(ctx.split("\n\n").map(bk => bk.split("\n")[0].trim()));
  const hit = lines.filter(x => !titles.has(x)).map(x => ({ x, n: lat.filter(w => re(w).test(x)).length + (lat.some(w => x.toLowerCase().startsWith(w)) ? 1 : 0) })).filter(o => o.n && !/^[^:]{0,60}:\s*$/.test(o.x)).sort((a, b) => b.n - a.n || a.x.length - b.x.length);
  const pick = []; for (const o of hit) { if (pick.length >= 3) break; if (!pick.some(p => p.includes(o.x) || o.x.includes(p))) pick.push(o.x); }
  return pick.map(x => "– " + x).join("\n");
}
function bookAnswer(q, ctx, src) {
  const toks = (q.toLowerCase().match(/[a-z]{2,}/g) || []).concat((q.match(/[\u0621-\u064A]{3,}/g) || []).map(w => w.replace(/^ال/, "")));
  const out = ctx.split("\n\n").map(block => {
    const lines = block.split("\n"), title = lines[0];
    const parts = lines.slice(1).flatMap(l => /^-\s/.test(l.trim()) ? [l] : l.replace(/\|\s*(table|list)\s*\|/g, "|").split(/\s*\|\s*|(?<=[.؟!])\s+(?=[\u0600-\u06FF])/)).map(x => x.replace(/^[-–\s]+/, "").trim()).filter(x => x.length > 3 && !/^[^:]{0,60}:\s*$/.test(x));
    const hit = parts.filter(x => toks.some(t => x.toLowerCase().includes(t)));
    const pick = (hit.length ? [parts[0], ...hit.filter(x => x !== parts[0])] : parts).slice(0, 7);
    return "• " + title + "\n" + pick.map(x => "– " + x).join("\n");
  }).join("\n\n");
  return "من الكتاب (المساعد الذكي غير مشغّل على هذا الجهاز):\n\n" + out + `\n\nالمرجع: ${src.join("، ")}.`;
}
/* ---------------- أدوات: التذكير اليومي، الأصوات دون إنترنت، النسخة الاحتياطية ---------------- */
const SITE_URL = location.origin + location.pathname.replace(/[^/]*$/, "");
const pad2 = n => String(n).padStart(2, "0");
function remindLeft() { return Math.max(1, 112 - planDay() + 1); }
function remindFirst(t) { const [h, m] = (t || "19:00").split(":").map(Number); const d = new Date(); d.setHours(h, m, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1); const st = new Date(S.start + "T00:00:00"); if (st > d) { st.setHours(h, m, 0, 0); return st; } return d; }
const icsDate = d => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
function remindICS(t) {
  const d = remindFirst(t), e = new Date(d.getTime() + 2 * 3600e3), now = new Date(), n = remindLeft();
  const stamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}00Z`;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Zero2Tofel//AR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    "UID:z2t-daily-lesson@zero2tofel", "DTSTAMP:" + stamp, "DTSTART:" + icsDate(d), "DTEND:" + icsDate(e), `RRULE:FREQ=DAILY;COUNT=${n}`,
    "SUMMARY:Zero2Tofel: درس اليوم (ساعتان)", "DESCRIPTION:افتح الموقع وابدأ درس اليوم مع مؤقت الساعتين: " + SITE_URL, "URL:" + SITE_URL,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", "DESCRIPTION:وقت درس التوفل", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
function remindGoogle(t) {
  const d = remindFirst(t), e = new Date(d.getTime() + 2 * 3600e3);
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Zero2Tofel: درس اليوم (ساعتان)") +
    "&dates=" + icsDate(d) + "/" + icsDate(e) + "&recur=" + encodeURIComponent(`RRULE:FREQ=DAILY;COUNT=${remindLeft()}`) +
    "&details=" + encodeURIComponent("افتح الموقع وابدأ درس اليوم مع مؤقت الساعتين: " + SITE_URL);
}
function dlFile(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
function longToast(msg, ms = 9000) { const t = $("#toast"); if (!t) return; t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), ms); }
function remindTick() {
  if (!S.remind || S.remindShown === today()) return;
  const [h, m] = S.remind.split(":").map(Number), now = new Date();
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  const n = nextDay(); if (dayDone(planDay())) return;
  S.remindShown = today(); save(false); longToast(`حان وقت الدراسة: درس يومك ${pos(n)} بانتظارك، ساعتان مع المؤقت.`);
}
setTimeout(remindTick, 2500); setInterval(remindTick, 60000);

const DATA_FILES = ["data/days.json", "data/words.json", "data/weeks.json", "data/rules.json", "data/practice.json", "data/a1.json", "data/scores.json", "audio/index.json"];
let audioJob = null;
async function audioList() { const j = await fetch("audio/index.json").then(r => r.json()); return ["ar", "en"].flatMap(l => (j[l] || []).map(h => new URL(`audio/${l}/${h}.mp3?v=${AUDIO_VER}`, location.href).href)); }
async function audioCount() { if (!("caches" in window)) return null; const urls = await audioList(), c = await caches.open("z2t-audio"); const keys = new Set((await c.keys()).map(r => r.url)); return [urls.filter(u => keys.has(u)).length, urls.length]; }
async function audioDownload(onp) {
  const urls = await audioList(), c = await caches.open("z2t-audio"); const keys = new Set((await c.keys()).map(r => r.url));
  const todo = urls.filter(u => !keys.has(u)); let done = urls.length - todo.length, fail = 0, i = 0;
  DATA_FILES.forEach(f => fetch(f).catch(() => {}));
  onp(done, urls.length);
  const worker = async () => { while (i < todo.length && audioJob) { const u = todo[i++]; try { const r = await fetch(u); if (r.ok) await c.put(u, r.clone()); else fail++; } catch (e) { fail++; } done++; if (done % 20 === 0 || done === urls.length) onp(done, urls.length); } };
  await Promise.all(Array.from({ length: 8 }, worker)); onp(done, urls.length); return fail;
}
function toolsCard() {
  return `<div class="sec-h">أدوات</div>
   <div class="card tools">
    <div class="field"><label>${ic("timer")} التذكير اليومي بوقت الدراسة</label>
     <div class="row" style="gap:8px"><input type="time" id="rmt" value="${S.remind || "19:00"}" style="flex:1"></div>
     <div style="display:grid;gap:8px;margin-top:10px"><button class="btn sec" id="rmics">${ic("dl")} أضف التذكير إلى تقويم هاتفك</button><a class="btn sec" id="rmg" href="${remindGoogle(S.remind || "19:00")}" target="_blank" rel="noopener">${ic("ext")} أضفه إلى Google Calendar</a></div>
     <p class="tiny" style="margin:8px 0 0">موعد يومي متكرر حتى نهاية الخطة، يرن حتى والموقع مغلق. وإذا كان الموقع مفتوحاً في هذا الوقت ينبهك أيضاً.</p></div>
    <div class="field"><label>${ic("vol")} الأصوات دون إنترنت</label>
     <div class="small muted" id="aust">جارٍ الفحص…</div><div class="prog" id="aubar" style="margin:8px 0;display:none"><i style="width:0%"></i></div>
     <button class="btn sec" id="audl">${ic("dl")} حمّل كل الأصوات (نحو 55 ميغابايت)</button>
     <p class="tiny" style="margin:8px 0 0">بعدها تسمع نطق الكلمات والشرح العربي دون إنترنت. الأفضل على Wi-Fi.</p></div>
    <div class="field" style="margin-bottom:0"><label>${ic("check")} نسخة احتياطية لتقدمك</label>
     <div style="display:grid;gap:8px"><button class="btn sec" id="bkex">${ic("dl")} احفظ تقدمي في ملف</button><button class="btn sec" id="bkim">${ic("layers")} استرجع تقدمي من ملف</button><input type="file" id="bkfile" accept=".json,application/json" hidden></div>
     <div id="bkmsg"></div>
     <p class="tiny" style="margin:8px 0 0">احفظ ملفاً كل أسبوع. تنقل به تقدمك إلى جهاز آخر، أو تسترجعه إذا مُسحت بيانات المتصفح.</p></div>
   </div>`;
}
function bindTools() {
  const rt = $("#rmt"); if (!rt) return;
  rt.onchange = () => { S.remind = rt.value || "19:00"; S.remindShown = null; save(); $("#rmg").href = remindGoogle(S.remind); toast("تم حفظ وقت الدراسة"); };
  $("#rmics").onclick = () => { S.remind = rt.value || "19:00"; save(); dlFile("Zero2Tofel-daily-reminder.ics", remindICS(S.remind), "text/calendar;charset=utf-8"); longToast("افتح الملف الذي تم تحميله واختر «إضافة» في التقويم.", 5000); };
  const st = $("#aust"), bar = $("#aubar"), bt = $("#audl");
  const show = (a, b) => { st.textContent = `محفوظ على جهازك: ${a.toLocaleString("en")} من ${b.toLocaleString("en")} مقطعاً${a >= b ? " ✓" : ""}`; bar.style.display = a > 0 && a < b ? "" : "none"; bar.firstElementChild.style.width = (100 * a / b).toFixed(1) + "%"; if (a >= b) { bt.innerHTML = ic("check") + " كل الأصوات محفوظة"; bt.disabled = true; } };
  if (!("caches" in window)) { st.textContent = "متصفحك لا يدعم الحفظ دون إنترنت."; bt.disabled = true; }
  else audioCount().then(r => r && show(...r)).catch(() => { st.textContent = ""; });
  if (audioJob) { bt.innerHTML = ic("x") + " إيقاف التحميل"; audioJob.view = show; }
  bt.onclick = async () => {
    if (audioJob) { audioJob = null; bt.innerHTML = ic("dl") + " أكمل تحميل الأصوات"; return; }
    audioJob = { view: show }; bt.innerHTML = ic("x") + " إيقاف التحميل"; bar.style.display = "";
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    const fail = await audioDownload((a, b) => { const v = audioJob && audioJob.view; if (v && document.body.contains(bt)) v(a, b); });
    const stopped = !audioJob; audioJob = null;
    if (document.body.contains(bt)) { const r = await audioCount(); if (r) show(...r); if (r && r[0] < r[1]) bt.innerHTML = ic("dl") + " أكمل تحميل الأصوات"; }
    toast(stopped ? "أوقفت التحميل، ويمكنك إكماله لاحقاً" : fail ? `اكتمل التحميل، وتعذر ${fail} مقطعاً: أعد المحاولة` : "حُفظت كل الأصوات على جهازك");
  };
  $("#bkex").onclick = () => { const j = { app: "Zero2Tofel", v: 1, exported: new Date().toISOString(), state: S, theme: localStorage.getItem("z2t_theme") }; dlFile(`Zero2Tofel-backup-${today()}.json`, JSON.stringify(j), "application/json"); toast("حُفظ ملف تقدمك في التنزيلات"); };
  $("#bkim").onclick = () => $("#bkfile").click();
  $("#bkfile").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return; const box = $("#bkmsg");
    let j; try { j = JSON.parse(await f.text()); } catch (er) { j = null; }
    if (!j || j.app !== "Zero2Tofel" || !j.state || typeof j.state.days !== "object") { box.innerHTML = `<div class="note bad" style="margin-top:10px">هذا الملف ليس نسخة احتياطية من Zero2Tofel. اختر الملف الذي حفظته من زر «احفظ تقدمي في ملف».</div>`; return; }
    const cnt = s => Object.values(s.days || {}).filter(x => x.done).length;
    box.innerHTML = `<div class="note" style="margin-top:10px">الملف من ${esc((j.exported || "").slice(0, 10))}: فيه ${cnt(j.state)} يوماً منجزاً و${Object.keys(j.state.words || {}).length} كلمة. سيستبدل تقدمك الحالي (${cnt(S)} يوماً).<button class="btn" id="bkok" style="margin-top:10px">استبدل تقدمي بهذا الملف</button></div>`;
    $("#bkok").onclick = () => { S = Object.assign(blank(), j.state); save(); if (j.theme) applyTheme(j.theme); toast("استرجعت تقدمك"); renderProfile(); };
  };
}

/* ---------------- dark / light theme ---------------- */
function isDark() { const t = document.documentElement.dataset.theme; return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; }
function applyTheme(t) {
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  try { t ? localStorage.setItem("z2t_theme", t) : localStorage.removeItem("z2t_theme"); } catch (e) {}
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = isDark() ? "#08090C" : "#F5F6F8";
  document.querySelectorAll("#thmT").forEach(b => b.innerHTML = ic(isDark() ? "sun" : "moon"));
}
document.addEventListener("click", e => { if (e.target.closest("#thmT")) { applyTheme(isDark() ? "light" : "dark"); toast(isDark() ? "الوضع الداكن" : "الوضع الفاتح"); } });
try { applyTheme(localStorage.getItem("z2t_theme")); } catch (e) {}
})();
