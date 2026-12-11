import { useEffect, useState } from 'react'
import { BarChart, Bar, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { money, num } from '../data/finance'
import type { Company, FinancialYear } from '../data/finance'
import { Icon } from './Icon'

function TrendTip({active,payload,percent}: {
  active?:boolean;payload?: {payload: FinancialYear}[];percent?:boolean
}) {
  if (!active || !payload?.length) return null
  const y = payload[0].payload
  return <div className="chart-tooltip"><b>{y.year}년 실적</b>
    {percent ? <><span>ROE <strong>{num(y.roe,2)}%</strong></span>
      <span>영업이익률 <strong>{num(y.operatingProfit/y.revenue*100,2)}%</strong></span></> :
      <><span>매출액 <strong>{money(y.revenue)} 원</strong></span>
        <span>영업이익 <strong>{money(y.operatingProfit)} 원</strong></span></>}
  </div>
}
export function TrendCharts({company,year,dark}: {company:Company;year:FinancialYear;dark:boolean}) {
  const [colors,setColors] = useState({blue:'var(--color-info)',light:'var(--chart-2)',green:'var(--chart-3)'})
  useEffect(()=>{
    const styles = getComputedStyle(document.documentElement)
    const color = (name:string) => styles.getPropertyValue(name).trim()
    setColors({blue:`color-mix(in srgb,${color('--chart-1')} 30%,#4c82e4)`,
      light:`color-mix(in srgb,${color('--chart-2')} 20%,#bfdbfc)`,
      green:`color-mix(in srgb,${color('--chart-3')} 25%,#35b4a2)`})
  },[dark])
  const data = company.years.map(y=>({...y,sales:y.revenue/10000,op:y.operatingProfit/10000,
    margin:y.operatingProfit/y.revenue*100}))
  const tick = { fill: 'var(--color-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }
  const yMax = Math.max(...data.map(y=>y.sales))
  const stepBase = 10**Math.floor(Math.log10(yMax/3))
  const step = Math.ceil(yMax/3/stepBase)*stepBase
  const top = Math.ceil(yMax/step)*step
  const ticks = Array.from({length:top/step+1},(_,i)=>i*step)
  return <section className="chart-grid" aria-label="5개년 재무 추이">
    {[false,true].map(percent=><article key={String(percent)} className="chart-panel panel">
      <div className="chart-heading"><div className="title-group"><span className="chart-icon">
        <Icon name={percent?'arrow':'compare'} size={17}/></span>
        <h2>{percent?'수익성 지표 추이':'매출 · 영업이익 추이'}</h2></div>
        <span className="range-label">2020 — 2024</span></div>
      <div className="chart-subhead"><div className="legend">
        <span><i className={percent?'line-key':'bar-key'} style={{background:colors.blue}}/>
          {percent?'ROE':company.name === 'KB금융'?'영업수익':'매출액'}</span>
        <span><i className={percent?'line-key':'bar-key'} style={{background:percent?colors.green:colors.light}}/>
          {percent?'영업이익률':'영업이익'}</span>
        </div><span className="axis-unit">단위: {percent?'%':'조 원'}</span></div>
      <div className="chart-canvas" role="img" aria-label={`${company.name} 2020년부터 2024년 ${percent?'ROE와 영업이익률':'매출액과 영업이익'} 차트`}>
        <ResponsiveContainer width="100%" height="100%" debounce={40}>
          {percent ? <LineChart data={data} margin={{top:12,right:15,bottom:0,left:0}}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 4"/>
            <XAxis dataKey="year" tick={tick} tickLine={false} axisLine={false} tickMargin={10} padding={{left:8,right:7}}/>
            <YAxis tick={tick} tickLine={false} axisLine={false} width={30} tickCount={5} tickMargin={7}/>
            <Tooltip content={<TrendTip percent/>} cursor={{stroke:'var(--color-border-strong)',strokeDasharray:'3 3'}}/>
            <Line dataKey="margin" type="monotone" stroke={colors.green} strokeWidth={2.5}
              dot={{r:3.3,fill:'var(--color-surface)',strokeWidth:2}} isAnimationActive={false}/>
            <Line dataKey="roe" type="monotone" stroke={colors.blue} strokeWidth={2.5}
              dot={{r:3.3,fill:'var(--color-surface)',strokeWidth:2}} isAnimationActive={false}/>
          </LineChart> : <BarChart data={data} barCategoryGap="24%" barGap={4} margin={{top:12,right:9,bottom:0,left:0}}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 4"/>
            <XAxis dataKey="year" tick={tick} tickLine={false} axisLine={false} tickMargin={10}/>
            <YAxis tick={tick} tickLine={false} axisLine={false} width={34} tickMargin={7} ticks={ticks} domain={[0,top]}/>
            <Tooltip content={<TrendTip/>} cursor={{fill:'var(--color-surface-2)',opacity:.4}}/>
            <Bar dataKey="sales" name="매출액" fill={colors.blue} radius={[3,3,0,0]} maxBarSize={32} isAnimationActive={false}/>
            <Bar dataKey="op" name="영업이익" fill={colors.light} radius={[3,3,0,0]} maxBarSize={32} isAnimationActive={false}/>
          </BarChart>}
        </ResponsiveContainer>
      </div>
    </article>)}
  </section>
}
