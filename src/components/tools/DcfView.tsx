import { useId } from 'react'
import type { CSSProperties } from 'react'
import { dcf, money, num } from '../../data/finance'
import type { Company, FinancialYear } from '../../data/finance'
import { usePreference } from '../../lib/preferences'
import { DcfScenarios } from './DcfScenarios'
import './tools.css'
type Props = { company: Company; year: FinancialYear }
type Assumption = 'growth' | 'wacc' | 'terminal'
type Assumptions = Record<Assumption, number>
const defaults: Assumptions = { growth: 6, wacc: 9.5, terminal: 2 }
const sliders: { key: Assumption; title: string; help: string; min: number; max: number }[] = [
  { key: 'growth', title: '예상 성장률', help: '향후 5년의 연간 잉여현금흐름 성장률', min: -10, max: 25 },
  { key: 'wacc', title: '할인율 (WACC)', help: '미래 현금흐름을 현재가치로 환산하는 할인율', min: 3, max: 20 },
  { key: 'terminal', title: '영구성장률', help: '5년 이후에 적용할 장기 성장률', min: -2, max: 5 },
]
const percent = (value: number) => `${num(value, 1)}%`
const priceLabel = (price: number | null) => price == null ? '산출 불가' : `${num(Math.round(price))}원`
const priceValue = (year: FinancialYear, growth: number, wacc: number, terminal: number) => {
  if (wacc <= terminal) return null
  const value = dcf(year, growth, wacc, terminal)
  return value != null && Number.isFinite(value) ? value : null
}
export function DcfView({ company, year }: Props) {
  const id = useId()
  const [stored, setAssumptions] = usePreference<Assumptions>('dcf-assumptions', defaults)
  const assumptions = sliders.reduce<Assumptions>((result, { key, min, max }) => {
    const value = stored?.[key]
    result[key] = typeof value === 'number' && Number.isFinite(value)
      ? Math.min(max, Math.max(min, Math.round(value * 2) / 2)) : defaults[key]
    return result
  }, { ...defaults })
  const { growth, wacc, terminal } = assumptions
  const isBank = company.code === '105560' || company.name === 'KB금융' || /금융|은행/i.test(company.sector)
  // 현대차 연결재무제표에는 할부·리스 금융 자회사가 포함돼 FCF·차입금이 금융업처럼 움직입니다.
  const isCaptive = company.id === 'hyundai'
  const isFinancial = isBank || isCaptive
  const invalidRates = wacc <= terminal
  const price = isFinancial ? null : priceValue(year, growth, wacc, terminal)
  const upside = price != null && year.price > 0 ? (price / year.price - 1) * 100 : null
  const growths = [-2, -1, 0, 1, 2].map(offset => growth + offset)
  const discounts = [-1, -.5, 0, .5, 1].map(offset => wacc + offset)
  const grid = isFinancial ? [] : discounts.map(discount => growths.map(rate => priceValue(year, rate, discount, terminal)))
  const valid = grid.flat().filter((value): value is number => value != null)
  const low = valid.length ? Math.min(...valid) : 0
  const high = valid.length ? Math.max(...valid) : 0
  return (
    <div className="valuation-tools" aria-label="DCF 계산기">
      <section className="vt-panel" aria-labelledby={`${id}-assumptions`}>
        <div className="vt-panel-head">
          <div>
            <h2 id={`${id}-assumptions`}>DCF 가정 및 결과</h2>
            <p>{company.name} · {year.year}년 기준 · 학습용 정리 데이터</p>
          </div>
          {!isFinancial && <button type="button" className="vt-quiet vt-no-print" onClick={() => setAssumptions({ ...defaults })}>가정 초기화</button>}
        </div>
        {isFinancial ? (
          <div className="vt-note">
            {isCaptive ? <>
              <strong>현대차 연결 기준에는 이 DCF 모형을 적용하지 않습니다.</strong>
              <p>연결재무제표에 할부·리스를 하는 금융 자회사가 포함돼, 금융 자산이 늘어나는 해에는 영업활동현금흐름이 음수가 되고 차입금도 금융업처럼 커집니다. 2021~2025년 연결 FCF는 2022년을 빼고 모두 음수입니다. 제조(자동차) 부문만 분리한 현금흐름과 순차입금이 있어야 이 모형을 쓸 수 있습니다.</p>
            </> : <>
              <strong>금융업에는 이 DCF 모형을 적용하지 않습니다.</strong>
              <p>금융업에서는 예금·차입이 영업활동과 밀접해 이자부채를 영업활동과 분리하기 어렵습니다. 기업 잉여현금흐름을 할인한 뒤 순차입금을 빼는 이 모형 대신, 자기자본 기준 모형을 검토하는 편이 적절합니다.</p>
            </>}
          </div>
        ) : (
          <div className="vt-dcf-layout">
            <div className="vt-sliders">
              {sliders.map(({ key, title, help, min, max }) => (
                <div className="vt-slider" key={key}>
                  <div className="vt-slider-top">
                    <label htmlFor={`${id}-${key}`}>{title}</label>
                    <span className="vt-slider-value" aria-hidden="true">{percent(assumptions[key])}</span>
                  </div>
                  <p id={`${id}-${key}-help`}>{help}</p>
                  <input
                    id={`${id}-${key}`}
                    type="range"
                    min={min}
                    max={max}
                    step={0.5}
                    value={assumptions[key]}
                    aria-valuetext={percent(assumptions[key])}
                    aria-describedby={`${id}-${key}-help`}
                    style={{ '--vt-range-fill': `${(assumptions[key] - min) / (max - min) * 100}%` } as CSSProperties}
                    onChange={(event) => setAssumptions({ ...assumptions, [key]: Number(event.currentTarget.value) })}
                  />
                  <div className="vt-slider-limits" aria-hidden="true"><span>{min}%</span><span>{max}%</span></div>
                </div>
              ))}
            </div>
            <div className="vt-dcf-result" aria-live="polite" aria-atomic="true">
              <div className="vt-result-main">
                <span className="vt-result-label">DCF 추정 적정주가</span>
                <strong className="vt-result-price">{priceLabel(price)}</strong>
              </div>
              <dl className="vt-result-lines">
                <div><dt>연말 기준가</dt><dd>{priceLabel(year.price)}</dd></div>
                <div>
                  <dt>기준가 대비 상승여력</dt>
                  <dd className={upside > 0 ? 'vt-positive' : upside < 0 ? 'vt-negative' : ''}>
                    {upside == null ? '해당 없음' : `${upside > 0 ? '+' : ''}${percent(upside)}`}
                  </dd>
                </div>
              </dl>
              <p className={invalidRates ? 'vt-result-warning' : 'vt-result-context'}>
                {invalidRates ? '할인율은 영구성장률보다 높아야 합니다.' : price == null ? '선택한 연도의 데이터로는 적정주가를 산출할 수 없습니다.' : '선택 연도 연말 기준가와 비교한 값으로, 실시간 시세가 아닙니다.'}
              </p>
            </div>
          </div>
        )}
      </section>
      {!isFinancial && (
        <section className="vt-panel" aria-labelledby={`${id}-sensitivity`}>
          <div className="vt-panel-head">
            <div>
              <h2 id={`${id}-sensitivity`}>적정주가 민감도</h2>
              <p>영구성장률 {percent(terminal)} 고정 · 할인율(행)과 예상 성장률(열)별 주당가치 · 단위: 원</p>
            </div>
            <span className="vt-pill"><span className="vt-pill-square" aria-hidden="true" />현재 가정</span>
          </div>
          <div className="vt-table-wrap" role="region" aria-labelledby={`${id}-sensitivity`} tabIndex={0}>
            <table className="vt-table vt-sensitivity" data-export="dcf">
              <caption className="vt-sr-only">{company.name} {year.year}년 DCF 민감도 표 · 학습용 정리 데이터 · 주당 원 · 영구성장률 {percent(terminal)}</caption>
              <thead>
                <tr>
                  <th scope="col">할인율 ↘ / 성장률 →</th>
                  {growths.map((rate, index) => <th key={rate} scope="col" className={index === 2 ? 'vt-active-axis' : undefined}>{percent(rate)}</th>)}
                </tr>
              </thead>
              <tbody>
                {grid.map((row, rowIndex) => (
                  <tr key={discounts[rowIndex]}>
                    <th scope="row" className={rowIndex === 2 ? 'vt-active-axis' : undefined}>{percent(discounts[rowIndex])}</th>
                    {row.map((value, colIndex) => {
                      const current = rowIndex === 2 && colIndex === 2
                      const tint = value == null ? 0 : high === low ? 8 : 3 + (value - low) / (high - low) * 15
                      const cellValue = value == null ? '산출 불가' : num(Math.round(value))
                      return (
                        <td
                          key={growths[colIndex]}
                          className={current ? 'vt-current-cell' : value == null ? 'vt-missing' : undefined}
                          style={{ '--vt-cell-tint': `${tint}%` } as CSSProperties}
                          aria-label={current ? `현재 가정: ${cellValue}${value == null ? '' : '원'}` : undefined}
                        >{cellValue}</td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="vt-panel-foot">할인율이 영구성장률 이하인 조합은 계산하지 않습니다. 파란색이 진할수록 추정 주당가치가 높습니다.</p>
        </section>
      )}
      <section className="vt-panel vt-method" aria-labelledby={`${id}-method`}>
        <h2 id={`${id}-method`}>산식 및 해석</h2>
        <details>
          <summary>DCF 계산 과정 보기</summary>
          <ol>
            <li><strong>5년 현금흐름 추정:</strong> 미래 FCFF = 기준 FCFF × (1 + 예상 성장률)<sup>t</sup>. 각 연도의 FCFF를 (1 + WACC)<sup>t</sup>로 나눠 현재가치로 환산합니다. 이 앱은 FCFF 대신 영업활동현금흐름에서 설비투자를 뺀 FCF로 단순화했습니다.</li>
            <li><strong>말기가치 계산:</strong> 5년 차 FCFF × (1 + 영구성장률) ÷ (WACC − 영구성장률). 이 값도 5년 할인해 현재가치로 환산한 뒤 1~5년 FCFF의 현재가치와 더합니다.</li>
            <li><strong>주당가치 환산:</strong> 기업가치에서 순차입금(이자부채 − 현금성자산)을 빼고, 억 원을 원으로 바꾼 뒤 발행주식수로 나눕니다.</li>
          </ol>
          {!isFinancial && <p>평가 기준: FCF {money(year.fcff)} · 순차입금 {money(year.debt - year.cash)} · 발행주식수 {num(year.shares)}주</p>}
        </details>
        <p>추정치는 가정에 민감합니다. 특히 할인율이 영구성장률에 가까울수록 말기가치가 크게 변하므로 단일 값보다 민감도 범위를 함께 확인하세요.</p>
      </section>
    </div>
  )
}
