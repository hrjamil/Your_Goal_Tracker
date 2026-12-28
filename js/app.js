// ==========================================
// AI/ML Routine Tracker - Core Application JS
// Apna College · 5-Month Job-Ready Plan
// ==========================================

// Category color and label mapping
const CATS = {
  study: ["Study", "#3b82f6"],
  practice: ["Practice", "#14b8a6"],
  dsa: ["DSA", "#8b5cf6"],
  de: ["Data Engineering", "#ef4444"],
  lang: ["Language", "#84cc16"],
  rest: ["Rest", "#22c55e"],
  meal: ["Meal", "#f97316"],
  care: ["Care", "#94a3b8"],
  friends: ["Friends", "#ec4899"],
  extra: ["Extra", "#eab308"],
  phone: ["Phone", "#06b6d4"],
  sleep: ["Sleep", "#4f46e5"]
};

const getCat = c => CATS[c] || ["Extra", "#eab308"];

const mk = (p, a) => a.map((x, i) => ({
  id: p + i,
  s: x[0],
  e: x[1],
  a: x[2],
  c: x[3]
}));

// Default routines (Updated with VU-SICIP class schedule)
const DEF = () => ({
  sat: mk("sat", [
    ["08:30", "09:00", "Wake up, water, light stretch", "care"],
    ["09:00", "09:30", "Shower", "care"],
    ["09:30", "10:00", "Get ready / travel to class", "extra"],
    ["10:00", "13:00", "Data Engineering class", "de"],
    ["13:00", "13:40", "Lunch", "meal"],
    ["13:40", "14:00", "Short rest", "rest"],
    ["14:00", "16:00", "Data Engineering class", "de"],
    ["16:00", "18:00", "Language class", "lang"],
    ["18:00", "19:00", "Extra (Travel back, get ready)", "extra"],
    ["19:00", "21:30", "Outside", "friends"],
    ["21:30", "22:10", "Dinner", "meal"],
    ["22:10", "23:10", "Extra (Relax, Others work)", "extra"],
    ["23:10", "01:10", "Study 3 (Deep focus): Review today's classes + practice", "practice"],
    ["01:10", "01:25", "Short break", "rest"],
    ["01:25", "02:30", "DSA: Learn a topic and solve problems", "dsa"],
    ["02:30", "03:00", "Phone time", "phone"],
    ["03:00", "10:00", "Sleep", "sleep"]
  ]),
  smw: mk("smw", [
    ["10:00", "10:30", "Wake up, water, light stretch", "care"],
    ["10:30", "11:00", "Shower", "care"],
    ["11:00", "12:00", "Study 1: New recorded lecture (Theory)", "study"],
    ["12:00", "13:30", "Practice: Exercises based on today's lecture", "practice"],
    ["13:30", "14:00", "Break / Walk", "rest"],
    ["14:00", "14:40", "Lunch", "meal"],
    ["14:40", "15:10", "Nap (Noon dip)", "rest"],
    ["15:10", "16:30", "Study 2 (light): Practice, Notes, Rewatch, Assignments", "study"],
    ["16:30", "17:00", "Break / Get ready for class", "rest"],
    ["17:00", "19:00", "Data Engineering class", "de"],
    ["19:00", "21:00", "Language class", "lang"],
    ["21:00", "21:40", "Dinner", "meal"],
    ["21:40", "22:40", "Extra (Relax, Others work)", "extra"],
    ["22:40", "23:40", "DSA: Learn a topic and solve problems", "dsa"],
    ["23:40", "01:40", "Study 3 (Deep focus): Review class notes + practice and projects", "practice"],
    ["01:40", "01:55", "Short break", "rest"],
    ["01:55", "02:30", "Revision and hard problems", "practice"],
    ["02:30", "03:00", "Phone time", "phone"],
    ["03:00", "10:00", "Sleep", "sleep"]
  ]),
  tue: mk("tue", [
    ["10:00", "10:30", "Wake up, water, light stretch", "care"],
    ["10:30", "11:00", "Shower", "care"],
    ["11:00", "12:00", "Study 1: New recorded lecture (Theory)", "study"],
    ["12:00", "13:30", "Practice: Exercises based on today's lecture", "practice"],
    ["13:30", "14:00", "Break / Walk", "rest"],
    ["14:00", "14:40", "Lunch", "meal"],
    ["14:40", "15:10", "Nap (Noon dip)", "rest"],
    ["15:10", "16:30", "Study 2 (light): Practice, Notes, Rewatch, Assignments", "study"],
    ["16:30", "17:00", "Break (Tea, music, no screens)", "rest"],
    ["17:00", "18:00", "DSA: Learn a topic and solve problems", "dsa"],
    ["18:00", "19:00", "Extra (Get ready, travel, workout)", "extra"],
    ["19:00", "21:30", "Outside", "friends"],
    ["21:30", "22:10", "Dinner", "meal"],
    ["22:10", "23:10", "Extra (Relax, Others work)", "extra"],
    ["23:10", "01:10", "Study 3 (Deep focus): Practice and projects", "practice"],
    ["01:10", "01:25", "Short break", "rest"],
    ["01:25", "02:30", "Revision and hard problems", "practice"],
    ["02:30", "03:00", "Phone time", "phone"],
    ["03:00", "10:00", "Sleep", "sleep"]
  ]),
  thu: mk("thu", [
    ["10:00", "10:30", "Wake up, water, light stretch", "care"],
    ["10:30", "11:00", "Shower", "care"],
    ["11:00", "13:30", "Weekly revision (Apna College + class notes, weak problems)", "practice"],
    ["13:30", "14:00", "Break", "rest"],
    ["14:00", "14:40", "Lunch", "meal"],
    ["14:40", "18:00", "Free time, rest, hobbies", "rest"],
    ["18:00", "21:30", "Outside / Friends / Family", "friends"],
    ["21:30", "22:10", "Dinner", "meal"],
    ["22:10", "23:30", "Mini project or Kaggle (light, optional)", "practice"],
    ["23:30", "00:00", "Pack bag and plan for Friday", "extra"],
    ["00:00", "00:30", "Phone time", "phone"],
    ["00:30", "07:30", "Sleep", "sleep"]
  ]),
  fri: mk("fri", [
    ["07:30", "08:00", "Wake up, water, light stretch", "care"],
    ["08:00", "08:30", "Shower", "care"],
    ["08:30", "09:00", "Get ready / travel to class", "extra"],
    ["09:00", "10:00", "Language class", "lang"],
    ["10:00", "12:30", "Data Engineering class", "de"],
    ["12:30", "13:10", "Lunch", "meal"],
    ["13:10", "13:40", "Nap (Noon dip)", "rest"],
    ["13:40", "14:30", "Break / Walk", "rest"],
    ["14:30", "16:00", "Data Engineering class", "de"],
    ["16:00", "17:00", "Language class", "lang"],
    ["17:00", "18:00", "Extra (Travel back, relax)", "extra"],
    ["18:00", "19:00", "Study 2 (light): Review today's class notes", "study"],
    ["19:00", "21:30", "Outside / Friends / Family", "friends"],
    ["21:30", "22:10", "Dinner", "meal"],
    ["22:10", "23:10", "Extra (Relax, Others work)", "extra"],
    ["23:10", "00:10", "DSA: Learn a topic and solve problems", "dsa"],
    ["00:10", "01:00", "Revision and hard problems", "practice"],
    ["01:00", "01:30", "Phone time", "phone"],
    ["01:30", "08:30", "Sleep", "sleep"]
  ])
});

const KEY = "aiml-routine-v1";

// Weekday metadata (Saturday -> Friday week order)
const WEEKDAYS = [
  { i: "6", short: "Sat", name: "Saturday" },
  { i: "0", short: "Sun", name: "Sunday" },
  { i: "1", short: "Mon", name: "Monday" },
  { i: "2", short: "Tue", name: "Tuesday" },
  { i: "3", short: "Wed", name: "Wednesday" },
  { i: "4", short: "Thu", name: "Thursday" },
  { i: "5", short: "Fri", name: "Friday" }
];

