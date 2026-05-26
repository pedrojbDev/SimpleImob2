export function startOfToday() {
  const value = new Date();
  value.setHours(0, 0, 0, 0);
  return value;
}

export function endOfToday() {
  const value = new Date();
  value.setHours(23, 59, 59, 999);
  return value;
}

export function startOfMonth() {
  const value = new Date();
  return new Date(value.getFullYear(), value.getMonth(), 1);
}

export function sevenDaysAgo() {
  return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
}
