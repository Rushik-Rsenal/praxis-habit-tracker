// Formats a JS Date into YYYY-MM-DD using local time (avoids UTC shifts)
export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Returns a new Date shifted by `days` (e.g., -1 for yesterday, +1 for tomorrow)
export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const next = new Date(y, m - 1, d);
  next.setDate(next.getDate() + days);
  return formatDate(next);
}

// Builds an array of day objects for a given month (null = leading empty grid slots)
export function getMonthDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startOffset = firstDay.getDay(); // 0 (Sun) - 6 (Sat)

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const dateStr = formatDate(new Date(year, monthIndex, day));
    cells.push({ day, dateStr });
  }
  return cells;
}