function createDefaultTpl() {
  const d = DEF();
  return {
    routines: {
      r_sat: { id: "r_sat", name: "Saturday (Class Day)", rows: d.sat },
      r_smw: { id: "r_smw", name: "Sun, Mon, Wed (Class Days)", rows: d.smw },
      r_tue: { id: "r_tue", name: "Tuesday (Apna College)", rows: d.tue },
      r_thu: { id: "r_thu", name: "Thursday (Light / Off Day)", rows: d.thu },
      r_fri: { id: "r_fri", name: "Friday (Class Day)", rows: d.fri }
    },
    map: {
      "6": "r_sat",
      "0": "r_smw",
      "1": "r_smw",
      "2": "r_tue",
      "3": "r_smw",
      "4": "r_thu",
      "5": "r_fri"
    }
  };
}

// Safe state loader with schema validation & recovery
function loadState() {
  let data = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) data = JSON.parse(raw);
  } catch (e) {
    console.error("Storage parse error:", e);
  }

  if (!data || typeof data !== "object") {
    data = {};
  }

  // Migrate legacy { wk, fr } template to flexible routines + weekday map
  if (!data.tpl || typeof data.tpl !== "object") {
    data.tpl = createDefaultTpl();
  } else if (!data.tpl.routines || !data.tpl.map) {
    data.tpl = createDefaultTpl(data.tpl.wk, data.tpl.fr);
  }

  // Validate routines & map integrity
  const rKeys = Object.keys(data.tpl.routines);
  if (rKeys.length === 0) {
    data.tpl = createDefaultTpl();
  }
  const fallbackRid = Object.keys(data.tpl.routines)[0];
  WEEKDAYS.forEach(w => {
    const mapped = data.tpl.map[w.i];
    if (!mapped || !data.tpl.routines[mapped]) {
      data.tpl.map[w.i] = fallbackRid;
    }
  });

  if (!Array.isArray(data.cols)) data.cols = [];
  if (!data.logs || typeof data.logs !== "object" || Array.isArray(data.logs)) data.logs = {};
  if (!data.days || typeof data.days !== "object" || Array.isArray(data.days)) data.days = {};
  if (!data.notes || typeof data.notes !== "object" || Array.isArray(data.notes)) data.notes = {};
  if (typeof data.theme !== "string") data.theme = null;

  if (!data.goal || typeof data.goal !== "object" || typeof data.goal.title !== "string" || typeof data.goal.targetDate !== "string") {
    data.goal = null;
  }

  return data;
}

let S = loadState();

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    console.warn("Storage save failed:", e);
  }
};

const $ = s => document.querySelector(s);

// Complete HTML and attribute escaping to prevent XSS
const esc = s => String(s == null ? "" : s)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

// Safe date helpers
const ymd = d => {
  const dt = d instanceof Date ? d : new Date(d);
  return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
};

// Construct date at noon (12:00) to safely prevent Daylight Saving Time boundary shifts
const pd = k => {
  if (!k || typeof k !== "string") return new Date();
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
};

// Safe time parsing & duration
const tmin = t => {
  if (!t || typeof t !== "string" || !t.includes(":")) return 0;
  const [h, m] = t.split(":").map(Number);
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
};

const dur = r => {
  if (!r || !r.s || !r.e) return 0;
  const s = tmin(r.s), e = tmin(r.e);
  if (s === e) return 0;
  let m = e - s;
  if (m < 0) m += 1440; // overnight crossing
  return m;
};

const fd = m => {
  const h = Math.floor(m / 60), x = m % 60;
  return (h ? h + "h" : "") + (h && x ? " " : "") + (x ? x + "m" : "") || "0m";
};

const f12 = t => {
  if (!t || typeof t !== "string" || !t.includes(":")) return "--:--";
  let [h, m] = t.split(":").map(Number);
  if (isNaN(h)) h = 0;
  if (isNaN(m)) m = 0;
  const p = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return h + ":" + String(m).padStart(2, "0") + " " + p;
};

// Flexible weekday routine lookup
const routineIdForDate = k => {
  const dayIdx = String(pd(k).getDay());
  const rid = S.tpl.map[dayIdx];
  return (rid && S.tpl.routines[rid]) ? rid : Object.keys(S.tpl.routines)[0];
};
const routineForDate = k => S.tpl.routines[routineIdForDate(k)] || { id: "", name: "Default", rows: [] };
const clone = o => JSON.parse(JSON.stringify(o));
const rowsFor = k => S.days[k] || routineForDate(k).rows || [];

// Dynamic today function
const getToday = () => ymd(new Date());
let lastKnownToday = getToday();

function freezePast() {
  const curToday = getToday();
  Object.keys(S.logs).forEach(k => {
    if (k < curToday && !S.days[k]) {
      S.days[k] = clone(routineForDate(k).rows);
    }
  });
}

function mutRows() {
  if (tab === "def") {
    freezePast();
    const r = S.tpl.routines[defRoutineId];
    return r ? r.rows : [];
  }
  if (!S.days[sel]) {
    S.days[sel] = clone(routineForDate(sel).rows);
  }
  return S.days[sel];
}

if ((S.v || 0) < 4) {
  freezePast();
  S.tpl = createDefaultTpl();
  S.v = 4;
  save();
}

let sel = getToday();
let wkStart = startOf(new Date());
let mon = new Date();
mon = new Date(mon.getFullYear(), mon.getMonth(), 1);
let edit = false;
let armed = null;
let armedTimer = null;
let tab = "day";
let defDay = String(new Date().getDay());
let defRoutineId = S.tpl.map[defDay] || Object.keys(S.tpl.routines)[0];
let goalEditing = false;

// Week starts on Saturday (Sat=6: (6+1)%7=0, Sun=0: (0+1)%7=1)
function startOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 1) % 7));
  return x;
}

function stats(k) {
  const rows = rowsFor(k), lg = S.logs[k] || {}, by = {};
  let done = 0;
  rows.forEach(r => {
    if (lg[r.id] && lg[r.id].d) {
      done++;
      by[r.c] = (by[r.c] || 0) + dur(r);
    }
  });
  return {
    done,
    total: rows.length,
    pct: rows.length ? Math.round((done / rows.length) * 100) : 0,
    by
  };
}

function streaks() {
  const th = 70;
  let cur = 0, first = true, d = pd(getToday());
  for (let i = 0; i < 730; i++) {
    if (d.getDay() !== 5) {
      const p = stats(ymd(d)).pct;
      if (p >= th) cur++;
      else if (!first) break;
    }
    first = false;
    d.setDate(d.getDate() - 1);
  }

  let best = 0, run = 0, prod = 0;
  const ks = Object.keys(S.logs).sort();
  if (ks.length) {
    d = pd(ks[0]);
    const end = pd(getToday());
    while (d <= end) {
      if (d.getDay() !== 5) {
        if (stats(ymd(d)).pct >= th) {
          run++;
          prod++;
          best = Math.max(best, run);
        } else {
          run = 0;
        }
      }
      d.setDate(d.getDate() + 1);
    }
  }
  return { cur, best, prod };
}

function renderWeek() {
  const curToday = getToday();
  let h = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(wkStart);
    d.setDate(d.getDate() + i);
    const k = ymd(d), p = stats(k).pct;
    const isFri = d.getDay() === 5;
    const isTod = k === curToday;

    h += `<button class="day ${k === sel ? "sel" : ""} ${isTod ? "today" : ""}" data-a="day" data-k="${k}">
      <small>${d.toLocaleDateString("en", { weekday: "short" })}</small>
      <b>${d.getDate()}</b>
      <div class="ring" style="background: conic-gradient(var(--ac) ${p * 3.6}deg, var(--bd) 0)">
        <span>${p}%</span>
      </div>
      <span class="tag ${isFri ? "off" : isTod ? "tod" : ""}">${isFri ? "off day" : isTod ? "today" : "&nbsp;"}</span>
    </button>`;
  }
  $("#week").innerHTML = h;
}

