// Returns a YYYY-MM-DD string in UTC (used for unique daily check-ins)
export function getUTCDateString() {
  const now = new Date()
  return now.toISOString().slice(0, 10) // "2025-10-20"
}

// Calculates the daily message index (0–364)
export function getDayIndex() {
  const startOfYear = new Date(Date.UTC(2025, 0, 1))
  const now = new Date()
  const diffDays = Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24))
  return diffDays % 365
}
