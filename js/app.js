// ==========================================
// Your Goal Tracker - Core Application JS
// Universal Varsity Student Routine & Goal Tracker
// ==========================================

// Category color and label mapping
const CATS = {
  study: ["Study", "#3b82f6"],
  cls: ["Classes", "#ef4444"],
  practice: ["Practice", "#14b8a6"],
  assignment: ["Assignment", "#8b5cf6"],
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

// Default routines for university / varsity students
const DEF = () => ({
  wk: mk("wk", [
    ["07:30", "08:00", "Wake up, water, light stretch", "care"],
    ["08:00", "08:30", "Shower & freshen up", "care"],
    ["08:30", "09:00", "Breakfast & get ready", "meal"],
    ["09:00", "09:30", "Commute / prepare for class", "extra"],
    ["09:30", "13:00", "Morning university lectures / classes", "cls"],
    ["13:00", "14:00", "Lunch & midday break", "meal"],
    ["14:00", "16:00", "Afternoon classes / lab session", "cls"],
    ["16:00", "16:30", "Short rest / snack", "rest"],
    ["16:30", "18:00", "Self-study: review today's lecture notes", "study"],
    ["18:00", "19:30", "Assignments, problem sets & lab prep", "assignment"],
    ["19:30", "21:00", "Clubs, exercise, or friends", "friends"],
    ["21:00", "21:40", "Dinner", "meal"],
    ["21:40", "23:00", "Exam prep & skill building", "practice"],
    ["23:00", "23:30", "Plan tomorrow & phone time", "phone"],
    ["23:30", "07:30", "Sleep", "sleep"]
  ]),
  sat: mk("sat", [
    ["08:30", "09:00", "Wake up & light stretch", "care"],
    ["09:00", "09:30", "Shower & breakfast", "care"],
    ["09:30", "12:00", "Weekly revision & catch-up study", "study"],
    ["12:00", "13:30", "Course projects, coding, or research", "practice"],
    ["13:30", "14:30", "Lunch & rest", "meal"],
    ["14:30", "17:00", "Assignments & extra skill learning", "assignment"],
    ["17:00", "20:30", "Friends, family, or outdoor time", "friends"],
    ["20:30", "21:30", "Dinner", "meal"],
    ["21:30", "23:00", "Light review & organize week ahead", "study"],
    ["23:00", "23:30", "Wind down / phone time", "phone"],
    ["23:30", "07:30", "Sleep", "sleep"]
  ]),
  fri: mk("fri", [
    ["07:30", "08:30", "Wake up, shower & relaxed breakfast", "care"],
    ["08:30", "12:30", "Personal time, rest & hobbies", "rest"],
    ["12:30", "14:30", "Prayer / lunch & afternoon break", "meal"],
    ["14:30", "16:30", "Nap / recharge", "rest"],
    ["16:30", "20:30", "Family, friends & social time", "friends"],
    ["20:30", "21:30", "Dinner", "meal"],
    ["21:30", "23:00", "Light reading or optional project", "practice"],
    ["23:00", "23:30", "Phone time & relax", "phone"],
    ["23:30", "08:30", "Sleep", "sleep"]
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
      r_wk: { id: "r_wk", name: "Class Days (Sun–Thu)", rows: d.wk },
      r_sat: { id: "r_sat", name: "Weekend / Project (Sat)", rows: d.sat },
      r_fri: { id: "r_fri", name: "Off Day (Fri)", rows: d.fri }
    },
    map: {
      "6": "r_sat",
      "0": "r_wk",
      "1": "r_wk",
      "2": "r_wk",
      "3": "r_wk",
      "4": "r_wk",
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

  const defNotif = {
    enabled: true,
    morning: { enabled: true, time: "08:00" },
    study: { enabled: true, time: "14:00" },
    progress: { enabled: true, time: "21:30" },
    timer: true,
    achievements: true,
    sound: true,
    vibrate: true,
    createdAt: Date.now()
  };
  if (!data.notif || typeof data.notif !== "object") {
    data.notif = defNotif;
  } else {
    data.notif.enabled = data.notif.enabled !== false;
    ["morning", "study", "progress"].forEach(k => {
      if (!data.notif[k] || typeof data.notif[k] !== "object") {
        data.notif[k] = defNotif[k];
      } else {
        data.notif[k].enabled = data.notif[k].enabled !== false;
        if (typeof data.notif[k].time !== "string" || !data.notif[k].time.includes(":")) {
          data.notif[k].time = defNotif[k].time;
        }
      }
    });
    data.notif.timer = data.notif.timer !== false;
    data.notif.achievements = data.notif.achievements !== false;
    data.notif.sound = data.notif.sound !== false;
    data.notif.vibrate = data.notif.vibrate !== false;
    if (typeof data.notif.createdAt !== "number") data.notif.createdAt = Date.now();
  }

  if (!data.notifLog || typeof data.notifLog !== "object") {
    data.notifLog = { sent: {}, tzOffset: new Date().getTimezoneOffset() };
  }
  if (!data.notifLog.sent || typeof data.notifLog.sent !== "object") {
    data.notifLog.sent = {};
  }

  const defWidget = { preset: "navy", color: "#0F172A", opacity: 95 };
  if (!data.widgetStyle || typeof data.widgetStyle !== "object") {
    data.widgetStyle = defWidget;
  } else {
    if (typeof data.widgetStyle.preset !== "string") data.widgetStyle.preset = "navy";
    if (typeof data.widgetStyle.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(data.widgetStyle.color)) {
      data.widgetStyle.color = "#0F172A";
    }
    const op = Number(data.widgetStyle.opacity);
    data.widgetStyle.opacity = Number.isFinite(op) ? Math.max(0, Math.min(100, Math.round(op))) : 95;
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

if ((S.v || 0) < 5) {
  freezePast();
  S.tpl = createDefaultTpl();
  S.v = 5;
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
      <div class="l">Classes</div>
      <div class="v">${h("cls")}</div>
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
        <input type="text" id="goalTitleInput" placeholder="e.g. Ace Semester Finals / Complete Project" value="${esc(initTitle)}" maxlength="120">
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
  const metaTheme = $("#themeColorMeta") || document.querySelector('meta[name="theme-color"]');
  if (metaTheme && metaTheme.setAttribute) {
    metaTheme.setAttribute("content", isDark ? "#070d14" : "#d8e4c8");
  }
}

function applyTheme(theme) {
  if (theme === "dark" || theme === "light") {
    document.documentElement.dataset.theme = theme;
  } else {
    document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  updateThemeUI();
  syncNativeWidget();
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
    if (t.checked) {
      checkAchievements();
    }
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
    document.title = `(${str}) Your Goal Tracker`;
  } else if ($("#timerBadge") && $("#timerBadge").textContent === "Paused") {
    document.title = `(Paused ${str}) Your Goal Tracker`;
  } else {
    document.title = "Your Goal Tracker";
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
  scheduleSwTimerNotification(timerTargetTimestamp);

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const diff = Math.max(0, Math.round((timerTargetTimestamp - Date.now()) / 1000));
    timerRemainingSeconds = diff;
    updateTimerUI();

    if (diff <= 0) {
      finishTimerSession();
    }
  }, 250);
}

function finishTimerSession() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;

  const card = $("#focusTimerCard");
  const toggleBtn = $("#timerToggleBtn");
  const badge = $("#timerBadge");
  const alertEl = $("#timerAlert");

  if (S.notif && S.notif.sound) playTimerChime();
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
  document.title = "(Done) Your Goal Tracker";

  if (S.notif && S.notif.enabled && S.notif.timer && timerTargetTimestamp) {
    const msg = buildDynamicSummary("timer");
    dispatchNotification({
      title: "Focus Timer Complete!",
      body: msg,
      tag: "timer-" + timerTargetTimestamp,
      sound: S.notif.sound,
      vibrate: S.notif.vibrate
    });
  }
}

function pauseTimer() {
  if (!timerRunning) return;
  timerRunning = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  cancelSwTimerNotification();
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
  cancelSwTimerNotification();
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

  const studyCatKeys = new Set(["study", "practice", "assignment", "cls"]);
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
      const wModal = $("#widgetModal");
      const nModal = $("#notifModal");
      const gModal = $("#goalModal");
      const tPop = $("#timerPopover");
      if (wModal && !wModal.classList.contains("hide")) {
        closeWidgetModal();
        return;
      }
      if (nModal && !nModal.classList.contains("hide")) {
        closeNotifModal();
        return;
      }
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

// ==========================================
// NOTIFICATION SYSTEM: Reminders, Timer, Achievements & 56+ Quotes
// ==========================================
const MOTIVATION_QUOTES = [
  "Every hour of focused learning brings you closer!",
  "Small daily steps build extraordinary results over time.",
  "Discipline is choosing what you want most over what you want now.",
  "One completed task today beats ten planned for tomorrow.",
  "Consistency turns difficult subjects into second nature.",
  "Stay patient, trust your routine, and keep showing up.",
  "Deep focus for just 25 minutes can change the direction of your day.",
  "Your future self will thank you for the effort you put in right now.",
  "Progress is progress, no matter how small the percentage.",
  "Show up even on low-energy days; momentum loves persistence.",
  "You do not have to finish everything at once—just start the next block.",
  "Mastery is built in quiet, focused study sessions.",
  "Protect your study blocks like important appointments.",
  "Turn goals into daily habits, and results will follow naturally.",
  "Focus on the process today; the milestone will take care of itself.",
  "Clarity comes from action, not overthinking.",
  "Great careers are built one lecture, one problem, and one day at a time.",
  "Keep your eyes on the target and your hands on the work.",
  "A calm mind and a clear schedule are an unstoppable combination.",
  "Hard topics feel easy once you spend honest time with them.",
  "Even 1% better today compounds into massive growth this semester.",
  "Finish what you started this session—you are closer than you think.",
  "Strong routines remove guesswork and save your willpower.",
  "Learning something new today puts you ahead of yesterday.",
  "Do not break the chain—keep your streak alive today!",
  "Rest when scheduled, focus when scheduled, and guilt disappears.",
  "Your potential grows every time you push through a tough problem.",
  "Believe in your preparation and let your daily work speak.",
  "One solid hour of practice is worth five hours of passive scrolling.",
  "Keep building—every note and exercise adds another brick.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Take a deep breath, open your notes, and win this hour.",
  "You are capable of mastering complex skills—stay steady.",
  "Champions are made in ordinary afternoons when nobody is watching.",
  "Make today count toward the goal you set for yourself.",
  "Knowledge compounds silently; keep investing in yourself.",
  "Stay curious, ask questions, and practice until it clicks.",
  "You have survived 100% of your toughest study days so far.",
  "Let your daily routine carry you smoothly toward your target.",
  "Start now—momentum builds the moment you begin.",
  "Be proud of every checkmark you earn today.",
  "Quality focus beats long, distracted hours every single time.",
  "Your dedication today is writing your success story.",
  "Keep going—your breakthrough is often right after the hardest part.",
  // Cute Panda-themed encouragement
  "Even a sleepy bamboo panda takes one steady step at a time—you've got this!",
  "Your study panda is cheering you on from the bamboo forest!",
  "Stay as calm and focused as a panda enjoying fresh bamboo today.",
  "Little panda reminder: steady paws finish big goals!",
  "Take a bamboo breath, smile, and conquer your next task!",
  "Your panda buddy believes in your streak—keep the chain glowing!",
  "Panda wisdom: work with calm focus, then enjoy your well-earned rest.",
  "The forest panda says: one focused session now makes tonight peaceful!",
  "Keep munching through your to-do list like a happy panda with bamboo!",
  "Your panda friend is proud of every single task you check off today.",
  "Quiet like a bamboo grove, sharp like a focused mind—panda power!",
  "Remember: even pandas rest on schedule so they can shine tomorrow!"
];

let lastQuoteIdx = -1;
function pickMotivationQuote() {
  let idx = Math.floor(Math.random() * MOTIVATION_QUOTES.length);
  if (idx === lastQuoteIdx) idx = (idx + 1) % MOTIVATION_QUOTES.length;
  lastQuoteIdx = idx;
  return MOTIVATION_QUOTES[idx];
}

function buildDynamicSummary(kind) {
  const curToday = getToday();
  const s = stats(curToday);
  const pending = Math.max(0, s.total - s.done);
  const st = streaks();
  const quote = pickMotivationQuote();

  let goalPart = "";
  if (S.goal && S.goal.title) {
    const remDays = diffDaysYmd(curToday, S.goal.targetDate);
    if (remDays > 0) {
      goalPart = `Your goal is ${S.goal.title}. ${remDays} day${remDays === 1 ? "" : "s"} left! `;
    } else if (remDays === 0) {
      goalPart = `Today is your target day for ${S.goal.title}! `;
    } else {
      goalPart = `Your goal is ${S.goal.title}. `;
    }
  }

  if (kind === "morning") {
    return `${goalPart}You have ${s.total} tasks planned today. ${quote}`;
  }
  if (kind === "study") {
    return `${goalPart}${pending} task${pending === 1 ? "" : "s"} pending (${s.pct}% done). ${quote}`;
  }
  if (kind === "progress") {
    return `${goalPart}Today's progress: ${s.pct}% (${s.done}/${s.total} tasks, ${pending} pending). ${quote}`;
  }
  if (kind === "allDone") {
    return `${goalPart}100% complete (${s.done}/${s.total} tasks)! Streak: ${st.cur} day${st.cur === 1 ? "" : "s"}. ${quote}`;
  }
  if (kind === "streak") {
    return `${goalPart}${st.cur}-day productive streak achieved! ${quote}`;
  }
  if (kind === "timer") {
    return `${goalPart}Session finished! (${s.pct}% daily progress). ${quote}`;
  }
  return `${goalPart}${s.pct}% done today (${pending} pending). ${quote}`;
}

let toastTimer = null;
function showInAppToast(text) {
  let toast = $("#notifToast");
  if (!toast && document.body && document.createElement) {
    toast = document.createElement("div");
    toast.id = "notifToast";
    toast.className = "notif-toast";
    document.body.appendChild(toast);
  }
  if (!toast) return;
  toast.textContent = text;
  toast.classList.remove("hide");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (toast) toast.classList.add("hide");
  }, 4500);
}

function postToServiceWorker(msg) {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage(msg);
  } else if (navigator.serviceWorker.ready) {
    navigator.serviceWorker.ready.then(reg => {
      if (reg && reg.active) reg.active.postMessage(msg);
    }).catch(() => {});
  }
}

function syncNativeDailyReminders() {
  const bridge = getWidgetBridge();
  if (!bridge || typeof bridge.scheduleDailyReminders !== "function") return;
  try {
    bridge.scheduleDailyReminders({ config: JSON.stringify(S.notif) }).catch(() => {});
  } catch (e) {}
}

function scheduleSwTimerNotification(targetTimestamp) {
  if (!S.notif || !S.notif.enabled || !S.notif.timer) return;
  const title = "Focus Timer Complete!";
  const body = buildDynamicSummary("timer");
  const bridge = getWidgetBridge();
  if (bridge && typeof bridge.scheduleNativeTimerNotification === "function") {
    bridge.scheduleNativeTimerNotification({
      targetTimestamp,
      title,
      body,
      sound: S.notif.sound,
      vibrate: S.notif.vibrate
    }).catch(() => {});
    return;
  }
  postToServiceWorker({
    type: "SCHEDULE_TIMER_NOTIFICATION",
    targetTimestamp,
    title,
    body,
    sound: S.notif.sound,
    vibrate: S.notif.vibrate
  });
}

function cancelSwTimerNotification() {
  const bridge = getWidgetBridge();
  if (bridge && typeof bridge.cancelNativeTimerNotification === "function") {
    bridge.cancelNativeTimerNotification().catch(() => {});
  }
  postToServiceWorker({ type: "CANCEL_TIMER_NOTIFICATION" });
}

function pruneOldNotifLogs() {
  if (!S.notifLog || !S.notifLog.sent) return;
  const cutoff = addDaysToYmd(getToday(), -30);
  Object.keys(S.notifLog.sent).forEach(k => {
    const m = k.match(/(\d{4}-\d{2}-\d{2})$/);
    if (m && m[1] < cutoff) {
      delete S.notifLog.sent[k];
    }
  });
}

function dispatchNotification(payload, forceTest = false) {
  if (!payload || !payload.title) return false;
  if (!forceTest && (!S.notif || !S.notif.enabled)) return false;

  const tag = payload.tag || ("ygt-" + Date.now());
  if (!forceTest && S.notifLog && S.notifLog.sent && S.notifLog.sent[tag]) {
    return false; // Deduplicated
  }

  if (!forceTest && S.notifLog && S.notifLog.sent) {
    S.notifLog.sent[tag] = true;
    pruneOldNotifLogs();
    save();
  }

  if (payload.sound !== false && typeof document !== "undefined" && document.visibilityState !== "hidden") {
    playTimerChime();
  }
  if (payload.vibrate !== false && typeof navigator !== "undefined" && navigator.vibrate) {
    try { navigator.vibrate([200, 100, 200]); } catch (e) {}
  }

  showInAppToast(`${payload.title} — ${payload.body}`);

  const bridge = getWidgetBridge();
  if (bridge && typeof bridge.showNativeNotification === "function") {
    bridge.showNativeNotification({
      title: payload.title,
      body: payload.body,
      tag,
      sound: payload.sound !== false,
      vibrate: payload.vibrate !== false
    }).catch(() => {});
    return true;
  }

  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      postToServiceWorker({ type: "SHOW_NOTIFICATION", payload });
    } else {
      try {
        new Notification(payload.title, {
          body: payload.body,
          icon: "./assets/icon-192.png",
          tag,
          silent: payload.sound === false
        });
      } catch (e) {}
    }
  }
  return true;
}