function renderStats() {
  const curToday = getToday();
  const s = stats(sel), h = c => fd(s.by[c] || 0), st = streaks();

  $("#stats").innerHTML = `
    <div class="card stat big">
      <div>
        <div class="l">${sel === curToday ? "Today’s" : "Day’s"} progress</div>
        <div class="v">${s.pct}%</div>
      </div>
      <div class="bar"><i style="width: ${s.pct}%"></i></div>
      <div style="text-align: right;">
        <div class="l">Tasks</div>
        <div class="v">${s.done}/${s.total}</div>
      </div>
    </div>
    <div class="card stat">
      <div class="l">Study</div>
      <div class="v">${h("study")}</div>
    </div>
    <div class="card stat">
      <div class="l">Practice</div>
      <div class="v">${h("practice")}</div>
    </div>
    <div class="card stat">
      <div class="l">DSA</div>
      <div class="v">${s.by.dsa ? '<span style="color:var(--ok)">✓ Done</span>' : '<span style="color:var(--mu); font-size:16px;">Pending</span>'}</div>
    </div>
    <div class="card stat">
      <div class="l">Streak</div>
      <div class="v">${st.cur} day${st.cur === 1 ? "" : "s"}</div>
    </div>
  `;

  $("#streakBox").innerHTML = `
    <div class="streak-header">
      <span class="streak-icon" aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
      </span>
      <strong class="streak-title">Consistency &amp; Streaks</strong>
    </div>
    <div class="streak-list">
      <div class="streak-row">
        <span class="streak-lbl">Current streak:</span>
        <strong class="streak-val">${st.cur} days</strong>
      </div>
      <div class="streak-row">
        <span class="streak-lbl">Best streak:</span>
        <strong class="streak-val">${st.best} days</strong>
      </div>
      <div class="streak-row">
        <span class="streak-lbl">Productive days (70%+):</span>
        <strong class="streak-val">${st.prod}</strong>
      </div>
    </div>
    <div class="streak-note">
      <span>Note: Friday is an off day and never breaks your streak.</span>
    </div>
  `;
}

// Change 2: Goal Day Counter
function addDaysToYmd(baseYmd, days) {
  const dt = pd(baseYmd);
  dt.setDate(dt.getDate() + days);
  return ymd(dt);
}

function diffDaysYmd(fromYmd, toYmd) {
  return Math.round((pd(toYmd) - pd(fromYmd)) / 86400000);
}

function renderGoal() {
  const el = $("#goalCard");
  if (!el) return;

  const plusSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';

  if (!S.goal) {
    el.innerHTML = `
      <div class="goal-active">
        <div class="goal-info">
          <div class="goal-kicker">Goal Day Counter</div>
          <div class="goal-title">No active goal set</div>
          <div class="goal-meta">Click + to set goal name, target date, or days.</div>
        </div>
        <div class="goal-right">
          <div class="goal-countdown">
            <span class="goal-days-num">--</span>
            <span class="goal-days-lbl">Days</span>
          </div>
          <button class="btn top-plus-btn" data-a="goal-open" title="Set, edit, or delete goal" aria-label="Manage goal">${plusSvg}</button>
        </div>
      </div>
    `;
    return;
  }

  const curToday = getToday();
  const remaining = diffDaysYmd(curToday, S.goal.targetDate);
  const formattedDate = pd(S.goal.targetDate).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
  let countClass = "";
  let numText = String(remaining);
  let lblText = remaining === 1 ? "Day Remaining" : "Days Remaining";

  if (remaining === 0) {
    countClass = "done";
    numText = "0";
    lblText = "Goal Day Today";
  } else if (remaining < 0) {
    countClass = "overdue";
    const abs = Math.abs(remaining);
    numText = String(abs);
    lblText = abs === 1 ? "Day Overdue" : "Days Overdue";
  }

  el.innerHTML = `
    <div class="goal-active">
      <div class="goal-info">
        <div class="goal-kicker">Active Goal</div>
        <div class="goal-title">Goal: ${esc(S.goal.title)}</div>
        <div class="goal-meta">Target Date: ${esc(formattedDate)}</div>
      </div>
      <div class="goal-right">
        <div class="goal-countdown ${countClass}" data-a="goal-open" style="cursor:pointer;" title="Click to edit or delete goal">
          <span class="goal-days-num">${numText}</span>
          <span class="goal-days-lbl">${lblText}</span>
        </div>
        <button class="btn top-plus-btn" data-a="goal-open" title="Set, edit, or delete goal" aria-label="Manage goal">${plusSvg}</button>
      </div>
    </div>
  `;
}

