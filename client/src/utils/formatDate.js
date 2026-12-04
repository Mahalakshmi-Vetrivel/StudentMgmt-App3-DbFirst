const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2005-01-15T00:00:00" -> "15 Jan 2005".
// The string is split by hand (not new Date()) so the time zone can never shift the day.
export function formatDate(value) {
  if (!value) return '';
  const [year, month, day] = value.substring(0, 10).split('-');
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

// "2005-01-15T00:00:00" -> "2005-01-15" (the format <input type="date"> uses).
export function toInputDate(value) {
  return value ? value.substring(0, 10) : '';
}

// Today as "yyyy-mm-dd" (used as max="" on date inputs so future dates cannot be picked).
export function todayInputDate() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
