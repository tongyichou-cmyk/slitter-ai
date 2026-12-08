import { getClearance, type MaterialKey, type Source } from '@/data/slitting'

export type ClearanceResult = {
  pctMin: number
  pctMax: number
  mmMin: number
  mmMax: number
  thicknessRangeMm: [number, number]
  source: Source
}

export function calculateClearance(material: MaterialKey, thicknessMm: number): ClearanceResult | null {
  if (!Number.isFinite(thicknessMm) || thicknessMm <= 0) return null
  const row = getClearance(material, thicknessMm)
  if (!row) return null
  return {
    pctMin: row.min,
    pctMax: row.max,
    mmMin: (thicknessMm * row.min) / 100,
    mmMax: (thicknessMm * row.max) / 100,
    thicknessRangeMm: row.thicknessMm,
    source: row.source,
  }
}

// 使用者自訂間隙：沒填時，數據表沒有的厚度先以 10% 當參考
export const DEFAULT_REFERENCE_PCT = 10
export const CUSTOM_PCT_MAX = 50

export type PctCheck = 'below' | 'within' | 'above'

export function parseCustomPct(input: string): number | null | 'invalid' {
  if (input.trim() === '') return null
  const v = parseFloat(input)
  if (!Number.isFinite(v) || v <= 0 || v > CUSTOM_PCT_MAX) return 'invalid'
  return v
}

export function clearanceAtPct(thicknessMm: number, pct: number): number {
  return (thicknessMm * pct) / 100
}

export function checkPct(pct: number, range: { pctMin: number; pctMax: number }): PctCheck {
  if (pct < range.pctMin) return 'below'
  if (pct > range.pctMax) return 'above'
  return 'within'
}