function openGoalModal() {
  const modal = $("#goalModal");
  const body = $("#goalModalBody");
  const titleEl = $("#goalModalTitle");
  if (!modal || !body) return;

  const curToday = getToday();
  const initTitle = S.goal ? S.goal.title : "";
  const initDate = S.goal ? S.goal.targetDate : addDaysToYmd(curToday, 45);
  const initDays = Math.max(0, diffDaysYmd(curToday, initDate));
  if (titleEl) titleEl.textContent = S.goal ? "Edit Goal" : "Set Active Goal";

  body.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px;">
      <label class="goal-field">
        <span>Goal Name</span>
        <input type="text" id="goalTitleInput" placeholder="e.g. Complete AI/ML Learning Roadmap" value="${esc(initTitle)}" maxlength="120">
      </label>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <label class="goal-field">
          <span>Target Date</span>
          <input type="date" id="goalDateInput" value="${esc(initDate)}">
        </label>
        <label class="goal-field">
          <span>Number of Days</span>
          <input type="number" id="goalDaysInput" min="0" max="3650" value="${initDays}">
        </label>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:4px;">
        ${S.goal ? `<button class="btn danger" data-a="goal-del">Delete Goal</button>` : `<span></span>`}
        <div style="display:flex; gap:8px;">
          <button class="btn" data-a="goal-cancel">Cancel</button>
          <button class="btn p" data-a="goal-save">Save Goal</button>
        </div>
      </div>
    </div>
  `;
  modal.classList.remove("hide");
}

function closeGoalModal() {
  const modal = $("#goalModal");
  if (modal) modal.classList.add("hide");
}

// Change 5: Real-Time Current Activity Banner (with live remaining time)
function renderLiveBanner() {
  const banner = $("#liveNowBanner");
  if (!banner) return;

  const nowD = new Date();
  const nm = nowD.getHours() * 60 + nowD.getMinutes();
  const curSec = nowD.getHours() * 3600 + nowD.getMinutes() * 60 + nowD.getSeconds();
  const curToday = getToday();
  const todayRows = rowsFor(curToday);
  const active = todayRows.find(r => checkIsNow(r.s, r.e, nm));
  const clockStr = nowD.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit", second: "2-digit" });

  banner.classList.toggle("has-active", Boolean(active));

  if (active) {
    const endSec = tmin(active.e) * 60;
    let remSec = endSec - curSec;
    if (remSec <= 0) remSec += 86400;
    const remStr = formatTimer(remSec) + " left";
    const cat = getCat(active.c);
    banner.innerHTML = `
      <div class="live-now-left">
        <span class="live-now-badge"><span class="live-dot"></span>Active Now</span>
        <div class="live-now-text">
          <span class="live-now-task">${esc(active.a)}</span>
          <span class="live-now-sub">${esc(cat[0])} · ${f12(active.s)} – ${f12(active.e)}</span>
        </div>
      </div>
      <div class="live-now-right">
        <div class="live-now-rem">${esc(remStr)}</div>
        <div class="live-now-clock">${esc(clockStr)}</div>
      </div>
    `;
  } else {
    banner.innerHTML = `
      <div class="live-now-left">
        <span class="live-now-badge idle">Free Time</span>
        <div class="live-now-text">
          <span class="live-now-task">No Active Task</span>
          <span class="live-now-sub">No scheduled activity at the current time</span>
        </div>
      </div>
      <div class="live-now-right">
        <div class="live-now-clock">${esc(clockStr)}</div>
      </div>
    `;
  }
}

function checkIsNow(sStr, eStr, nm) {
  const s = tmin(sStr), e = tmin(eStr);
  if (s === e) return false;
  return s < e ? (nm >= s && nm < e) : (nm >= s || nm < e);
}

function renderTable() {
  const k = sel, rows = rowsFor(k), lg = S.logs[k] || {};
  const d = pd(k), nowD = new Date(), nm = nowD.getHours() * 60 + nowD.getMinutes();
  const curToday = getToday();

  $("#dayTitle").textContent = d.toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });
  const assignedRoutine = routineForDate(k);
  $("#dayType").innerHTML = esc(assignedRoutine.name) +
    (S.days[k] ? '<span class="badge">Custom for this day</span>' : '<span class="badge">Default</span>');

  $("#toolBtns").innerHTML = (S.days[k] ?
    `<button class="btn" data-a="usedef">${armed === "use" ? "Click again to confirm" : "Save as default"}</button>
     <button class="btn danger" data-a="reset">${armed === "reset" ? "Click again to confirm" : "Reset to default"}</button> ` : "") +
    (edit ? `<button class="btn p" data-a="edit">Done editing</button>` : `<button class="btn" data-a="edit">Edit this day</button>`);

  let h = "<tr><th></th><th>Time</th><th>Activity</th><th>Category</th><th class=\"col-dur\">Duration</th><th>Completed / comments</th>" +
    S.cols.map(c => `<th>${esc(c.n)}${edit ? ` <a href="#" data-a="delcol" data-id="${esc(c.id)}" style="color:var(--danger);text-decoration:none;margin-left:4px" title="Delete column">✕</a>` : ""}</th>`).join("") +
    (edit ? "<th>Actions</th>" : "") + "</tr>";

  rows.forEach((r, i) => {
    const l = lg[r.id] || {};
    const cat = getCat(r.c);
    const isNow = k === curToday && checkIsNow(r.s, r.e, nm);

    h += `<tr data-rid="${esc(r.id)}" class="${l.d ? "done" : ""} ${isNow ? "now" : ""}" style="--c: ${cat[1]}">
      <td><input type="checkbox" data-chk="${esc(r.id)}" ${l.d ? "checked" : ""}></td>`;

    if (edit) {
      h += `<td style="min-width:145px">
        <input type="time" value="${esc(r.s)}" data-f="s" data-id="${esc(r.id)}">
        <input type="time" value="${esc(r.e)}" data-f="e" data-id="${esc(r.id)}" style="margin-top:4px">
      </td>
      <td><input type="text" value="${esc(r.a)}" data-f="a" data-id="${esc(r.id)}" maxlength="150"></td>`;
    } else {
      h += `<td class="tm">${f12(r.s)} – ${f12(r.e)}${isNow ? '<span class="live-pill"><span class="live-dot"></span>NOW</span>' : ''}</td>
      <td class="act">${esc(r.a)}</td>`;
    }

    if (edit) {
      h += `<td>
        <select data-f="c" data-id="${esc(r.id)}">
          ${Object.keys(CATS).map(c => `<option value="${c}" ${c === r.c ? "selected" : ""}>${CATS[c][0]}</option>`).join("")}
        </select>
      </td>`;
    } else {
      h += `<td><span class="cat-chip" style="--cc: ${cat[1]}"><span class="cat-dot"></span>${cat[0]}</span></td>`;
    }

    // Centered Duration in middle of row
    h += `<td class="col-dur dur-cell"><span class="dur">${fd(dur(r))}</span></td>`;
    h += `<td style="min-width:200px"><textarea rows="1" placeholder="What did you complete?" data-note="${esc(r.id)}" maxlength="500">${esc(l.n || "")}</textarea></td>`;

    S.cols.forEach(c => {
      h += `<td><input type="text" value="${esc((l.x || {})[c.id] || "")}" data-cv="${esc(r.id)}" data-col="${esc(c.id)}" maxlength="100"></td>`;
    });

    if (edit) {
      h += `<td style="white-space:nowrap">
        <button class="btn" data-a="up" data-id="${esc(r.id)}" ${i ? "" : "disabled"} title="Move up">↑</button>
        <button class="btn" data-a="dn" data-id="${esc(r.id)}" ${i < rows.length - 1 ? "" : "disabled"} title="Move down">↓</button>
        <button class="btn danger" data-a="del" data-id="${esc(r.id)}" title="Delete activity">✕</button>
      </td>`;
    }

    h += "</tr>";
  });

  $("#tbl").innerHTML = h;
  document.querySelectorAll("#tbl textarea[data-note]").forEach(autoExpandComment);

  $("#editExtra").innerHTML = edit ? `
    <div class="add">
      <button class="btn p" data-a="add">+ Add activity</button>
      <input type="text" id="newCol" placeholder="New column name (e.g. Difficulty, Link)" maxlength="30">
      <button class="btn" data-a="addcol">+ Add column</button>
    </div>
    <div class="sub" style="margin-top:8px">Edits here apply only to this specific day. To change the standard template for all days, use the “Default routine” tab.</div>
  ` : "";
}

function renderCal() {
  const cy = new Date().getFullYear(), my = mon.getFullYear();
  let ys = "";
  for (let y = Math.min(cy - 3, my); y <= Math.max(cy + 5, my); y++) {
    ys += `<option ${y === my ? "selected" : ""}>${y}</option>`;
  }
  $("#ySel").innerHTML = ys;
  $("#mSel").innerHTML = Array.from({ length: 12 }, (_, i) =>
    `<option value="${i}" ${i === mon.getMonth() ? "selected" : ""}>${new Date(2000, i, 1).toLocaleDateString("en", { month: "long" })}</option>`
  ).join("");

  let h = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map(x => `<h6>${x}</h6>`).join("");
  const off = (mon.getDay() + 1) % 7;
  const n = new Date(mon.getFullYear(), mon.getMonth() + 1, 0).getDate();
  const curToday = getToday();

  for (let i = 0; i < off; i++) h += `<button class="cd" disabled></button>`;
  for (let i = 1; i <= n; i++) {
    const k = ymd(new Date(mon.getFullYear(), mon.getMonth(), i));
    const p = stats(k).pct;
    h += `<button class="cd ${p >= 70 ? "g" : p > 0 ? "y" : ""} ${k === sel ? "sel" : ""} ${k === curToday ? "t" : ""}" data-a="day" data-k="${k}">${i}</button>`;
  }
  $("#cal").innerHTML = h;
}

function renderDef() {
  if (!S.tpl.routines[defRoutineId]) {
    defRoutineId = S.tpl.map[defDay] || Object.keys(S.tpl.routines)[0];
  }
  const activeRoutine = S.tpl.routines[defRoutineId];
  const rows = activeRoutine ? activeRoutine.rows : [];
  const allRoutines = Object.values(S.tpl.routines);
  const assignedDays = WEEKDAYS.filter(w => S.tpl.map[w.i] === defRoutineId);
  const activeDayMeta = WEEKDAYS.find(w => w.i === defDay) || WEEKDAYS[0];
  const opt = c => Object.keys(CATS).map(x => `<option value="${x}" ${x === c ? "selected" : ""}>${CATS[x][0]}</option>`).join("");

  let h = `
    <div class="card">
      <div class="weekday-tabs">
        ${WEEKDAYS.map(w => {
          const rid = S.tpl.map[w.i];
          const rObj = S.tpl.routines[rid];
          const isSel = w.i === defDay;
          return `<button class="weekday-pill ${isSel ? "on" : ""}" data-a="defDay" data-day="${w.i}">
            <strong>${w.short}</strong>
            <small title="${esc(rObj ? rObj.name : "")}">${esc(rObj ? rObj.name : "Default")}</small>
          </button>`;
        }).join("")}
      </div>

      <div class="routine-toolbar">
        <div class="routine-selector-group">
          <span style="font-size:12px; font-weight:700;">Routine for ${esc(activeDayMeta.name)}:</span>
          <select id="defRoutineSel">
            ${allRoutines.map(r => `<option value="${esc(r.id)}" ${r.id === defRoutineId ? "selected" : ""}>${esc(r.name)} (${r.rows.length})</option>`).join("")}
          </select>
          <input type="text" class="routine-name-input" id="defRoutineName" value="${esc(activeRoutine ? activeRoutine.name : "")}" placeholder="Routine name" maxlength="40">
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn p" data-a="newroutine">+ New routine</button>
          ${allRoutines.length > 1 ? `<button class="btn danger" data-a="delroutine">Delete routine</button>` : ""}
        </div>
      </div>

      <div class="routine-assign-bar">
        <span style="font-size:12px; font-weight:700;">Assign "${esc(activeRoutine ? activeRoutine.name : "")}" to days:</span>
        ${WEEKDAYS.map(w => {
          const isOn = S.tpl.map[w.i] === defRoutineId;
          return `<button class="day-assign-chip ${isOn ? "on" : ""}" data-a="toggleday" data-day="${w.i}">${w.short}</button>`;
        }).join("")}
      </div>

      ${assignedDays.length > 1 ? `
        <div class="scope-banner">
          <span><strong>Grouped routine:</strong> Assigned to ${assignedDays.map(w => w.short).join(", ")}. Edits below update all ${assignedDays.length} assigned days.</span>
          <button class="btn" data-a="splitday">Edit only ${esc(activeDayMeta.name)} (split)</button>
        </div>
      ` : `
        <div class="sub" style="margin-bottom:12px">
          Assigned only to ${esc(activeDayMeta.name)}. Changes apply from today onward; past days keep their existing schedule.
        </div>
      `}

      <div class="scroll">
        <table>
          <tr>
            <th>Time</th>
            <th>Activity</th>
            <th class="col-dur">Duration</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>`;

  rows.forEach((r, i) => {
    const cat = getCat(r.c);
    h += `<tr data-rid="${esc(r.id)}" style="--c: ${cat[1]}">
      <td style="min-width:145px">
        <input type="time" value="${esc(r.s)}" data-f="s" data-id="${esc(r.id)}">
        <input type="time" value="${esc(r.e)}" data-f="e" data-id="${esc(r.id)}" style="margin-top:4px">
      </td>
      <td><input type="text" value="${esc(r.a)}" data-f="a" data-id="${esc(r.id)}" maxlength="150"></td>
      <td class="col-dur dur-cell"><span class="dur">${fd(dur(r))}</span></td>
      <td><select data-f="c" data-id="${esc(r.id)}">${opt(r.c)}</select></td>
      <td style="white-space:nowrap">
        <button class="btn" data-a="up" data-id="${esc(r.id)}" ${i ? "" : "disabled"} title="Move up">↑</button>
        <button class="btn" data-a="dn" data-id="${esc(r.id)}" ${i < rows.length - 1 ? "" : "disabled"} title="Move down">↓</button>
        <button class="btn danger" data-a="del" data-id="${esc(r.id)}" title="Delete activity">✕</button>
      </td>
    </tr>`;
  });

  h += `</table></div>
    <div class="add">
      <button class="btn p" data-a="add">+ Add activity</button>
    </div>
  </div>`;
  $("#defView").innerHTML = h;
}

function updateThemeUI() {
  const current = document.documentElement.dataset.theme;
  const isDark = current === "dark";
  const btn = $("#themeBtn");
  if (btn) btn.innerHTML = isDark ? "☀️ Light mode" : "🌙 Dark mode";
}

function applyTheme(theme) {
  if (theme === "dark" || theme === "light") {
    document.documentElement.dataset.theme = theme;
  } else {
    document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  updateThemeUI();
}

function autoExpandNote(el) {
  if (!el) el = $("#dnote");
  if (!el) return;
  el.style.height = "auto";
  const newH = Math.max(110, el.scrollHeight + 2);
  el.style.height = newH + "px";
}

function autoExpandComment(el) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = Math.max(36, el.scrollHeight) + "px";
}

function renderAll() {
  $("#dayView").classList.toggle("hide", tab !== "day");
  $("#defView").classList.toggle("hide", tab !== "def");
  $("#tabDay").classList.toggle("on", tab === "day");
  $("#tabDef").classList.toggle("on", tab === "def");

  renderGoal();

  if (tab === "def") {
    renderDef();
  } else {
    renderLiveBanner();
    renderWeek();
    renderStats();
    renderTable();
    renderCal();
    renderWeeklyBreakdown();
    const dnote = $("#dnote");
    if (dnote) {
      dnote.value = S.notes[sel] || "";
      autoExpandNote(dnote);
    }
  }
  applyTheme(S.theme);
}

function log(id) {
  const l = S.logs[sel] = S.logs[sel] || {};
  return l[id] = l[id] || {};
}

function armAction(action) {
  if (armedTimer) clearTimeout(armedTimer);
  armed = action;
  renderTable();
  armedTimer = setTimeout(() => {
    armed = null;
    renderTable();
  }, 4000);
}

// Global Click Delegation
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]");
  if (!b) {
    if (armed) {
      armed = null;
      if (armedTimer) clearTimeout(armedTimer);
      renderTable();
    }
    return;
  }

  const a = b.dataset.a, id = b.dataset.id;
  const rows = ["add", "del", "up", "dn"].includes(a) ? mutRows() : null;

  if (a !== "reset" && a !== "usedef" && armed) {
    armed = null;
    if (armedTimer) clearTimeout(armedTimer);
  }

  if (a === "day") {
    sel = b.dataset.k;
    const d = pd(sel);
    wkStart = startOf(d);
    mon = new Date(d.getFullYear(), d.getMonth(), 1);
  } else if (a === "wk") {
    const dir = parseInt(b.dataset.d, 10) || 1;
    wkStart.setDate(wkStart.getDate() + 7 * dir);
    sel = ymd(wkStart);
    const d = pd(sel);
    mon = new Date(d.getFullYear(), d.getMonth(), 1);
  } else if (a === "mo") {
    const dir = parseInt(b.dataset.d, 10) || 1;
    mon = new Date(mon.getFullYear(), mon.getMonth() + dir, 1);
  } else if (a === "today") {
    sel = getToday();
    wkStart = startOf(new Date());
    mon = new Date(pd(sel).getFullYear(), pd(sel).getMonth(), 1);
  } else if (a === "theme") {
    const isDark = document.documentElement.dataset.theme === "dark";
    S.theme = isDark ? "light" : "dark";
    applyTheme(S.theme);
    save();
    return;
  } else if (a === "edit") {
    edit = !edit;
    armed = null;
  } else if (a === "reset") {
    if (armed !== "reset") {
      armAction("reset");
      return;
    }
    delete S.days[sel];
    armed = null;
  } else if (a === "usedef") {
    if (armed !== "use") {
      armAction("use");
      return;
    }
    freezePast();
    const rid = routineIdForDate(sel);
    if (S.tpl.routines[rid]) {
      S.tpl.routines[rid].rows = clone(S.days[sel]);
    }
    delete S.days[sel];
    armed = null;
  } else if (a === "tab") {
    tab = b.dataset.t;
    edit = false;
  } else if (a === "defDay") {
    defDay = b.dataset.day;
    defRoutineId = S.tpl.map[defDay] || Object.keys(S.tpl.routines)[0];
  } else if (a === "newroutine") {
    const count = Object.keys(S.tpl.routines).length + 1;
    const newId = "r_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5);
    const baseRows = (S.tpl.routines[defRoutineId] && S.tpl.routines[defRoutineId].rows) ? clone(S.tpl.routines[defRoutineId].rows) : DEF().wk;
    S.tpl.routines[newId] = { id: newId, name: "Routine " + String.fromCharCode(64 + Math.min(26, count)), rows: baseRows };
    S.tpl.map[defDay] = newId;
    defRoutineId = newId;
  } else if (a === "delroutine") {
    const keys = Object.keys(S.tpl.routines);
    if (keys.length > 1) {
      const fallback = keys.find(k => k !== defRoutineId);
      WEEKDAYS.forEach(w => {
        if (S.tpl.map[w.i] === defRoutineId) S.tpl.map[w.i] = fallback;
      });
      delete S.tpl.routines[defRoutineId];
      defRoutineId = S.tpl.map[defDay] || fallback;
    }
  } else if (a === "toggleday") {
    const dayKey = b.dataset.day;
    const currentMapped = S.tpl.map[dayKey];
    if (currentMapped === defRoutineId) {
      const assignedCount = WEEKDAYS.filter(w => S.tpl.map[w.i] === defRoutineId).length;
      if (assignedCount > 1) {
        const otherRid = Object.keys(S.tpl.routines).find(k => k !== defRoutineId);
        if (otherRid) {
          S.tpl.map[dayKey] = otherRid;
        } else {
          const splitId = "r_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5);
          S.tpl.routines[splitId] = {
            id: splitId,
            name: (WEEKDAYS.find(w => w.i === dayKey)?.short || "Day") + " Routine",
            rows: clone(S.tpl.routines[defRoutineId].rows)
          };
          S.tpl.map[dayKey] = splitId;
        }
        if (dayKey === defDay) defRoutineId = S.tpl.map[defDay];
      }
    } else {
      S.tpl.map[dayKey] = defRoutineId;
    }
  } else if (a === "splitday") {
    const splitId = "r_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5);
    const dayMeta = WEEKDAYS.find(w => w.i === defDay);
    const baseRows = S.tpl.routines[defRoutineId] ? clone(S.tpl.routines[defRoutineId].rows) : DEF().wk;
    S.tpl.routines[splitId] = {
      id: splitId,
      name: (dayMeta ? dayMeta.name : "Custom") + " Routine",
      rows: baseRows
    };
    S.tpl.map[defDay] = splitId;
    defRoutineId = splitId;
  } else if (a === "goal-open" || a === "goal-new" || a === "goal-edit") {
    openGoalModal();
    return;
  } else if (a === "goal-cancel") {
    closeGoalModal();
    return;
  } else if (a === "goal-save") {
    const titleEl = $("#goalTitleInput");
    const dateEl = $("#goalDateInput");
    const title = (titleEl ? titleEl.value : "").trim() || "Personal Goal";
    const targetDate = (dateEl && dateEl.value) ? dateEl.value : addDaysToYmd(getToday(), 30);
    S.goal = { title, targetDate };
    closeGoalModal();
  } else if (a === "goal-del") {
    S.goal = null;
    closeGoalModal();
  } else if (a === "add") {
    const uniqueId = "r_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    rows.push({ id: uniqueId, s: "09:00", e: "10:00", a: "New activity", c: "study" });
  } else if (a === "del") {
    const i = rows.findIndex(r => r.id === id);
    if (i !== -1) rows.splice(i, 1);
  } else if (a === "up" || a === "dn") {
    const i = rows.findIndex(r => r.id === id);
    if (i !== -1) {
      const j = a === "up" ? i - 1 : i + 1;
      if (j >= 0 && j < rows.length) {
        [rows[i], rows[j]] = [rows[j], rows[i]];
      }
    }
  } else if (a === "addcol") {
    const v = ($("#newCol") ? $("#newCol").value : "").trim();
    if (v) {
      S.cols.push({ id: "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6), n: v });
    }
  } else if (a === "delcol") {
    S.cols = S.cols.filter(c => c.id !== id);
  }

  save();
  renderAll();
});

// Change events for checkboxes, selects, and time inputs
document.addEventListener("change", ev => {
  const t = ev.target;
  if (!t) return;
  const ds = t.dataset || {};
  if (ds.chk) {
    log(ds.chk).d = t.checked;
    save();
    renderAll();
  } else if (t.id === "mSel" || t.id === "ySel") {
    mon = new Date(+$("#ySel").value, +$("#mSel").value, 1);
    renderCal();
  } else if (t.id === "defRoutineSel") {
    const chosenRid = t.value;
    if (S.tpl.routines[chosenRid]) {
      S.tpl.map[defDay] = chosenRid;
      defRoutineId = chosenRid;
      save();
      renderDef();
    }
  } else if (ds.f && ds.f !== "a") {
    if (!t.value) return;
    const r = mutRows().find(x => x.id === ds.id);
    if (!r) return;
    r[ds.f] = t.value;
    save();
    if (ds.f === "c") {
      renderAll();
      return;
    }
    const durEl = t.closest("tr") ? t.closest("tr").querySelector(".dur") : null;
    if (durEl) durEl.textContent = fd(dur(r));
    if (tab === "day") {
      renderStats();
      renderWeek();
    }
  }
});

let noteSaveTimer = null;
function showNoteSaved() {
  const badge = $("#saveBadge");
  if (!badge) return;
  badge.classList.add("show");
  if (noteSaveTimer) clearTimeout(noteSaveTimer);
  noteSaveTimer = setTimeout(() => badge.classList.remove("show"), 2000);
}

// Input events for real-time text updates
document.addEventListener("input", ev => {
  const t = ev.target;
  if (!t) return;
  const ds = t.dataset || {};
  if (ds.note) {
    log(ds.note).n = t.value;
    autoExpandComment(t);
    save();
  } else if (ds.cv) {
    const l = log(ds.cv);
    (l.x = l.x || {})[ds.col] = t.value;
    save();
  } else if (ds.f === "a") {
    const r = mutRows().find(x => x.id === ds.id);
    if (r) {
      r.a = t.value;
      save();
    }
  } else if (t.id === "defRoutineName") {
    if (S.tpl.routines[defRoutineId]) {
      S.tpl.routines[defRoutineId].name = t.value;
      save();
      const selOpt = document.querySelector(`#defRoutineSel option[value="${defRoutineId}"]`);
      if (selOpt) selOpt.textContent = `${t.value} (${S.tpl.routines[defRoutineId].rows.length})`;
      WEEKDAYS.forEach(w => {
        if (S.tpl.map[w.i] === defRoutineId) {
          const pillSmall = document.querySelector(`.weekday-pill[data-day="${w.i}"] small`);
          if (pillSmall) pillSmall.textContent = t.value;
        }
      });
    }
  } else if (t.id === "goalDateInput") {
    const daysEl = $("#goalDaysInput");
    if (daysEl && t.value) {
      daysEl.value = Math.max(0, diffDaysYmd(getToday(), t.value));
    }
  } else if (t.id === "goalDaysInput") {
    const dateEl = $("#goalDateInput");
    const num = Math.max(0, parseInt(t.value, 10) || 0);
    if (dateEl) {
      dateEl.value = addDaysToYmd(getToday(), num);
    }
  } else if (t.id === "dnote") {
    S.notes[sel] = t.value;
    autoExpandNote(t);
    save();
    showNoteSaved();
  }
});

