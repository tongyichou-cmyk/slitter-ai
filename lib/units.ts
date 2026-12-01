// 長度單位換算：計算一律用 mm，inch 只在輸入與顯示時換算。
export type LengthUnit = 'mm' | 'in'

export const MM_PER_INCH = 25.4

export function toMm(value: number, unit: LengthUnit): number {
  return unit === 'in' ? value * MM_PER_INCH : value
}

export function fromMm(mm: number, unit: LengthUnit): number {
  return unit === 'in' ? mm / MM_PER_INCH : mm
}

// mm 最多 4 位小數；inch 取到萬分之一吋（0.0001"），薄料的間隙才不會變成 0。
export function formatLength(mm: number, unit: LengthUnit): string {
  const v = fromMm(mm, unit)
  return unit === 'in' ? v.toFixed(4) : Number(v.toFixed(4)).toString()
}