function checkAchievements() {
  if (!S.notif || !S.notif.enabled || !S.notif.achievements) return;
  const curToday = getToday();
  const s = stats(curToday);
  const st = streaks();

  if (s.total > 0 && s.done === s.total) {
    dispatchNotification({
      title: "All Daily Tasks Completed!",
      body: buildDynamicSummary("allDone"),
      tag: `allDone_${curToday}`,
      sound: S.notif.sound,
      vibrate: S.notif.vibrate
    });
  }

  const milestones = [1, 3, 5, 7, 14, 21, 30];
  if (st.cur >= 1 && (milestones.includes(st.cur) || st.cur % 10 === 0)) {
    dispatchNotification({
      title: `${st.cur}-Day Study Streak!`,
      body: buildDynamicSummary("streak"),
      tag: `streak_${st.cur}_${curToday}`,
      sound: S.notif.sound,
      vibrate: S.notif.vibrate
    });
  }
}

function checkDailyReminders() {
  if (!S.notif || !S.notif.enabled) return;

  const now = new Date();
  const tzOffset = now.getTimezoneOffset();
  if (S.notifLog.tzOffset !== tzOffset) {
    S.notifLog.tzOffset = tzOffset;
    save();
  }

  const curToday = getToday();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const slots = [
    { key: "morning", title: "Morning Motivation", cfg: S.notif.morning },
    { key: "study", title: "Study Reminder", cfg: S.notif.study },
    { key: "progress", title: "Daily Progress Check-In", cfg: S.notif.progress }
  ];

  slots.forEach(slot => {
    if (!slot.cfg || !slot.cfg.enabled) return;
    const targetMin = tmin(slot.cfg.time);
    const logTag = `${slot.key}_${curToday}`;
    if (S.notifLog.sent[logTag]) return;

    // Build today's scheduled timestamp in local timezone
    const [hh, mm] = slot.cfg.time.split(":").map(Number);
    const scheduledTs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 0, mm || 0, 0).getTime();

    // Prevent firing past-due reminders from before the user enabled notifications
    if ((S.notif.createdAt || 0) > scheduledTs) return;

    if (nowMin >= targetMin) {
      dispatchNotification({
        title: slot.title,
        body: buildDynamicSummary(slot.key),
        tag: logTag,
        sound: S.notif.sound,
        vibrate: S.notif.vibrate
      });
    }
  });
}

