import { describe, it, expect } from 'vitest'
import { toMm, fromMm, formatLength } from '@/lib/units'
import { calculateClearance } from '@/lib/calculator'

describe('長度單位', () => {
  it('inch 換成 mm', () => {
    expect(toMm(1, 'in')).toBeCloseTo(25.4)
    expect(toMm(1.5, 'mm')).toBe(1.5)
  })
  it('mm 換成 inch 再換回來不變', () => {
    expect(toMm(fromMm(1.2, 'in'), 'in')).toBeCloseTo(1.2, 10)
  })
  it('mm 顯示去掉多餘的 0', () => {
    expect(formatLength(0.12, 'mm')).toBe('0.12')
  })
  it('inch 顯示到萬分之一吋', () => {
    expect(formatLength(0.12, 'in')).toBe('0.0047')
    expect(formatLength(25.4, 'in')).toBe('1.0000')
  })
  it('薄料的間隙用 inch 顯示不會變成 0', () => {
    const r = calculateClearance('stainless-steel', 0.3)
    expect(r).not.toBeNull()
    expect(Number(formatLength(r!.mmMin, 'in'))).toBeGreaterThan(0)
  })
  it('用 inch 輸入的厚度，算出的間隙和 mm 輸入相同', () => {
    const mm = calculateClearance('mild-steel', 1.5)
    const inch = calculateClearance('mild-steel', toMm(1.5 / 25.4, 'in'))
    expect(inch?.mmMin).toBeCloseTo(mm!.mmMin, 10)
  })
})
