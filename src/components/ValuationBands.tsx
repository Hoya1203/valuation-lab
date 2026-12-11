import { useEffect, useState } from 'react'
import type { Company, FinancialYear } from '../data/finance'
import { multipleLabel, valuationBand } from '../data/valuationBands'
import type { BandMetric } from '../data/valuationBands'
import { BandChart } from './BandChart'
import { Icon } from './Icon'
import '../styles/valuationBands.css'

export function ValuationBands({ company, year, dark }: { company: Company; year: FinancialYear; dark: boolean }) {
  const [colors, setColors] = useState(['var(--chart-1)', 'var(--chart-2)'])
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const css = getComputedStyle(document.documentElement)
      setColors(['--chart-1', '--chart-2'].map(key => css.getPropertyValue(key).trim()))
    })
    return () => cancelAnimationFrame(frame)
  }, [dark])
  const keys: BandMetric[] = ['per', 'pbr']
  const bands = keys.map(k => valuationBand(company, k))
  return <section className="valuation-bands" aria-labelledby="bands-title">
    <div className="section-heading band-section-head">
      <div className="title-group">
        <h2 id="bands-title">PER·PBR 5개년 밴드</h2>
        <span className="mini-badge">연말 관측치 기준</span>
      </div>
      <div className="legend band-legend">
        <span><i className="band-area-key" />누적 최저~최고</span>
        <span><i className="line-key" />연말 배수</span>
        <span><i className="band-dot-key" />선택 연도</span>
      </div>
    </div>
    <div className="chart-grid">{keys.map((metric, i) => <BandChart key={metric} metric={metric} data={bands[i]}
      color={colors[i]} companyName={company.name} selected={bands[i].find(p => p.year === year.year)!} />)}</div>
    <div className="band-method">
      <p><Icon name="info" size={13} />각 연도까지 관측된 연말 배수의 범위입니다. 연중 고가·저가 범위가 아닙니다.</p>
      <details><summary>연도별 수치 보기</summary>
        <div className="table-scroll band-table-wrap" tabIndex={0} role="region" aria-label="연도별 밴드 수치">
          <table className="financial-table band-table tabular">
            <caption className="visually-hidden">{company.name} 연말 배수와 해당 연도까지의 누적 밴드</caption>
            <thead><tr>{['연도', 'PER', 'PER 최저~최고', 'PBR', 'PBR 최저~최고'].map(s => <th scope="col" key={s}>{s}</th>)}</tr></thead>
            <tbody>{bands[0].map((p, i) => <tr key={p.year}>
              <th scope="row">{p.year}년 {year.year === p.year && <span className="mini-badge">선택</span>}</th>
              {[bands[0][i], bands[1][i]].flatMap((point, j) => [
                <td key={`${j}-value`}>{multipleLabel(point.multiple)}</td>,
                <td key={`${j}-range`}>{point.range?.map(multipleLabel).join(' ~ ') ?? '해당 없음'}</td>,
              ])}
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  </section>
}