function renderNotifModal() {
  const body = $("#notifModalBody");
  if (!body) return;

  const bridge = getWidgetBridge();
  const updateDiagUI = (res) => {
    const diagEl = $("#notifDiagWrap");
    if (!diagEl || !res) return;
    const exactOk = res.exactAlarmAllowed !== false;
    const battOk = res.batteryOptimizationIgnored !== false;
    let html = "";
    if (!exactOk) {
      html += `<div class="notif-perm-bar" style="margin-top:6px;">
        <span class="notif-perm-text">Exact Alarms: Restricted (may delay background alerts)</span>
        <button class="btn" id="notifExactBtn">Allow Exact Alarms</button>
      </div>`;
    }
    if (!battOk) {
      html += `<div class="notif-perm-bar" style="margin-top:6px;">
        <span class="notif-perm-text">Battery Optimization: Active (may sleep alarms)</span>
        <button class="btn" id="notifBattBtn">Unrestrict Battery</button>
      </div>`;
    }
    diagEl.innerHTML = html;
    const exactBtn = $("#notifExactBtn");
    if (exactBtn && bridge && bridge.openExactAlarmSettings) {
      exactBtn.addEventListener("click", () => bridge.openExactAlarmSettings().catch(() => {}));
    }
    const battBtn = $("#notifBattBtn");
    if (battBtn && bridge && bridge.requestIgnoreBatteryOptimizations) {
      battBtn.addEventListener("click", () => bridge.requestIgnoreBatteryOptimizations().catch(() => {}));
    }
  };
  const updatePermBar = (perm) => {
    const permTextEl = $("#notifPermText");
    const permWrap = $("#notifPermBar");
    if (!permTextEl || !permWrap) return;
    let permText = "Browser notifications supported";
    let btnHtml = "";
    if (perm === "granted") {
      permText = "Permission: Granted";
    } else if (perm === "denied") {
      permText = "Permission: Blocked in system settings";
    } else if (perm === "default") {
      permText = "Permission: Not enabled yet";
      btnHtml = `<button class="btn p" id="notifGrantBtn">Enable Permission</button>`;
    } else {
      permText = "In-app alerts active";
    }
    permTextEl.textContent = permText;
    const oldBtn = $("#notifGrantBtn");
    if (oldBtn) oldBtn.remove();
    if (btnHtml) permWrap.insertAdjacentHTML("beforeend", btnHtml);
    const grantBtn = $("#notifGrantBtn");
    if (grantBtn) {
      grantBtn.addEventListener("click", () => {
        if (bridge && typeof bridge.requestNotificationPermission === "function") {
          bridge.requestNotificationPermission().then(r => updatePermBar(r && r.status ? r.status : "default")).catch(() => {});
        } else if (typeof Notification !== "undefined") {
          Notification.requestPermission().then(() => renderNotifModal()).catch(() => {});
        }
      });
    }
  };

  const perm = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  let permText = "Browser notifications supported";
  let permBtn = "";
  if (perm === "granted") {
    permText = "Permission: Granted";
  } else if (perm === "denied") {
    permText = "Permission: Blocked in browser settings";
  } else if (perm === "default") {
    permText = "Permission: Not enabled yet";
    permBtn = `<button class="btn p" id="notifGrantBtn">Enable Permission</button>`;
  } else {
    permText = "In-app alerts active (system notifications unavailable)";
  }

  const n = S.notif;
  body.innerHTML = `
    <div class="notif-section">
      <div class="notif-perm-bar" id="notifPermBar">
        <span class="notif-perm-text" id="notifPermText">${esc(permText)}</span>
        ${permBtn}
      </div>
      <div id="notifDiagWrap"></div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Enable Notifications</span>
          <span class="notif-sub">Master switch for all reminders and alerts</span>
        </div>
        <label class="notif-switch">
          <input type="checkbox" id="notifMasterChk" ${n.enabled ? "checked" : ""}>
          <span class="notif-slider"></span>
        </label>
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Morning Motivation</span>
          <span class="notif-sub">Goal countdown &amp; daily quote</span>
        </div>
        <div class="notif-row-right">
          <input type="time" class="notif-time-input" id="notifMorningTime" value="${esc(n.morning.time)}">
          <label class="notif-switch">
            <input type="checkbox" id="notifMorningChk" ${n.morning.enabled ? "checked" : ""}>
            <span class="notif-slider"></span>
          </label>
        </div>
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Study Reminder</span>
          <span class="notif-sub">Pending tasks &amp; focus nudge</span>
        </div>
        <div class="notif-row-right">
          <input type="time" class="notif-time-input" id="notifStudyTime" value="${esc(n.study.time)}">
          <label class="notif-switch">
            <input type="checkbox" id="notifStudyChk" ${n.study.enabled ? "checked" : ""}>
            <span class="notif-slider"></span>
          </label>
        </div>
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Daily Progress Reminder</span>
          <span class="notif-sub">Evening completion &amp; streak check</span>
        </div>
        <div class="notif-row-right">
          <input type="time" class="notif-time-input" id="notifProgressTime" value="${esc(n.progress.time)}">
          <label class="notif-switch">
            <input type="checkbox" id="notifProgressChk" ${n.progress.enabled ? "checked" : ""}>
            <span class="notif-slider"></span>
          </label>
        </div>
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Focus Timer Alerts</span>
          <span class="notif-sub">Notify immediately when timer finishes</span>
        </div>
        <label class="notif-switch">
          <input type="checkbox" id="notifTimerChk" ${n.timer ? "checked" : ""}>
          <span class="notif-slider"></span>
        </label>
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Achievements &amp; Streaks</span>
          <span class="notif-sub">Celebrate 100% days &amp; streak milestones</span>
        </div>
        <label class="notif-switch">
          <input type="checkbox" id="notifAchChk" ${n.achievements ? "checked" : ""}>
          <span class="notif-slider"></span>
        </label>
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Sound &amp; Vibration</span>
          <span class="notif-sub">Audio chime and tactile buzz</span>
        </div>
        <div class="notif-row-right">
          <label class="notif-switch" title="Sound">
            <input type="checkbox" id="notifSoundChk" ${n.sound ? "checked" : ""}>
            <span class="notif-slider"></span>
          </label>
          <label class="notif-switch" title="Vibration">
            <input type="checkbox" id="notifVibChk" ${n.vibrate ? "checked" : ""}>
            <span class="notif-slider"></span>
          </label>
        </div>
      </div>

      <div class="notif-actions">
        <button class="btn p" id="notifTestBtn" style="flex:1;">Send Test Notification</button>
      </div>
    </div>
  `;

  if (bridge && typeof bridge.getNotificationPermission === "function") {
    bridge.getNotificationPermission().then(res => {
      if (res && res.status) updatePermBar(res.status);
      updateDiagUI(res);
    }).catch(() => {});
  } else {
    const grantBtn = $("#notifGrantBtn");
    if (grantBtn && typeof Notification !== "undefined") {
      grantBtn.addEventListener("click", () => {
        Notification.requestPermission().then(() => renderNotifModal()).catch(() => {});
      });
    }
  }

  const bindChk = (sel, fn) => {
    const el = $(sel);
    if (el) el.addEventListener("change", () => { fn(el.checked); save(); syncNativeDailyReminders(); });
  };
  const bindTime = (sel, obj) => {
    const el = $(sel);
    if (el) el.addEventListener("change", () => { if (el.value) { obj.time = el.value; save(); syncNativeDailyReminders(); } });
  };

  bindChk("#notifMasterChk", v => { S.notif.enabled = v; });
  bindChk("#notifMorningChk", v => { S.notif.morning.enabled = v; });
  bindChk("#notifStudyChk", v => { S.notif.study.enabled = v; });
  bindChk("#notifProgressChk", v => { S.notif.progress.enabled = v; });
  bindChk("#notifTimerChk", v => { S.notif.timer = v; });
  bindChk("#notifAchChk", v => { S.notif.achievements = v; });
  bindChk("#notifSoundChk", v => { S.notif.sound = v; });
  bindChk("#notifVibChk", v => { S.notif.vibrate = v; });

  bindTime("#notifMorningTime", S.notif.morning);
  bindTime("#notifStudyTime", S.notif.study);
  bindTime("#notifProgressTime", S.notif.progress);

  const testBtn = $("#notifTestBtn");
  if (testBtn) {
    testBtn.addEventListener("click", () => {
      const sendTest = () => {
        dispatchNotification({
          title: "Your Goal Tracker — Test Alert",
          body: buildDynamicSummary("test"),
          tag: "test-" + Date.now(),
          sound: S.notif.sound,
          vibrate: S.notif.vibrate
        }, true);
      };
      if (bridge && typeof bridge.requestNotificationPermission === "function") {
        bridge.requestNotificationPermission().then(() => { renderNotifModal(); sendTest(); }).catch(sendTest);
      } else if (typeof Notification !== "undefined" && Notification.permission === "default") {
        Notification.requestPermission().then(() => { renderNotifModal(); sendTest(); }).catch(sendTest);
      } else {
        sendTest();
      }
    });
  }
}

