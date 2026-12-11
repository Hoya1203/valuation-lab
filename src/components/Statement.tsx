import { useState } from 'react'
import { money, num, healthScore } from '../data/finance'
import type { Company, FinancialYear } from '../data/finance'
import { Icon } from './Icon'

type Field = {key:keyof FinancialYear;label:string;unit:string;group:string}
const fields:Field[] = [
  {key:'revenue',label:'매출액',unit:'억 원',group:'손익'},
  {key:'operatingProfit',label:'영업이익',unit:'억 원',group:'손익'},
  {key:'netIncome',label:'당기순이익',unit:'억 원',group:'손익'},
  {key:'roe',label:'자기자본이익률 (ROE)',unit:'%',group:'재무비율'},
  {key:'debtRatio',label:'부채비율',unit:'%',group:'재무비율'},
  {key:'eps',label:'주당순이익 (EPS)',unit:'원',group:'주당지표'},
  {key:'bps',label:'주당순자산 (BPS)',unit:'원',group:'주당지표'},
  {key:'price',label:'기준 주가',unit:'원',group:'주당지표'},
  {key:'shares',label:'발행주식수',unit:'주',group:'주당지표'},
]
export function Statement({company,year}:{company:Company;year:FinancialYear}) {
  const [group,setGroup] = useState('전체 항목')
  const [unit,setUnit] = useState('조·억 병기')
  return <section className="panel statement" aria-labelledby="statement-title">
    <div className="panel-heading"><div className="title-group"><span className="chart-icon"><Icon name="table" size={17}/></span>
      <h2 id="statement-title">5개년 재무제표</h2><span className="mini-badge">연결 기준</span></div>
      <div className="table-filters no-print">
        <label className="select-control"><select aria-label="재무제표 항목" value={group} onChange={e=>setGroup(e.target.value)}>
          {['전체 항목','손익','재무비율','주당지표'].map(s=><option key={s}>{s}</option>)}
        </select><Icon name="down" size={13}/></label>
        <label className="select-control"><select aria-label="금액 표시 단위" value={unit} onChange={e=>setUnit(e.target.value)}>
          <option>조·억 병기</option><option>억 원</option></select><Icon name="down" size={13}/></label>
      </div></div>
    <div className="table-scroll"><table className="financial-table tabular" data-export="5개년 재무제표">
      <thead><tr><th scope="col">재무 항목</th><th scope="col" className="unit-cell">단위</th>
        {company.years.map(y=><th scope="col" className={y.year===year.year?'selected-year':''} key={y.year}>
          {y.year}년 {y.year===year.year&&<i className="selected-year-dot"/>}</th>)}</tr></thead>
      <tbody>{fields.filter(f=>group==='전체 항목'||f.group===group).map(f=><tr key={f.key}>
        <th scope="row">{f.key==='revenue'&&company.name==='KB금융'?'영업수익':f.label}</th>
        <td className="unit-cell">{f.unit}</td>
        {company.years.map(y=><td key={y.year} className={y.year===year.year?'selected-year':''}>
          {f.unit==='억 원'&&unit==='조·억 병기'?<><span>{money(y[f.key])}</span>
            <small>({num(y[f.key])}억 원)</small></>:num(y[f.key],f.unit==='%'?2:0)}
        </td>)}</tr>)}</tbody>
    </table></div>
    <div className="table-footnote"><Icon name="info" size={13}/>
      연결 재무 데이터(S&P Global 집계) · 기준 주가는 각 연도 마지막 거래일 종가(수정주가)입니다.</div>
  </section>
}
export function HealthPanel({company,year,onInfo}: {
  company:Company;year:FinancialYear;onInfo:(title:string,body:string)=>void
}) {
  const {score,summary,components} = healthScore(company,year)
  return <section className="panel health-panel"><div className="panel-heading">
    <div className="title-group"><span className="chart-icon"><Icon name="shield" size={17}/></span>
      <h2>재무 건전성 분석</h2></div>
    <button className="text-button" onClick={()=>onInfo('재무 건전성 점수 안내',
      '수익성·이익 안정성·업종 대비 레버리지를 각각 100점 만점으로 평가하여 종합한 교육용 지표입니다.\n\n'+
      components.map(c=>`${c.label}: ${num(c.score)}점`).join(' · ')+'\n\n'+summary)}>
      산출 기준 <Icon name="info" size={13}/></button></div>
    <div className="health-content"><div className="health-score"><span>{score}</span><small>/ 100</small></div>
      <div className="health-summary"><b>{company.name} 재무 진단</b><p>{summary}</p></div>
      <div className="health-components">{components.map(c=><div key={c.label}>
        <label>{c.label}</label><i><em style={{width:`${Math.min(100,c.score)}%`}}/></i><b>{c.score}점</b>
      </div>)}</div></div>
  </section>
}
