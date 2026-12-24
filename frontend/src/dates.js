// The API sends dates as text, like "2026-12-31". These turn them into
// something to show. Always built from year, month, day, so the time zone
// can't shift them to the day before.

function toDate(text) {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// "2026-12-31"  ->  how many days from today (0 = today)
export function daysAway(text) {
  return Math.round((toDate(text) - startOfToday()) / 86400000);
}

// "2026-12-31"  ->  "Thursday 31"
export function dayName(text) {
  const d = toDate(text);
  return `${d.toLocaleDateString("en", { weekday: "long" })} ${d.getDate()}`;
}

// Today and the 7 days after it, for the switchboard
export function nextEightDays() {
  const start = startOfToday();
  return Array.from({ length: 8 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return {
      name: i === 0 ? "Today" : d.toLocaleDateString("en", { weekday: "short" }),
      date: d.getDate(),
    };
  });
}