// Update live activity indicators in real time without clobbering inputs
function updateLiveStatus() {
  const curToday = getToday();
  if (curToday !== lastKnownToday) {
    lastKnownToday = curToday;
    renderAll();
    return;
  }

  if (tab === "day") {
    renderLiveBanner();
  }

  if (tab !== "day" || sel !== curToday) {
    document.querySelectorAll("#tbl tr.now").forEach(tr => tr.classList.remove("now"));
    document.querySelectorAll("#tbl .live-pill").forEach(p => p.remove());
    return;
  }

  const nowD = new Date();
  const nm = nowD.getHours() * 60 + nowD.getMinutes();
  const rows = rowsFor(sel);

  document.querySelectorAll("#tbl tr[data-rid]").forEach(tr => {
    const id = tr.dataset.rid;
    const r = rows.find(x => x.id === id);
    if (!r) return;
    const isNow = checkIsNow(r.s, r.e, nm);
    tr.classList.toggle("now", isNow);

    const tmCell = tr.querySelector("td.tm");
    if (tmCell) {
      const existingPill = tmCell.querySelector(".live-pill");
      if (isNow && !existingPill) {
        const pill = document.createElement("span");
        pill.className = "live-pill";
        pill.innerHTML = '<span class="live-dot"></span>NOW';
        tmCell.appendChild(pill);
      } else if (!isNow && existingPill) {
        existingPill.remove();
      }
    }
  });
}