function openNotifModal() {
  renderNotifModal();
  const modal = $("#notifModal");
  if (modal) modal.classList.remove("hide");
}

function closeNotifModal() {
  const modal = $("#notifModal");
  if (modal) modal.classList.add("hide");
}

function syncFiredTagsFromNative() {
  const bridge = getWidgetBridge();
  if (!bridge || typeof bridge.getFiredNotifTags !== "function") return Promise.resolve();
  return bridge.getFiredNotifTags().then(res => {
    if (!res || !res.tagsJson) return;
    const obj = JSON.parse(res.tagsJson);
    if (obj && typeof obj === "object") {
      Object.keys(obj).forEach(k => {
        if (obj[k]) S.notifLog.sent[k] = true;
      });
      save();
    }
  }).catch(() => {});
}

function setupNotifications() {
  const btn = $("#notifBtn");
  const closeBtn = $("#notifModalCloseBtn");
  const modal = $("#notifModal");
  if (btn) btn.addEventListener("click", openNotifModal);
  if (closeBtn) closeBtn.addEventListener("click", closeNotifModal);
  if (modal) {
    modal.addEventListener("click", ev => {
      if (ev.target === modal) closeNotifModal();
    });
  }

  syncFiredTagsFromNative().then(() => {
    checkDailyReminders();
    syncNativeDailyReminders();
  });
  setInterval(() => {
    syncFiredTagsFromNative().then(checkDailyReminders);
  }, 15000);

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        if (timerRunning && timerTargetTimestamp && Date.now() >= timerTargetTimestamp) {
          timerRemainingSeconds = 0;
          updateTimerUI();
          finishTimerSession();
        }
        syncFiredTagsFromNative().then(checkDailyReminders);
      }
    });
  }
  window.addEventListener("focus", () => {
    syncFiredTagsFromNative().then(checkDailyReminders);
  });
}

