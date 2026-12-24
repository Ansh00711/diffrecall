// A date some days from now, on this computer, like "2026-12-24".
// daysFromNow(0) is today, daysFromNow(1) is tomorrow.
export function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days); // moves into the next month by itself
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function today() {
  return daysFromNow(0);
}
