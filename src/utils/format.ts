/**
 * Format a number using Indian numbering grouping (e.g., 12,34,567)
 */
export function formatINR(value: number, options?: { compact?: boolean; decimals?: number }): string {
  const { compact = false, decimals = 0 } = options ?? {}
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)

  if (compact) {
    if (abs >= 1e7) {
      return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`
    }
    if (abs >= 1e5) {
      return `${sign}₹${(abs / 1e5).toFixed(2)} L`
    }
    if (abs >= 1e3) {
      return `${sign}₹${(abs / 1e3).toFixed(1)}K`
    }
  }

  return `${sign}₹${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function formatINRLakhCrore(value: number): string {
  return formatINR(value, { compact: true })
}

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString)
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSec < 60) return `${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}
