import { useCallback, useEffect, useRef, useState } from 'react'
import { dcf, num } from '../../data/finance'
import type { Company, FinancialYear } from '../../data/finance'
import { api } from '../../lib/api'
import {
  SCENARIO_LABELS,
  SCENARIO_ORDER,
  getDefaultScenarios,
  parseScenarioData,
  scenarioPrefKey,
} from './scenarios'
import type { ScenarioAssumptions, ScenarioData, ScenarioKey } from './scenarios'
import './dcfScenarios.css'

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

interface Props {
  company: Company
  year: FinancialYear
  currentAssumptions: ScenarioAssumptions
}

function percent(v: number) {
  return `${num(v, 1)}%`
}

function priceValue(year: FinancialYear, a: ScenarioAssumptions): number | null {
  if (a.wacc <= a.terminal) return null
  const val = dcf(year, a.growth, a.wacc, a.terminal)
  return val != null && Number.isFinite(val) ? val : null
}

function upsideLabel(price: number | null, basePrice: number): string {
  if (price == null) return '—'
  const pct = (price / basePrice - 1) * 100
  return `${pct > 0 ? '+' : ''}${num(pct, 1)}%`
}

function upsideClass(price: number | null, basePrice: number): string {
  if (price == null) return ''
  const pct = price / basePrice - 1
  return pct > 0 ? 'dcs-positive' : pct < 0 ? 'dcs-negative' : ''
}

