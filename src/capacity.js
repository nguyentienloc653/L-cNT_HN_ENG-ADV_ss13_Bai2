export function parseMinCapacity(raw) {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (trimmed === '') return {value: null, error: ''};
  if (!/^\d+$/.test(trimmed)) {
    return {value: null, error: 'Số người dự họp phải là số nguyên không âm (ví dụ: 8).'};
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) {
    return {value: null, error: 'Số người dự họp quá lớn.'};
  }
  return {value: parsed, error: ''};
}