setInterval(updateLiveStatus, 1000);

window.addEventListener("resize", () => {
  autoExpandNote();
  document.querySelectorAll("#tbl textarea[data-note]").forEach(autoExpandComment);
});

// ==========================================
// NAVIGATION HELPERS (Used by UI & Shortcuts)
// ==========================================
function jumpToToday() {
  sel = getToday();
  const d = pd(sel);
  wkStart = startOf(d);
  mon = new Date(d.getFullYear(), d.getMonth(), 1);
  renderAll();
}

function stepDay(dir) {
  const d = pd(sel);
  d.setDate(d.getDate() + dir);
  sel = ymd(d);
  wkStart = startOf(d);
  mon = new Date(d.getFullYear(), d.getMonth(), 1);
  renderAll();
}

// ==========================================
// FEATURE 2 + CHANGE 4: Floating Focus Timer with Custom Duration
// ==========================================
let timerConfiguredSeconds = 25 * 60;
let timerRemainingSeconds = 25 * 60;
let timerRunning = false;
let timerInterval = null;
let timerTargetTimestamp = null;

function formatTimer(sec) {
  const total = Math.max(0, Math.floor(sec));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function updateTimerUI() {
  const disp = $("#timerDisplay");
  const miniDisp = $("#timerMiniTime");
  const str = formatTimer(timerRemainingSeconds);
  if (disp) disp.textContent = str;
  if (miniDisp) miniDisp.textContent = str;

  if (timerRunning) {
    document.title = `(${str}) AI/ML Routine Tracker`;
  } else if ($("#timerBadge") && $("#timerBadge").textContent === "Paused") {
    document.title = `(Paused ${str}) AI/ML Routine Tracker`;
  } else {
    document.title = "AI/ML Routine Tracker";
  }
}

function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 clean triad chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.12;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  } catch (e) {
    console.warn("Chime playback error:", e);
  }
}