export function DcfScenarios({ company, year, currentAssumptions }: Props) {
  const prefKey = scenarioPrefKey(company.id)
  const [scenarios, setScenarios] = useState<ScenarioData>(() => getDefaultScenarios(company.id))
  const [loaded, setLoaded] = useState(false)
  const [saveState, setSaveState] = useState<Partial<Record<ScenarioKey, SaveState>>>({})
  const latestRef = useRef<ScenarioData>(scenarios)

  // 재방문 시 복원
  useEffect(() => {
    let alive = true
    setLoaded(false)
    setScenarios(getDefaultScenarios(company.id))
    async function load() {
      try {
        const res = await api(`preferences/${encodeURIComponent(prefKey)}`)
        if (!res.ok || !alive) return
        const { value } = await res.json()
        if (!alive) return
        const parsed = parseScenarioData(value, company.id)
        latestRef.current = parsed
        setScenarios(parsed)
      } catch {
        // 오프라인이어도 초깃값으로 계속 사용
      } finally {
        if (alive) setLoaded(true)
      }
    }
    load()
    return () => { alive = false }
  }, [company.id, prefKey])

  // 단일 시나리오 저장
  const saveScenario = useCallback(async (key: ScenarioKey, value: ScenarioAssumptions) => {
    // WACC <= 영구성장률 차단
    if (value.wacc <= value.terminal) return

    const next: ScenarioData = { ...latestRef.current, [key]: value }
    latestRef.current = next
    setScenarios(next)
    setSaveState(s => ({ ...s, [key]: 'saving' }))

    try {
      const res = await api(`preferences/${encodeURIComponent(prefKey)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: next }),
      })
      if (!res.ok) throw new Error('save-failed')
      setSaveState(s => ({ ...s, [key]: 'saved' }))
      setTimeout(() => setSaveState(s => ({ ...s, [key]: 'idle' })), 1800)
    } catch {
      setSaveState(s => ({ ...s, [key]: 'error' }))
      window.dispatchEvent(new Event('preference-save-error'))
      setTimeout(() => setSaveState(s => ({ ...s, [key]: 'idle' })), 3000)
    }
  }, [prefKey])

  const isInvalidCurrent = currentAssumptions.wacc <= currentAssumptions.terminal

  return (
    <section className="dcs-panel vt-panel" aria-labelledby="dcs-heading">
      <div className="vt-panel-head">
        <div>
          <h2 id="dcs-heading">시나리오 비교</h2>
          <p>보수·기본·낙관 세 가지 가정을 저장하고 나란히 비교합니다 · {year.year}년 기준</p>
        </div>
      </div>

      {!loaded ? (
        <div className="dcs-loading" aria-live="polite">저장된 시나리오를 불러오는 중…</div>
      ) : (
        <div className="dcs-table-wrap" role="region" aria-labelledby="dcs-heading" tabIndex={0}>
          <table className="dcs-table">
            <caption className="vt-sr-only">
              {company.name} {year.year}년 DCF 시나리오 비교 · 교육용 샘플 데이터
            </caption>
            <thead>
              <tr>
                <th scope="col" className="dcs-row-head">가정 항목</th>
                {SCENARIO_ORDER.map(key => (
                  <th key={key} scope="col" className={`dcs-col dcs-col-${key}`}>
                    {SCENARIO_LABELS[key]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* 성장률 */}
              <tr>
                <th scope="row">예상 성장률</th>
                {SCENARIO_ORDER.map(key => {
                  const a = scenarios[key]
                  return (
                    <td key={key} className="dcs-num">
                      {a ? percent(a.growth) : '—'}
                    </td>
                  )
                })}
              </tr>
              {/* WACC */}
              <tr>
                <th scope="row">할인율 (WACC)</th>
                {SCENARIO_ORDER.map(key => {
                  const a = scenarios[key]
                  return (
                    <td key={key} className="dcs-num">
                      {a ? percent(a.wacc) : '—'}
                    </td>
                  )
                })}
              </tr>
              {/* 영구성장률 */}
              <tr>
                <th scope="row">영구성장률</th>
                {SCENARIO_ORDER.map(key => {
                  const a = scenarios[key]
                  return (
                    <td key={key} className="dcs-num">
                      {a ? percent(a.terminal) : '—'}
                    </td>
                  )
                })}
              </tr>
              {/* 적정주가 */}
              <tr className="dcs-row-price">
                <th scope="row">적정주가</th>
                {SCENARIO_ORDER.map(key => {
                  const a = scenarios[key]
                  const price = a ? priceValue(year, a) : null
                  const invalid = a ? a.wacc <= a.terminal : false
                  return (
                    <td key={key} className="dcs-num dcs-price-cell">
                      {invalid
                        ? <span className="dcs-warn">산출 불가</span>
                        : price == null
                          ? <span className="dcs-muted">—</span>
                          : `${num(Math.round(price))}원`}
                    </td>
                  )
                })}
              </tr>
              {/* 기준가 대비 상승여력 */}
              <tr className="dcs-row-upside">
                <th scope="row">
                  상승여력
                  <span className="dcs-base-price">기준가 {num(year.price)}원</span>
                </th>
                {SCENARIO_ORDER.map(key => {
                  const a = scenarios[key]
                  const price = a ? priceValue(year, a) : null
                  const invalid = a ? a.wacc <= a.terminal : false
                  return (
                    <td key={key} className={`dcs-num ${!invalid && price != null ? upsideClass(price, year.price) : ''}`}>
                      {invalid ? <span className="dcs-warn">—</span> : upsideLabel(price, year.price)}
                    </td>
                  )
                })}
              </tr>
              {/* 저장 버튼 행 */}
              <tr className="dcs-row-save vt-no-print">
                <th scope="row" className="dcs-save-label">현재 가정 저장</th>
                {SCENARIO_ORDER.map(key => {
                  const state = saveState[key] ?? 'idle'
                  const disabled = isInvalidCurrent || state === 'saving'
                  return (
                    <td key={key} className="dcs-save-cell">
                      <button
                        type="button"
                        className={`dcs-save-btn dcs-save-${state}`}
                        disabled={disabled}
                        aria-label={`현재 슬라이더 가정을 ${SCENARIO_LABELS[key]} 시나리오로 저장`}
                        onClick={() => saveScenario(key, { ...currentAssumptions })}
                      >
                        {state === 'saving' ? '저장 중…'
                          : state === 'saved' ? '✓ 저장됨'
                          : state === 'error' ? '오류'
                          : `${SCENARIO_LABELS[key]}으로 저장`}
                      </button>
                      {isInvalidCurrent && state === 'idle' && (
                        <span className="dcs-save-hint">할인율 &gt; 영구성장률 필요</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <p className="vt-panel-foot">
        슬라이더로 가정을 조정한 뒤 원하는 열에 저장하세요.
        연도를 바꿔도 저장된 가정은 유지되며 주가는 해당 연도로 재계산됩니다.
        WACC가 영구성장률 이하인 가정은 저장되지 않습니다.
      </p>
    </section>
  )
}
