/* ==========================================================
   EDIT EVERYTHING HERE - this is the only place to change
   names, dates, times, venue and messages.
   Dates: YYYY-MM-DD   |   start: 24-hour HH:MM (India time)
   ========================================================== */
const CONFIG = {
  bride: "Ananya",
  groom: "Rohan",
  brideFamily: "Daughter of Mr. & Mrs. Mishra",
  groomFamily: "Son of Mr. & Mrs. Sharma",
  invite: "Together with our beloved families, we joyfully invite you to share in the happiness of our wedding and to bless us as we begin our life together.",
  closing: "Your love and blessings will make our day truly complete.",
  venue: {
    name: "The Grand Mayfair Palace",
    address: "Sachivalaya Marg, Unit 3, Bhubaneswar, Odisha 751001, India",
    mapsQuery: "The Grand Mayfair Palace, Bhubaneswar, Odisha"
  },
  events: [
    { name: "Haldi",    icon: "🌼", date: "2027-02-19", start: "10:00", time: "10:00 AM", note: "Wear yellow & join the fun" },
    { name: "Mehendi",  icon: "🌿", date: "2027-02-19", start: "16:00", time: "4:00 PM",  note: "Henna, music & dance" },
    { name: "Wedding",  icon: "🪔", date: "2027-02-20", start: "19:00", time: "7:00 PM",  note: "The sacred pheras", main: true },
    { name: "Reception",icon: "🥂", date: "2027-02-21", start: "19:30", time: "7:30 PM",  note: "An evening of dinner & celebration" }
  ],
  scratchThreshold: 0.45,   // 45% scratched -> auto reveal
  brushSize: 34
};

/* ---------------- helpers & derived data ---------------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const wedding = CONFIG.events.find(e => e.main) || CONFIG.events[0];
const dateOf = e => new Date(`${e.date}T00:00:00`);
const longDate = e => dateOf(e).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const startOf = e => new Date(`${e.date}T${e.start}:00+05:30`);
const DATA = { ...CONFIG, weddingDate: longDate(wedding), weddingTime: wedding.time };

document.title = `${CONFIG.bride} & ${CONFIG.groom} | Wedding Invitation`;
$$("[data-bind]").forEach(el => {
  el.textContent = el.dataset.bind.split(".").reduce((o, k) => (o ? o[k] : ""), DATA);
});
$("#monogram").textContent = `${CONFIG.bride[0]} & ${CONFIG.groom[0]}`;
$("#rvWeek").textContent = dateOf(wedding).toLocaleDateString("en-IN", { weekday: "long" });
$("#rvDay").textContent = dateOf(wedding).getDate();
$("#rvMonth").textContent = dateOf(wedding).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
$("#rvTime").textContent = wedding.time;
$("#mapBtn").href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(CONFIG.venue.mapsQuery);
$("#eventGrid").innerHTML = CONFIG.events.map(e => `
  <article class="ev${e.main ? " main" : ""}">
    <div class="ic">${e.icon}</div><h3>${e.name}</h3>
    <p class="d">${longDate(e)}</p><p>${e.time}</p>${e.note ? `<p class="n">${e.note}</p>` : ""}
  </article>`).join("");

/* Floral corners + falling petals (SVG, no image files) */
const CORNER = ["c1", "c2", "c3", "c4"].map(c => `<svg class="corner ${c}"><use href="#corner"/></svg>`).join("");
$$(".fl").forEach(s => s.insertAdjacentHTML("afterbegin", CORNER));
const COLORS = ["#e3a1a1", "#e8b04a", "#f6d9d3", "#d98a8a"];
function petals(box, n) {
  box.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const s = 16 + Math.random() * 22;
    box.insertAdjacentHTML("beforeend",
      `<svg class="petal" viewBox="0 0 100 100" style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;--p:${COLORS[i % 4]};--dx:${Math.random() * 120 - 60}px;animation-duration:${9 + Math.random() * 9}s;animation-delay:-${Math.random() * 14}s"><use href="#flower"/></svg>`);
  }
}
petals($("#petalsWelcome"), 12);
petals($("#petalsFinal"), 22);

/* ---------------- envelope ---------------- */
let opened = false;
function openInvitation() {
  if (opened) return;
  opened = true;
  $("#env").classList.add("open");
  $("#openBtn").disabled = true;
  setTimeout(() => $("#welcome").classList.add("leave"), 2300);
  setTimeout(() => {
    $("#welcome").classList.add("hidden");
    $("#main").classList.remove("hidden");
    $("#resetBtn").classList.remove("hidden");
    window.scrollTo(0, 0);
    initScratch();
  }, 3200);
}
$("#openBtn").addEventListener("click", openInvitation);
$("#seal").addEventListener("click", openInvitation);

/* ---------------- scratch card ---------------- */
const cv = $("#scratchCanvas");
const ctx = cv.getContext("2d", { willReadFrequently: true });
let finished = false, drawing = false, touched = false, last = null, lastCheck = 0;

