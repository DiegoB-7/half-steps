// Everything that depends on *today*: the site is rebuilt only on push, so these can't be baked in.
import { parseDay, isoDay, getToday, diffDays, weekStart, fmtLong, relativeDay, untilLabel, shortDate, formatHours } from "./dates.js";

/** Pure: entries [{date, hours}] → {streak, weekHours}. Exported for testing. */
export function computeStats(entries, today) {
  const days = new Set(entries.map((e) => String(e.date).slice(0, 10)));
  // A streak stays alive until the end of today: count back from today, or from yesterday if today is empty.
  const cursor = new Date(today);
  if (!days.has(isoDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(isoDay(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  const ws = weekStart(today);
  let weekHours = 0;
  for (const e of entries) {
    const d = parseDay(e.date);
    if (d >= ws && d <= today) weekHours += Number(e.hours) || 0;
  }
  return { streak, weekHours };
}

/** Pure: next milestone due today or later. */
export function nextMilestone(milestones, today) {
  return milestones
    .map((m) => ({ ...m, d: parseDay(m.due) }))
    .filter((m) => diffDays(m.d, today) >= 0)
    .sort((a, b) => a.d - b.d)[0] || null;
}

function greeting(streak, studiedToday) {
  if (streak >= 2) return `Keep going — you're on a ${streak}-day streak.`;
  if (streak === 1 && studiedToday) return "Nice start — study tomorrow to make it a streak.";
  if (streak === 1) return "You studied yesterday — keep the streak alive today.";
  return "Welcome back — pick up where you left off.";
}

function setText(sel, text) {
  document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
}

function applyStatic(today) {
  setText("[data-today-label]", fmtLong.format(today));

  document.querySelectorAll("time[data-rel]").forEach((el) => {
    const iso = el.getAttribute("datetime");
    if (!iso) return;
    const d = parseDay(iso);
    el.title = shortDate(d, today);
    el.textContent = relativeDay(d, today);
  });

  document.querySelectorAll("[data-days-until]").forEach((el) => {
    const d = parseDay(el.getAttribute("data-days-until"));
    const label = untilLabel(d, today);
    if (el.tagName === "TIME") el.textContent = `${shortDate(d, today)} · ${label}`;
    else el.textContent = label;
    if (diffDays(d, today) < 0) el.classList.add("accent");
  });

  const thisWeek = isoDay(weekStart(today));
  const lastWeekDate = weekStart(today);
  lastWeekDate.setDate(lastWeekDate.getDate() - 7);
  const lastWeek = isoDay(lastWeekDate);
  document.querySelectorAll("[data-week-label]").forEach((el) => {
    const w = el.getAttribute("data-week-label");
    if (w === thisWeek) el.textContent = "This week";
    else if (w === lastWeek) el.textContent = "Last week";
  });
}

function applyFeed(feed, today) {
  const entries = Array.isArray(feed.entries) ? feed.entries : [];
  const { streak, weekHours } = computeStats(entries, today);
  const studiedToday = entries.some((e) => String(e.date).slice(0, 10) === isoDay(today));
  document.querySelectorAll("[data-greeting]").forEach((el) => {
    if (streak >= 2) {
      // Keep "N-day streak." on one line.
      const tail = document.createElement("span");
      tail.className = "nowrap";
      tail.textContent = `${streak}-day streak.`;
      el.textContent = "Keep going — you're on a ";
      el.appendChild(tail);
    } else {
      el.textContent = greeting(streak, studiedToday);
    }
  });
  setText("[data-streak]", String(streak));
  setText("[data-week-hours]", formatHours(weekHours));

  const next = nextMilestone(Array.isArray(feed.milestones) ? feed.milestones : [], today);
  if (next) {
    setText("[data-days-next]", String(diffDays(next.d, today)));
    setText("[data-next-text]", `${next.text} · ${shortDate(next.d, today)}`);
  } else {
    setText("[data-days-next]", "—");
    setText("[data-next-text]", "No upcoming milestones");
  }
}

export function initToday() {
  const today = getToday();
  applyStatic(today);
  const needsFeed = document.querySelector("[data-greeting],[data-streak],[data-week-hours],[data-days-next]");
  const url = document.documentElement.dataset.feed;
  if (!needsFeed || !url) return;
  fetch(url, { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((feed) => applyFeed(feed, today))
    .catch(() => { /* keep the no-JS fallback text */ });
}