function startTimer() {
  if (timerRunning) return;
  if (timerRemainingSeconds <= 0) {
    timerRemainingSeconds = timerConfiguredSeconds;
  }
  timerRunning = true;
  timerTargetTimestamp = Date.now() + timerRemainingSeconds * 1000;

  const card = $("#focusTimerCard");
  if (card) card.classList.remove("is-paused");

  const toggleBtn = $("#timerToggleBtn");
  const badge = $("#timerBadge");
  const alertEl = $("#timerAlert");
  if (alertEl) alertEl.classList.add("hide");

  if (toggleBtn) {
    toggleBtn.textContent = "Pause";
    toggleBtn.classList.add("running");
  }
  if (badge) {
    badge.textContent = "Focusing";
    badge.className = "timer-badge active";
  }

  updateTimerUI();

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const diff = Math.max(0, Math.round((timerTargetTimestamp - Date.now()) / 1000));
    timerRemainingSeconds = diff;
    updateTimerUI();

    if (diff <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;

      playTimerChime();
      if (card) card.classList.remove("is-paused");
      if (toggleBtn) {
        toggleBtn.textContent = "Start";
        toggleBtn.classList.remove("running");
      }
      if (badge) {
        badge.textContent = "Done";
        badge.className = "timer-badge active";
      }
      if (alertEl) {
        alertEl.classList.remove("hide");
        setTimeout(() => alertEl.classList.add("hide"), 6000);
      }
      document.title = "(Done) AI/ML Routine Tracker";
    }
  }, 250);
}

function pauseTimer() {
  if (!timerRunning) return;
  timerRunning = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  const card = $("#focusTimerCard");
  if (card) card.classList.add("is-paused");

  const toggleBtn = $("#timerToggleBtn");
  const badge = $("#timerBadge");
  if (toggleBtn) {
    toggleBtn.textContent = "Resume";
    toggleBtn.classList.remove("running");
  }
  if (badge) {
    badge.textContent = "Paused";
    badge.className = "timer-badge paused";
  }
  updateTimerUI();
}