// ==========================================
// WIDGET CUSTOMIZATION (Background & Opacity Only)
// ==========================================
const WIDGET_PRESETS = [
  { id: "navy", label: "Dark Navy", color: "#0F172A", defaultOpacity: 95 },
  { id: "glass", label: "Glass", color: "#FFFFFF", defaultOpacity: 15 },
  { id: "frosted", label: "Frosted", color: "#1E293B", defaultOpacity: 55 },
  { id: "black", label: "Black", color: "#000000", defaultOpacity: 95 },
  { id: "cream", label: "Light Cream", color: "#FDF8E8", defaultOpacity: 95 },
  { id: "custom", label: "Custom", color: "#4F46E5", defaultOpacity: 85 }
];

function isLightWidgetPreview(hex, preset, opacity) {
  if (preset === "cream") return true;
  if (preset === "navy" || preset === "black" || preset === "frosted") return false;
  if (preset === "glass") return opacity >= 55;
  if (opacity < 35) return false;
  const c = hex.replace("#", "");
  if (c.length !== 6) return false;
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 0.55;
}

function hexToRgba(hex, opacityPct) {
  const c = (hex || "#0F172A").replace("#", "");
  const r = parseInt(c.slice(0, 2), 16) || 0;
  const g = parseInt(c.slice(2, 4), 16) || 0;
  const b = parseInt(c.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${(Math.max(0, Math.min(100, opacityPct)) / 100).toFixed(2)})`;
}

function renderWidgetModal() {
  const body = $("#widgetModalBody");
  if (!body) return;
  const ws = S.widgetStyle || { preset: "navy", color: "#0F172A", opacity: 95 };
  const activePreset = WIDGET_PRESETS.find(p => p.id === ws.preset);
  const effectiveHex = (ws.preset !== "custom" && activePreset) ? activePreset.color : ws.color;
  const isLight = isLightWidgetPreview(effectiveHex, ws.preset, ws.opacity);

  const primary = isLight ? "#0F172A" : "#F8FAFC";
  const muted = isLight ? "#475569" : "#CBD5E1";
  const borderCol = isLight ? "#94A3B8" : "#475569";
  const okCol = isLight ? "#059669" : "#34D399";
  const accentCol = isLight ? "#4F46E5" : "#818CF8";

  const curToday = getToday();
  const s = stats(curToday);
  const nowD = new Date();
  const active = rowsFor(curToday).find(r => checkIsNow(r.s, r.e, nowD.getHours() * 60 + nowD.getMinutes()));
  const goalTxt = S.goal ? `Goal: ${S.goal.title}` : "Tap to set a goal";
  const goalDays = S.goal ? `${diffDaysYmd(curToday, S.goal.targetDate)}d left` : "--";

  body.innerHTML = `
    <div class="notif-section">
      <div class="wprev-stage">
        <div class="wprev-card">
          <div class="wprev-bg" id="wprevBg" style="background:${hexToRgba(effectiveHex, ws.opacity)};"></div>
          <div class="wprev-border" id="wprevBorder" style="border-color:${borderCol};"></div>
          <div class="wprev-content">
            <div class="wprev-head">
              <div class="wprev-head-left">
                <img src="assets/icon-192.png" alt="">
                <div>
                  <div style="font-size:12.5px;font-weight:800;color:${primary};" data-wprev-primary>Your Goal Tracker</div>
                  <div style="font-size:10px;color:${muted};" data-wprev-muted>${s.done}/${s.total} tasks today</div>
                </div>
              </div>
              <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.22);color:${okCol};">${s.pct}%</span>
            </div>
            <div class="wprev-bar"><div class="wprev-bar-fill" style="width:${s.pct}%;"></div></div>
            <div class="wprev-surface ${isLight ? "light" : ""}" id="wprevTaskSurf">
              <div style="font-size:9.5px;font-weight:800;color:${okCol};">${active ? "ACTIVE NOW" : "FREE TIME"}</div>
              <div style="font-size:13px;font-weight:800;color:${primary};" data-wprev-primary>${esc(active ? active.a : "No Active Task")}</div>
              <div style="font-size:11px;color:${muted};" data-wprev-muted>${active ? `${f12(active.s)} – ${f12(active.e)}` : "No scheduled activity"}</div>
            </div>
            <div class="wprev-surface ${isLight ? "light" : ""}" id="wprevGoalSurf" style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11.5px;font-weight:700;color:${primary};" data-wprev-primary>${esc(goalTxt)}</span>
              <span style="font-size:11.5px;font-weight:800;color:${accentCol};">${esc(goalDays)}</span>
            </div>
          </div>
        </div>
      </div>

      <div style="font-size:12px;font-weight:700;">Background Preset</div>
      <div class="widget-presets-grid" id="widgetPresetsGrid">
        ${WIDGET_PRESETS.map(p => {
          const swatchCol = p.id === "custom" ? ws.color : p.color;
          return `<button class="widget-preset-btn ${ws.preset === p.id ? "on" : ""}" data-wpreset="${p.id}">
            <span class="widget-swatch" style="background:${swatchCol};"></span>
            <span>${p.label}</span>
          </button>`;
        }).join("")}
      </div>

      <div class="notif-row ${ws.preset === "custom" ? "" : "hide"}" id="widgetCustomColorRow">
        <div class="notif-row-left">
          <span class="notif-label">Custom Color</span>
          <span class="notif-sub" id="widgetHexLbl">${esc(ws.color.toUpperCase())}</span>
        </div>
        <input type="color" id="widgetColorInput" value="${esc(ws.color)}" style="width:46px;height:32px;padding:2px;border-radius:8px;cursor:pointer;">
      </div>

      <div class="notif-row">
        <div class="notif-row-left">
          <span class="notif-label">Background Opacity</span>
          <span class="notif-sub">Affects background only; text &amp; borders stay 100% opaque</span>
        </div>
        <div class="notif-row-right">
          <input type="range" id="widgetOpacitySlider" min="0" max="100" value="${ws.opacity}" style="width:110px;">
          <strong id="widgetOpacityVal" style="font-size:12.5px;min-width:36px;text-align:right;">${ws.opacity}%</strong>
        </div>
      </div>

      <div class="notif-actions">
        <button class="btn p" id="widgetSaveApplyBtn" style="flex:1;">Save &amp; Update Widget</button>
      </div>
    </div>
  `;

  const grid = $("#widgetPresetsGrid");
  if (grid) {
    grid.addEventListener("click", ev => {
      const btn = ev.target.closest("[data-wpreset]");
      if (!btn) return;
      const pid = btn.dataset.wpreset;
      const found = WIDGET_PRESETS.find(x => x.id === pid);
      S.widgetStyle.preset = pid;
      if (found && pid !== "custom") {
        S.widgetStyle.color = found.color;
        S.widgetStyle.opacity = found.defaultOpacity;
      }
      save();
      renderWidgetModal();
      syncNativeWidget();
    });
  }

  const colorInp = $("#widgetColorInput");
  if (colorInp) {
    colorInp.addEventListener("input", () => {
      S.widgetStyle.preset = "custom";
      S.widgetStyle.color = colorInp.value;
      const hexLbl = $("#widgetHexLbl");
      if (hexLbl) hexLbl.textContent = colorInp.value.toUpperCase();
      const bg = $("#wprevBg");
      if (bg) bg.style.background = hexToRgba(S.widgetStyle.color, S.widgetStyle.opacity);
      save();
      syncNativeWidget();
    });
  }

  const slider = $("#widgetOpacitySlider");
  if (slider) {
    slider.addEventListener("input", () => {
      S.widgetStyle.opacity = Math.max(0, Math.min(100, parseInt(slider.value, 10) || 0));
      const valEl = $("#widgetOpacityVal");
      if (valEl) valEl.textContent = S.widgetStyle.opacity + "%";
      const bg = $("#wprevBg");
      if (bg) {
        const p = WIDGET_PRESETS.find(x => x.id === S.widgetStyle.preset);
        const hex = (S.widgetStyle.preset !== "custom" && p) ? p.color : S.widgetStyle.color;
        bg.style.background = hexToRgba(hex, S.widgetStyle.opacity);
      }
      save();
      syncNativeWidget();
    });
  }

  const saveBtn = $("#widgetSaveApplyBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      save();
      syncNativeWidget();
      showInAppToast("Widget appearance saved & updated!");
      closeWidgetModal();
    });
  }
}

function openWidgetModal() {
  renderWidgetModal();
  const modal = $("#widgetModal");
  if (modal) modal.classList.remove("hide");
}

function closeWidgetModal() {
  const modal = $("#widgetModal");
  if (modal) modal.classList.add("hide");
}

function setupWidgetCustomizer() {
  const btn = $("#widgetBtn");
  const closeBtn = $("#widgetModalCloseBtn");
  const modal = $("#widgetModal");
  if (btn) btn.addEventListener("click", openWidgetModal);
  if (closeBtn) closeBtn.addEventListener("click", closeWidgetModal);
  if (modal) {
    modal.addEventListener("click", ev => {
      if (ev.target === modal) closeWidgetModal();
    });
  }
}

// ==========================================
// NATIVE ANDROID WIDGET BRIDGE (Capacitor)
// ==========================================
function getWidgetBridge() {
  if (typeof window === "undefined") return null;
  const cap = window.Capacitor;
  if (!cap || !cap.Plugins || !cap.Plugins.WidgetBridge) return null;
  return cap.Plugins.WidgetBridge;
}

function syncNativeWidget() {
  const bridge = getWidgetBridge();
  if (!bridge || typeof bridge.syncWidgetData !== "function") return;
  try {
    const todayKey = getToday();
    const theme = document.documentElement.dataset.theme || "light";
    const payload = JSON.stringify({
      todayKey,
      todayRows: rowsFor(todayKey),
      tpl: S.tpl,
      days: S.days,
      logs: S.logs,
      goal: S.goal,
      theme,
      widgetStyle: S.widgetStyle
    });
    bridge.syncWidgetData({ payload, theme }).catch(() => {});
  } catch (e) {}
}

function handleWidgetLaunchSection() {
  const bridge = getWidgetBridge();
  if (!bridge || typeof bridge.getLaunchSection !== "function") return;
  bridge.getLaunchSection().then(res => {
    const section = res && res.section ? res.section : "";
    if (!section) return;
    if (section === "goal") {
      tab = "day";
      renderAll();
      openGoalModal();
    } else if (section === "routine") {
      tab = "day";
      sel = getToday();
      const d = pd(sel);
      wkStart = startOf(d);
      mon = new Date(d.getFullYear(), d.getMonth(), 1);
      renderAll();
      const tbl = $("#tbl");
      if (tbl && tbl.scrollIntoView) tbl.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (section === "home") {
      tab = "day";
      renderAll();
    }
  }).catch(() => {});
}

// Initialize
setupTimer();
setupShortcuts();
setupNotifications();
setupWidgetCustomizer();
renderAll();
handleWidgetLaunchSection();
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      handleWidgetLaunchSection();
    }
  });
}

// Register offline PWA service worker
if (typeof navigator !== "undefined" && "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
