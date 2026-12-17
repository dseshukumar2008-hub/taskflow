export function padDeadline(val) {
  const str = String(val ?? '').trim();
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[3]}${iso[2]}${iso[1]}`;
  const digits = str.replace(/\D/g, '');
  return digits.padStart(8, '0').slice(-8);
}

export function formatDeadline(val) {
  const p = padDeadline(val);
  if (p.length !== 8) return String(val ?? '');
  return `${p.slice(0, 2)}/${p.slice(2, 4)}/${p.slice(4, 8)}`;
}

export function parseInputDate(input) {
  const match = String(input ?? '').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) return null;
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function isOverdue(deadline, today) {
  const d = padDeadline(deadline);
  const t = padDeadline(today);
  if (d.length !== 8 || t.length !== 8) return false;
  const dIso = `${d.slice(4, 8)}${d.slice(2, 4)}${d.slice(0, 2)}`;
  const tIso = `${t.slice(4, 8)}${t.slice(2, 4)}${t.slice(0, 2)}`;
  return dIso < tIso;
}