function paintSurface() {
  const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
  const w = r.width, h = r.height;
  cv.width = w * d; cv.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.globalCompositeOperation = "source-over";

  const g = ctx.createLinearGradient(0, 0, w, h);
  [[0, "#9c7424"], [.25, "#e8cd85"], [.5, "#b8913b"], [.75, "#f3dc9c"], [1, "#a07a28"]].forEach(([p, c]) => g.addColorStop(p, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

  // decorative lattice
  ctx.strokeStyle = "rgba(90,58,8,.25)"; ctx.lineWidth = 1;
  for (let x = -h; x < w + h; x += 16) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.moveTo(x + h, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  // paisley-like dots
  ctx.fillStyle = "rgba(255,245,210,.4)";
  for (let x = 8; x < w; x += 32) for (let y = 8; y < h; y += 32) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
  // sparkles
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * .5})`;
    ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.8 + .4, 0, 7); ctx.fill();
  }
  // double border
  ctx.strokeStyle = "rgba(255,246,214,.85)"; ctx.lineWidth = 2; ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.lineWidth = 1; ctx.strokeRect(15, 15, w - 30, h - 30);

  // text plate + text
  const fs = Math.max(17, Math.min(24, w / 15));
  ctx.fillStyle = "rgba(111,36,52,.88)";
  ctx.fillRect(w * .1, h / 2 - fs * 1.9, w * .8, fs * 3.8);
  ctx.fillStyle = "#fbeed0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `700 ${fs}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText("Scratch Here", w / 2, h / 2 - fs * .75);
  ctx.font = `600 ${fs * .8}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText("To Reveal The Wedding Date", w / 2, h / 2 + fs * .8);
}

function initScratch() {
  finished = drawing = touched = false; last = null;
  cv.classList.remove("clear"); cv.style.display = "block";
  $("#reveal").classList.remove("show");
  $("#hint").classList.remove("hidden"); $("#hint").style.opacity = "";
  $("#progressTxt").classList.add("hidden");
  $("#after").classList.add("hidden"); $("#after").classList.remove("show");
  paintSurface();
}

function pos(e) {
  const r = cv.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function scratchTo(p) {
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = CONFIG.brushSize;
  ctx.beginPath();
  ctx.moveTo(last.x, last.y);
  ctx.lineTo(p.x + .01, p.y + .01);
  ctx.stroke();
  last = p;
}
function scratchedRatio() {
  const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
  let clear = 0, total = 0;
  for (let i = 3; i < data.length; i += 32) { total++; if (data[i] < 128) clear++; }
  return clear / total;
}
function checkProgress(force) {
  const now = performance.now();
  if (!force && now - lastCheck < 120) return;
  lastCheck = now;
  const pct = scratchedRatio();
  const t = $("#progressTxt");
  t.classList.remove("hidden");
  t.textContent = `${Math.min(100, Math.round(pct / CONFIG.scratchThreshold * 100))}% revealed`;
  if (pct >= CONFIG.scratchThreshold) finish();
}
function finish() {
  if (finished) return;
  finished = true; drawing = false;
  cv.classList.add("clear");
  $("#reveal").classList.add("show");
  $("#hint").style.opacity = 0;
  $("#progressTxt").classList.add("hidden");
  setTimeout(() => { cv.style.display = "none"; }, 950);
  setTimeout(() => {
    $("#after").classList.remove("hidden");
    requestAnimationFrame(() => $("#after").classList.add("show"));
    $("#invitation").scrollIntoView({ behavior: "smooth" });
  }, 2600);
}

cv.addEventListener("pointerdown", e => {
  if (finished) return;
  e.preventDefault();
  drawing = touched = true;
  cv.setPointerCapture(e.pointerId);
  last = pos(e); scratchTo(last);
});
cv.addEventListener("pointermove", e => {
  if (!drawing || finished) return;
  e.preventDefault();
  (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => scratchTo(pos(ev)));
  checkProgress();
});
["pointerup", "pointercancel", "pointerleave"].forEach(t =>
  cv.addEventListener(t, () => { if (drawing) { drawing = false; if (!finished) checkProgress(true); } }));
// Block page scroll/zoom while scratching on touch devices
["touchstart", "touchmove"].forEach(t => cv.addEventListener(t, e => e.preventDefault(), { passive: false }));
window.addEventListener("resize", () => { if (!finished && !touched && !$("#main").classList.contains("hidden")) paintSurface(); });

/* ---------------- countdown ---------------- */
const pad = n => String(n).padStart(2, "0");
function tick() {
  let s = Math.max(0, Math.floor((startOf(wedding) - Date.now()) / 1000));
  $("#cdD").textContent = pad(Math.floor(s / 86400));
  $("#cdH").textContent = pad(Math.floor(s % 86400 / 3600));
  $("#cdM").textContent = pad(Math.floor(s % 3600 / 60));
  $("#cdS").textContent = pad(s % 60);
}
tick(); setInterval(tick, 1000);

/* ---------------- reset / demo ---------------- */
$("#resetBtn").addEventListener("click", () => {
  opened = false;
  $("#env").classList.remove("open");
  $("#openBtn").disabled = false;
  $("#welcome").classList.remove("hidden", "leave");
  $("#main").classList.add("hidden");
  $("#resetBtn").classList.add("hidden");
  initScratch();
  window.scrollTo(0, 0);
});
