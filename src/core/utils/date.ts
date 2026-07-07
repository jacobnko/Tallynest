// 날짜 포맷과 월 키(YYYY-MM) 계산을 담당하는 유틸
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** '2026-07-07' → '2026-07' */
export function monthKeyOf(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** '2026-07' → 'July 2026' */
export function monthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** Date → 'YYYY-MM-DD' (local time) */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 'YYYY-MM-DD' → 'Tue 7 Jul' style short label */
export function shortDateLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Current month key, e.g. '2026-07' */
export function currentMonthKey(): string {
  return toIsoDate(new Date()).slice(0, 7);
}
