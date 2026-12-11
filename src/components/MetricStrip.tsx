import { metricDefs, metrics, peers, num } from '../data/finance'
import type { Company, FinancialYear } from '../data/finance'
import { Icon } from './Icon'

export function MetricStrip({company,year,onInfo}: {
  company:Company;year:FinancialYear;onInfo:(title:string,body:string)=>void
}) {
  const values = metrics(company,year)
  const group = peers(company,year)
  return <section className="metric-section" aria-labelledby="metric-title">
    <div className="section-heading"><div className="title-group"><h2 id="metric-title">핵심 밸류에이션 지표</h2>
      <span className="count-badge">7</span></div>
      <div className="legend"><span><i className="dot company-dot"/>{company.name}</span>
        <span><i className="dot average-dot"/>업종 평균</span></div></div>
    <div className="metric-grid">{metricDefs.map(m => {
      const value = values[m.key]
      const valid = group.map(p => p.values[m.key]).filter((v):v is number=>typeof v === 'number')
      const avg = valid.length ? valid.reduce((a,b) => a+b,0)/valid.length : null
      const max = Math.max(Math.abs(value || 0),Math.abs(avg || 0),.001)*1.12
      const unit = ['per','pbr','psr','ev'].includes(m.key) ? '배' : '%'
      return <article className="metric-card" key={m.key}>
        <div className="metric-name"><h3>{m.label}</h3>
          <button className="info-icon" aria-label={`${m.label} 산식 안내`} title={`${m.label} 산식 안내`}
            onClick={()=>onInfo(`${m.label} 지표 안내`, `${m.description}\n\n업종 평균은 ${company.sector} 업종의 가상 비교기업 3개 중 유효한 값의 단순평균입니다.${value === null ? '\n\n금융업은 차입금이 영업의 일부이므로 EV/EBITDA를 제공하지 않습니다.' : ''}`)}>
            <Icon name="info" size={13}/></button></div>
        <div className={'metric-value'+(value === null ? ' unavailable' : '')}>
          {value === null ? '해당 없음' : num(value,2)}{value !== null && <small>{unit}</small>}</div>
        {value !== null && avg !== null ? <div className="metric-bars" aria-label={`${m.label} 업종 평균 대비 막대 비교`}>
          <div style={{width:`${Math.abs(value)/max*100}%`}}/><div style={{width:`${Math.abs(avg)/max*100}%`}}/>
        </div> : <div className="empty-bars">금융업 적용 제외</div>}
        <div className="metric-average"><span>업종 평균</span>
          <b>{avg === null ? '—' : `${num(avg,2)}${unit}`}</b></div>
      </article>})}</div>
  </section>
}