function toggleTimer() {
  if (timerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function resetTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
  timerRemainingSeconds = timerConfiguredSeconds;

  const card = $("#focusTimerCard");
  if (card) card.classList.remove("is-paused");

  const toggleBtn = $("#timerToggleBtn");
  const badge = $("#timerBadge");
  const alertEl = $("#timerAlert");

  if (toggleBtn) {
    toggleBtn.textContent = "Start";
    toggleBtn.classList.remove("running");
  }
  if (badge) {
    badge.textContent = "Ready";
    badge.className = "timer-badge";
  }
  if (alertEl) alertEl.classList.add("hide");

  updateTimerUI();
}

function setTimerPreset(mins) {
  timerConfiguredSeconds = mins * 60;
  const panel = $("#timerCustomPanel");
  if (panel) panel.classList.add("hide");
  document.querySelectorAll("#timerPresets .timer-chip").forEach(btn => {
    btn.classList.toggle("on", parseInt(btn.dataset.mins, 10) === mins);
  });
  resetTimer();
}

function startCustomTimer() {
  const hEl = $("#customHrs");
  const mEl = $("#customMins");
  const sEl = $("#customSecs");
  const errEl = $("#timerCustomErr");

  const rawH = hEl ? Number(hEl.value) : 0;
  const rawM = mEl ? Number(mEl.value) : 0;
  const rawS = sEl ? Number(sEl.value) : 0;

  if (!Number.isFinite(rawH) || !Number.isFinite(rawM) || !Number.isFinite(rawS) || rawH < 0 || rawM < 0 || rawS < 0) {
    if (errEl) {
      errEl.textContent = "Duration values cannot be negative.";
      errEl.classList.remove("hide");
    }
    return;
  }

  if (rawH > 99 || rawM > 59 || rawS > 59) {
    if (errEl) {
      errEl.textContent = "Enter valid hours (0-99) and min/sec (0-59).";
      errEl.classList.remove("hide");
    }
    return;
  }

  const totalSec = Math.floor(rawH) * 3600 + Math.floor(rawM) * 60 + Math.floor(rawS);
  if (totalSec <= 0) {
    if (errEl) {
      errEl.textContent = "Enter a duration greater than 0 seconds.";
      errEl.classList.remove("hide");
    }
    return;
  }

  if (errEl) errEl.classList.add("hide");

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
  timerConfiguredSeconds = totalSec;
  timerRemainingSeconds = totalSec;

  const panel = $("#timerCustomPanel");
  if (panel) panel.classList.add("hide");
  startTimer();
}

function setupTimer() {
  const toggleBtn = $("#timerToggleBtn");
  const resetBtn = $("#timerResetBtn");
  const customStartBtn = $("#timerCustomStartBtn");
  const expandBtn = $("#timerExpandBtn");
  const popover = $("#timerPopover");
  const card = $("#focusTimerCard");

  if (toggleBtn) toggleBtn.addEventListener("click", toggleTimer);
  if (resetBtn) resetBtn.addEventListener("click", resetTimer);
  if (customStartBtn) {
    customStartBtn.addEventListener("click", () => {
      startCustomTimer();
      if (timerRunning && popover) popover.classList.add("hide");
    });
  }

  if (expandBtn && popover) {
    expandBtn.addEventListener("click", ev => {
      ev.stopPropagation();
      popover.classList.toggle("hide");
    });
    document.addEventListener("click", ev => {
      if (card && !card.contains(ev.target)) {
        popover.classList.add("hide");
      }
    });
  }

  const presets = $("#timerPresets");
  if (presets) {
    presets.addEventListener("click", ev => {
      const btn = ev.target.closest(".timer-chip");
      if (!btn) return;
      if (btn.dataset.custom === "true") {
        const panel = $("#timerCustomPanel");
        const errEl = $("#timerCustomErr");
        if (errEl) errEl.classList.add("hide");
        document.querySelectorAll("#timerPresets .timer-chip").forEach(c => {
          c.classList.toggle("on", c === btn);
        });
        if (panel) panel.classList.toggle("hide");
        return;
      }
      const mins = parseInt(btn.dataset.mins, 10);
      if (mins) {
        setTimerPreset(mins);
        if (popover) popover.classList.add("hide");
      }
    });
  }

  // Goal modal triggers
  const goalBtn = $("#goalOpenBtn");
  const goalInfo = $("#topGoalInfo");
  const goalClose = $("#goalModalCloseBtn");
  const goalModal = $("#goalModal");
  if (goalBtn) goalBtn.addEventListener("click", openGoalModal);
  if (goalInfo) goalInfo.addEventListener("click", openGoalModal);
  if (goalClose) goalClose.addEventListener("click", closeGoalModal);
  if (goalModal) {
    goalModal.addEventListener("click", ev => {
      if (ev.target === goalModal) closeGoalModal();
    });
  }
}

// ==========================================
// FEATURE 3: Weekly Study Hours & Category Breakdown
// ==========================================
function renderWeeklyBreakdown() {
  const card = $("#weeklyBreakdownCard");
  if (!card) return;

  const studyCatKeys = new Set(["study", "practice", "dsa"]);
  let totalStudyCompletedMins = 0;
  let totalStudyScheduledMins = 0;
  const catCompletedMins = {};

  for (let i = 0; i < 7; i++) {
    const d = new Date(wkStart);
    d.setDate(d.getDate() + i);
    const k = ymd(d);
    const rows = rowsFor(k);
    const lg = S.logs[k] || {};

    rows.forEach(r => {
      const m = dur(r);
      const isDone = Boolean(lg[r.id] && lg[r.id].d);
      if (studyCatKeys.has(r.c)) {
        totalStudyScheduledMins += m;
        if (isDone) {
          totalStudyCompletedMins += m;
        }
      }
      if (isDone) {
        catCompletedMins[r.c] = (catCompletedMins[r.c] || 0) + m;
      }
    });
  }

  // Target hours: scheduled study minutes or 35 hours
  const targetMins = Math.max(totalStudyScheduledMins, 35 * 60);
  const compPct = targetMins > 0 ? Math.min(100, Math.round((totalStudyCompletedMins / targetMins) * 100)) : 0;

  const hoursValEl = $("#wbHoursVal");
  const progBarEl = $("#wbProgressBar");
  if (hoursValEl) hoursValEl.textContent = `${fd(totalStudyCompletedMins)} / ${fd(targetMins)}`;
  if (progBarEl) progBarEl.style.width = compPct + "%";

  const listEl = $("#wbCatsList");
  if (!listEl) return;

  const catsEntries = Object.keys(CATS).map(cKey => ({
    key: cKey,
    label: CATS[cKey][0],
    color: CATS[cKey][1],
    mins: catCompletedMins[cKey] || 0
  })).filter(c => c.mins > 0 || studyCatKeys.has(c.key))
    .sort((a, b) => b.mins - a.mins);

  const maxCatMins = Math.max(1, ...catsEntries.map(c => c.mins));

  let html = "";
  catsEntries.slice(0, 6).forEach(c => {
    const pct = Math.round((c.mins / maxCatMins) * 100);
    html += `
      <div class="wb-cat-row">
        <div class="wb-cat-info">
          <div class="wb-cat-label">
            <span class="wb-cat-dot" style="background:${c.color};"></span>
            <span>${c.label}</span>
          </div>
          <span class="wb-cat-dur">${fd(c.mins)}</span>
        </div>
        <div class="wb-cat-bar-bg">
          <div class="wb-cat-bar-fill" style="width:${pct}%; background:${c.color};"></div>
        </div>
      </div>
    `;
  });

  listEl.innerHTML = html;
}

// ==========================================
// FEATURE 4: Keyboard Shortcuts & Modal Dialog
// ==========================================
function openShortcutsModal() {
  const modal = $("#shortcutsModal");
  if (modal) modal.classList.remove("hide");
}

function closeShortcutsModal() {
  const modal = $("#shortcutsModal");
  if (modal) modal.classList.add("hide");
}

function setupShortcuts() {
  const btn = $("#shortcutsBtn");
  const closeBtn = $("#shortcutsCloseBtn");
  const modal = $("#shortcutsModal");

  if (btn) btn.addEventListener("click", openShortcutsModal);
  if (closeBtn) closeBtn.addEventListener("click", closeShortcutsModal);
  if (modal) {
    modal.addEventListener("click", ev => {
      if (ev.target === modal) closeShortcutsModal();
    });
  }

  window.addEventListener("keydown", ev => {
    const targetTag = ev.target ? ev.target.tagName : "";
    const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(targetTag) || (ev.target && ev.target.isContentEditable);

    // Escape closes modals/popovers or blurs active input
    if (ev.key === "Escape") {
      const gModal = $("#goalModal");
      const tPop = $("#timerPopover");
      if (gModal && !gModal.classList.contains("hide")) {
        closeGoalModal();
        return;
      }
      if (tPop && !tPop.classList.contains("hide")) {
        tPop.classList.add("hide");
        return;
      }
      if (modal && !modal.classList.contains("hide")) {
        closeShortcutsModal();
        return;
      }
      if (isTyping && ev.target.blur) {
        ev.target.blur();
      }
      return;
    }

    // Ctrl+Enter or Cmd+Enter to save daily notes
    if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
      const dnote = $("#dnote");
      if (document.activeElement === dnote && dnote) {
        ev.preventDefault();
        S.notes[sel] = dnote.value;
        save();
        showNoteSaved();
        dnote.blur();
        return;
      }
    }

    // Alt+P: Toggle timer
    if (ev.altKey && (ev.key === "p" || ev.key === "P")) {
      ev.preventDefault();
      toggleTimer();
      return;
    }

    // Alt+T: Toggle theme
    if (ev.altKey && (ev.key === "t" || ev.key === "T")) {
      ev.preventDefault();
      const isDark = document.documentElement.dataset.theme === "dark";
      S.theme = isDark ? "light" : "dark";
      applyTheme(S.theme);
      save();
      return;
    }

    // The remaining single-key shortcuts are ONLY active when NOT typing
    if (isTyping) return;

    if (ev.key === "[") {
      ev.preventDefault();
      stepDay(-1);
    } else if (ev.key === "]") {
      ev.preventDefault();
      stepDay(1);
    } else if (ev.key === "t" || ev.key === "T") {
      ev.preventDefault();
      jumpToToday();
    } else if (ev.key === "?") {
      ev.preventDefault();
      if (modal) {
        modal.classList.toggle("hide");
      }
    }
  });
}

// Initialize
setupTimer();
setupShortcuts();
renderAll();
