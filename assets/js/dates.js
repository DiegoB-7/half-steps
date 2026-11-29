// Date helpers that work on local calendar days ("YYYY-MM-DD"), not timestamps.
const DAY = 86400000;

export function parseDay(s) {
  const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isoDay(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Today, or ?today=YYYY-MM-DD for testing. */
export function getToday() {
  try {
    const q = new URLSearchParams(window.location.search).get("today");
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return parseDay(q);
  } catch (_) { /* ignore */ }
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

/** Whole calendar days from b to a (a - b). Rounded so DST shifts don't matter. */
export function diffDays(a, b) {
  return Math.round((a - b) / DAY);
}

/** Monday of the week containing d. */
export function weekStart(d) {
  const off = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - off);
}

const fmtShort = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const fmtShortYear = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });
const fmtWeekday = new Intl.DateTimeFormat("en", { weekday: "short" });
export const fmtLong = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" });

export function shortDate(d, today) {
  return d.getFullYear() === today.getFullYear() ? fmtShort.format(d) : fmtShortYear.format(d);
}

/** "Today", "Yesterday", "Tomorrow", "Fri" (within the past week), else "Nov 21". */
export function relativeDay(d, today) {
  const n = diffDays(d, today);
  if (n === 0) return "Today";
  if (n === -1) return "Yesterday";
  if (n === 1) return "Tomorrow";
  if (n < 0 && n > -7) return fmtWeekday.format(d);
  return shortDate(d, today);
}

/** "in 17 days", "Tomorrow", "Today", "3 days overdue" */
export function untilLabel(d, today) {
  const n = diffDays(d, today);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n > 1) return `in ${n} days`;
  if (n === -1) return "1 day overdue";
  return `${-n} days overdue`;
}

export function formatHours(h) {
  const r = Math.round(h * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}
