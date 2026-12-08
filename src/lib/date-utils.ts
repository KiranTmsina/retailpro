const NPT_OFFSET_MS = 345 * 60 * 1000; // UTC+5:45

export function getNptDateRanges(now = new Date()) {
  const nptNow = new Date(now.getTime() + NPT_OFFSET_MS);
  const year = nptNow.getUTCFullYear();
  const month = nptNow.getUTCMonth();
  const day = nptNow.getUTCDate();

  const startOfToday = new Date(
    Date.UTC(year, month, day, 0, 0, 0, 0) - NPT_OFFSET_MS
  );
  const endOfToday = new Date(
    Date.UTC(year, month, day, 23, 59, 59, 999) - NPT_OFFSET_MS
  );
  const startOfMonth = new Date(
    Date.UTC(year, month, 1, 0, 0, 0, 0) - NPT_OFFSET_MS
  );
  const sevenDaysAgo = new Date(
    startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000
  );

  return {
    startOfToday,
    endOfToday,
    startOfMonth,
    endOfMonth: endOfToday,
    sevenDaysAgo,
  };
}
