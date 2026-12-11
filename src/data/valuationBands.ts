import { metrics, num } from './finance'
import type { Company } from './finance'

export type BandMetric = 'per' | 'pbr'
export interface BandPoint {
  year: number
  multiple: number | null
  range: [number, number] | null
  position: number | null
}

// Every year's bounds use only valid year-end observations available by that year.
export function valuationBand(company: Company, metric: BandMetric): BandPoint[] {
  let low = Infinity
  let high = -Infinity
  return [...company.years].sort((a, b) => a.year - b.year).map(row => {
    const multiple = metrics(company, row)[metric]
    if (multiple != null) {
      low = Math.min(low, multiple)
      high = Math.max(high, multiple)
    }
    return {
      year: row.year,
      multiple,
      range: Number.isFinite(low) ? [low, high] : null,
      position: multiple != null && high > low ? 100 * (multiple - low) / (high - low) : null,
    }
  })
}

export const multipleLabel = (n: number | null) => n == null ? '해당 없음' : `${num(n, 2)}배`
export const positionLabel = (p: BandPoint) => {
  if (p.multiple == null) return '산출 불가'
  if (p.position == null) return '범위 없음 · 단일값'
  if (p.position === 0) return '밴드 최저 · 0%'
  if (p.position === 100) return '밴드 최고 · 100%'
  return `밴드 내 위치 ${num(p.position, 1)}%`
}
