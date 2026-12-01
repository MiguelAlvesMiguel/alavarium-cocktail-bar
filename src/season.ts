// Christmas season: 1 to 25 December, every year, Lisbon time. On the 26th the normal opening is back by itself.
// Preview overrides: ?natal=1 forces the Christmas version, ?natal=0 forces the normal one.
export function isNatal(now = new Date()): boolean {
  try {
    const q = new URLSearchParams(location.search).get('natal')
    if (q === '1') return true
    if (q === '0') return false
  } catch { /* no window */ }
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', month: 'numeric', day: 'numeric' }).formatToParts(now)
  const month = Number(p.find((x) => x.type === 'month')?.value)
  const day = Number(p.find((x) => x.type === 'day')?.value)
  return month === 12 && day >= 1 && day <= 25
}
