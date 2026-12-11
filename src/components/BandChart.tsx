import { useId } from 'react'
import {
  Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { num } from '../data/finance'
import { multipleLabel, positionLabel } from '../data/valuationBands'
import type { BandMetric, BandPoint } from '../data/valuationBands'

function BandTooltip({ active, payload }: { active?: boolean; payload?: { payload: BandPoint }[] }) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return <div className="chart-tooltip band-tooltip">
    <b>{point.year}년 말</b>
    <span>연말 배수 <strong>{multipleLabel(point.multiple)}</strong></span>
    <span>누적 최저 <strong>{multipleLabel(point.range?.[0] ?? null)}</strong></span>
    <span>누적 최고 <strong>{multipleLabel(point.range?.[1] ?? null)}</strong></span>
    <small>{positionLabel(point)}</small>
  </div>
}

type Props = { metric: BandMetric; data: BandPoint[]; selected: BandPoint; color: string; companyName: string }
export function BandChart({ metric, data, selected, color, companyName }: Props) {
  const id = useId().replace(/:/g, '')
  const name = metric.toUpperCase()
  const x = selected.year
  const value = selected.multiple
  const range = selected.range
  const tick = { fontSize: 10, fill: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }
  return <article className={`panel band-card band-${metric}`} aria-labelledby={`${id}-name`}>
    <header className="band-card-head">
      <div className="title-group">
        <i className="band-stripe" aria-hidden="true" />
        <h3 id={`${id}-name`}>{name} 밴드</h3>
        <span className="band-full-name">{metric === 'per' ? '주가수익비율' : '주가순자산비율'}</span>
      </div>
      <span className="mini-badge">{x}년 말</span>
    </header>
    <div className="band-reading">
      <strong>{value == null ? '—' : num(value, 2)}<small>배</small></strong>
      <span>{positionLabel(selected)}</span>
    </div>
    <div className="band-canvas" role="img"
      aria-label={`${companyName} ${name} 밴드. ${x}년 ${multipleLabel(value)}, ${positionLabel(selected)}`}>
      {data.some(p => p.multiple != null) ? <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 15, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 4" />
          <XAxis dataKey="year" type="category" allowDuplicatedCategory={false} tickLine={false} axisLine={false}
            interval={0} tick={tick} tickMargin={8} height={28} padding={{ left: 6, right: 5 }} />
          <YAxis tick={tick} tickLine={false} axisLine={false} width={35} tickCount={4} domain={['auto', 'auto']} />
          <Tooltip content={<BandTooltip />} cursor={{ stroke: color, strokeDasharray: '2 3', opacity: .55 }} />
          <Area dataKey="range" name="누적 밴드" type="stepAfter" stroke={color} strokeOpacity={.38}
            strokeWidth={1} fill={color} fillOpacity={.12} isAnimationActive={false} />
          <Line dataKey="multiple" name="연말 배수" type="linear" stroke={color} strokeWidth={2.2}
            dot={{ r: 3.3, stroke: color, fill: 'var(--color-surface)', strokeWidth: 1.8 }}
            activeDot={{ r: 4, stroke: color, fill: 'var(--color-surface)' }} isAnimationActive={false} />
          {value != null && <ReferenceDot x={x} y={value} r={5.5} fill="var(--color-surface)"
            stroke={color} strokeWidth={3} isFront />}
        </ComposedChart>
      </ResponsiveContainer> : <p className="band-empty">유효한 연말 배수가 없습니다.</p>}
    </div>
    <div className="band-range" aria-label={`${x}년까지의 관측 범위`}>
      <span>최저 <b>{multipleLabel(range?.[0] ?? null)}</b></span>
      <div className="band-track" aria-hidden="true">
        {selected.position != null && <i style={{ left: `${selected.position}%` }} />}
      </div>
      <span>최고 <b>{multipleLabel(range?.[1] ?? null)}</b></span>
    </div>
  </article>
}
