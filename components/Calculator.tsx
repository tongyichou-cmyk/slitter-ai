'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { MATERIALS, clearanceRows, type MaterialKey } from '@/data/slitting'
import {
  calculateClearance, parseCustomPct, clearanceAtPct, checkPct, DEFAULT_REFERENCE_PCT, type ClearanceResult,
} from '@/lib/calculator'

type Outcome = {
  thicknessMm: number
  // 表內且沒自訂時為 null；否則是自訂值或 10% 參考值
  pct: number | null
  kind: 'table' | 'custom' | 'reference'
  range: ClearanceResult | null
  dataSpan: [number, number]
}
import { toMm, formatLength, type LengthUnit } from '@/lib/units'

export default function Calculator() {
  const t = useTranslations('calculator')
  const tm = useTranslations('materials')
  const locale = useLocale()
  const [material, setMaterial] = useState<MaterialKey | ''>('')
  const [thickness, setThickness] = useState('')
  const [customPct, setCustomPct] = useState('')
  const [result, setResult] = useState<Outcome | null>(null)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState<LengthUnit>('mm')
  const [converted, setConverted] = useState<{ text: string; mm: number } | null>(null)

  function switchUnit(next: LengthUnit) {
    if (next === unit) return
    // 已輸入的厚度一起換算，結果保留（結果以 mm 儲存，只是換單位顯示）
    // 沒改過數字就來回切換時，用原本的 mm 值，避免 1.5 → 0.0591 → 1.5011
    const v = parseFloat(thickness)
    if (Number.isFinite(v) && v > 0) {
      const mm = converted && converted.text === thickness ? converted.mm : toMm(v, unit)
      const text = next === 'mm' ? formatLength(mm, 'mm') : formatLength(mm, 'in')
      setThickness(text)
      setConverted({ text, mm })
    }
    setUnit(next)
    setError('')
  }

  function calculate() {
    setResult(null)
    if (!material || !thickness) return setError(t('errorMissing'))
    const value = parseFloat(thickness)
    if (!Number.isFinite(value) || value <= 0) return setError(t('errorInvalid'))
    const mm = converted && converted.text === thickness ? converted.mm : toMm(value, unit)
    const custom = parseCustomPct(customPct)
    if (custom === 'invalid') return setError(t('errorPct'))
    const range = calculateClearance(material, mm)
    const rows = clearanceRows(material)
    const dataSpan: [number, number] = [Math.min(...rows.map(r => r.thicknessMm[0])), Math.max(...rows.map(r => r.thicknessMm[1]))]
    const kind = custom !== null ? 'custom' : range ? 'table' : 'reference'
    const pct = custom ?? (range ? null : DEFAULT_REFERENCE_PCT)
    setError('')
    setResult({ thicknessMm: mm, pct, kind, range, dataSpan })
  }

  const disabled = !material || !thickness
  const unitLabel = unit === 'in' ? 'in' : 'mm'
  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: 600, color: '#1A1512', marginBottom: '6px', fontFamily: 'var(--font-mono)' } as const
  const inputStyle = { width: '100%', padding: '8px 12px', border: '1px solid #D8CFC4', borderRadius: '6px', fontSize: '14px', color: '#1A1512', background: '#F7F3EE', outline: 'none', boxSizing: 'border-box' } as const

  return (
    <div style={{ maxWidth: '520px', padding: '28px', border: '1px solid #D8CFC4', borderRadius: '8px', background: '#FFFFFF' }}>
      <div className="space-y-5">
        <div>
          <label htmlFor="calc-material" style={labelStyle}>{t('material')}</label>
          <select
            id="calc-material"
            value={material}
            onChange={e => { setMaterial(e.target.value as MaterialKey | ''); setResult(null); setError('') }}
            style={inputStyle}
          >
            <option value="">{t('selectMaterial')}</option>
            {MATERIALS.map(m => <option key={m} value={m}>{tm(m)}</option>)}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: '6px' }}>
            <label htmlFor="calc-thickness" style={{ ...labelStyle, marginBottom: 0 }}>{t('thickness', { unit: unitLabel })}</label>
            <div role="group" aria-label={t('unit')} className="inline-flex" style={{ border: '1px solid #D8CFC4', borderRadius: '6px', overflow: 'hidden' }}>
              {(['mm', 'in'] as const).map(u => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => switchUnit(u)}
                  style={{
                    padding: '4px 12px', fontSize: '12px', fontFamily: 'var(--font-mono)', border: 'none', cursor: 'pointer',
                    background: unit === u ? '#B8860B' : '#FFFFFF', color: unit === u ? '#FFFFFF' : '#4A3F35',
                  }}
                >
                  {u === 'in' ? 'inch' : 'mm'}
                </button>
              ))}
            </div>
          </div>
          <input
            id="calc-thickness"
            type="number"
            step={unit === 'in' ? '0.001' : '0.01'}
            min="0.0001"
            value={thickness}
            onChange={e => { setThickness(e.target.value); setResult(null); setError('') }}
            placeholder={unit === 'in' ? t('placeholderInch') : t('placeholder')}
            style={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="calc-pct" style={labelStyle}>{t('customPct')}</label>
          <input
            id="calc-pct"
            type="number"
            step="0.5"
            min="0.1"
            max="50"
            value={customPct}
            onChange={e => { setCustomPct(e.target.value); setResult(null); setError('') }}
            placeholder={t('customPlaceholder')}
            style={inputStyle}
          />
        </div>

        {error && <p role="alert" style={{ fontSize: '13px', color: '#B91C1C', margin: 0 }}>{error}</p>}

        <button
          type="button"
          onClick={calculate}
          disabled={disabled}
          style={{
            width: '100%', padding: '10px', fontWeight: 600, fontSize: '14px', border: 'none', borderRadius: '6px',
            fontFamily: 'var(--font-mono)', letterSpacing: '0.02em', transition: 'background 0.15s',
            background: disabled ? '#D8CFC4' : '#B8860B', color: disabled ? '#8A7A6E' : '#FFFFFF', cursor: disabled ? 'not-allowed' : 'pointer',
          }}
        >
          {t('calculate')}
        </button>
      </div>

      {result && (() => {
        const { range, pct, kind, thicknessMm, dataSpan } = result
        const isTable = kind === 'table' && range
        const mmMin = isTable ? range.mmMin : clearanceAtPct(thicknessMm, pct!)
        const mmMax = isTable ? range.mmMax : mmMin
        const green = kind !== 'reference'
        const fmt = (v: number) => formatLength(v, unit)
        const span = { min: fmt(dataSpan[0]), max: fmt(dataSpan[1]), unit: unitLabel }
        const check = kind === 'custom' && range ? checkPct(pct!, range) : null
        return (
          <div style={{ marginTop: '24px', padding: '20px', background: green ? '#F0F7F0' : '#FFF8E6', border: `1px solid ${green ? '#86C67A' : '#E0B84A'}`, borderRadius: '8px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, color: '#2D6A27', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
              {t('result')}
            </p>
            <p style={{ fontFamily: 'var(--font-display), Georgia, serif', fontSize: '32px', fontWeight: 700, color: '#1A4A1A', margin: '6px 0 0' }}>
              {isTable ? `${fmt(mmMin)} – ${fmt(mmMax)}` : fmt(mmMin)} <span style={{ fontSize: '18px' }}>{unitLabel}</span>
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#4A7A44', margin: '4px 0 0' }}>
              {isTable
                ? t('pctOfThickness', { min: range.pctMin, max: range.pctMax })
                : t(kind === 'custom' ? 'pctCustom' : 'pctReference', { pct: pct! })}
              {unit === 'in' && ` · ${isTable ? `${formatLength(mmMin, 'mm')} – ${formatLength(mmMax, 'mm')}` : formatLength(mmMin, 'mm')} mm`}
            </p>
            {kind === 'custom' && range && (
              <p style={{ fontSize: '13px', color: '#2D4A2D', marginTop: '12px', lineHeight: 1.6 }}>
                {t('tableRange', { min: range.pctMin, max: range.pctMax, mmMin: fmt(range.mmMin), mmMax: fmt(range.mmMax), unit: unitLabel })}{' '}
                <strong>{t(check === 'within' ? 'checkWithin' : check === 'below' ? 'checkBelow' : 'checkAbove')}</strong>
              </p>
            )}
            <p style={{ fontSize: '13px', color: '#2D4A2D', marginTop: '12px', lineHeight: 1.6 }}>
              {range
                ? t('basis', { min: range.thicknessRangeMm[0], max: range.thicknessRangeMm[1] })
                : t(kind === 'custom' ? 'noDataCustom' : 'noDataReference', { pct: pct!, ...span })}{' '}
              <Link href={`/${locale}/data/slitting-clearance`} style={{ textDecoration: 'underline' }}>{t('seeData')}</Link>
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#6A8A64', marginTop: '12px' }}>{t('disclaimer')}</p>
          </div>
        )
      })()}
    </div>
  )
}
