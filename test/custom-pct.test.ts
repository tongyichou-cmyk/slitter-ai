import { describe, it, expect } from 'vitest'
import {
  calculateClearance, parseCustomPct, clearanceAtPct, checkPct, DEFAULT_REFERENCE_PCT,
} from '@/lib/calculator'

describe('自訂間隙 %', () => {
  it('沒填回傳 null，預設參考值是 10%', () => {
    expect(parseCustomPct('')).toBeNull()
    expect(parseCustomPct('  ')).toBeNull()
    expect(DEFAULT_REFERENCE_PCT).toBe(10)
  })
  it('合理數值照用，0、負數、超過 50%、非數字都無效', () => {
    expect(parseCustomPct('8')).toBe(8)
    expect(parseCustomPct('12.5')).toBe(12.5)
    for (const bad of ['0', '-3', '51', 'abc']) expect(parseCustomPct(bad), bad).toBe('invalid')
  })
  it('以厚度換算成 mm', () => {
    expect(clearanceAtPct(0.05, 10)).toBeCloseTo(0.005)
    expect(clearanceAtPct(1.2, 8)).toBeCloseTo(0.096)
  })
  it('和數據表範圍比較：偏小、範圍內、偏大', () => {
    const r = calculateClearance('copper', 1.0)!
    expect([r.pctMin, r.pctMax]).toEqual([5, 8])
    expect(checkPct(4, r)).toBe('below')
    expect(checkPct(5, r)).toBe('within')
    expect(checkPct(8, r)).toBe('within')
    expect(checkPct(9, r)).toBe('above')
  })
  it('數據表沒有的厚度（0.05 mm）仍然沒有建議範圍', () => {
    expect(calculateClearance('copper', 0.05)).toBeNull()
  })
})
