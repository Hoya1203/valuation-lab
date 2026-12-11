import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import { companies, metricDefs, metrics, num, peers } from '../../data/finance'
import type { Company, FinancialYear } from '../../data/finance'
import { usePreference } from '../../lib/preferences'
import './tools.css'

type Props = { company: Company; year: FinancialYear }
type Mode = 'sector' | 'selected'
type Values = Record<string, number | null>
type Row = { id: string; name: string; detail: string; values: Values; selected?: boolean; average?: boolean }
type Sort = { key: string; direction: 'ascending' | 'descending' }

const initialIds = companies.slice(0, 3).map(company => company.id)
const modes: { value: Mode; name: string }[] = [
  { value: 'sector', name: '동종업종 비교' },
  { value: 'selected', name: '종목 다중 비교' },
]

const valueAt = (values: Values, key: string) => {
  const value = values[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function SortIcon({ direction }: { direction?: Sort['direction'] }) {
  return (
    <svg className="vt-sort-icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      {direction !== 'descending' && <path d="m3.5 5 2.5-2.5L8.5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />}
      {direction !== 'ascending' && <path d="m3.5 7 2.5 2.5L8.5 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

export function CompareView({ company, year }: Props) {
  const id = useId()
  const [mode, setMode] = useState<Mode>('sector')
  const [storedIds, setSelectedIds] = usePreference<Company['id'][]>('compare-company-ids', initialIds)
  const [sorts, setSorts] = useState<Partial<Record<Mode, Sort>>>({})
  const selectedIds = Array.isArray(storedIds) ? storedIds : initialIds
  const selectedCompanies = companies.filter(candidate => selectedIds.includes(candidate.id))
  const sort = sorts[mode]

  const sectorPeers: Row[] = mode === 'sector' ? peers(company, year).map((peer, index) => ({
    id: `peer-${index}`, name: peer.name, detail: '가상 비교기업', values: peer.values,
  })) : []
  const average: Row = {
    id: 'average', name: '업종 평균', detail: '가상 비교기업 단순평균', average: true,
    values: Object.fromEntries(metricDefs.map(({ key }) => {
      const values = sectorPeers.map(row => valueAt(row.values, key)).filter((value): value is number => value != null)
      return [key, values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null]
    })),
  }
  const rows: Row[] = mode === 'sector'
    ? [{ id: `current-${company.id}`, name: company.name, detail: '선택 종목', values: metrics(company, year), selected: true }, ...sectorPeers]
    : selectedCompanies.map(candidate => {
        const entry = candidate.years.find(item => item.year === year.year)
        return { id: `company-${candidate.id}`, name: candidate.name, detail: candidate.sector, values: entry ? metrics(candidate, entry) : {} }
      })

  const ranges = Object.fromEntries(metricDefs.map(({ key }) => {
    const values = rows.map(row => valueAt(row.values, key)).filter((value): value is number => value != null)
    return [key, values.length ? [Math.min(...values), Math.max(...values)] : [0, 0]]
  }))

  const sortedRows = !sort ? rows : [...rows].sort((a, b) => {
    const factor = sort.direction === 'ascending' ? 1 : -1
    if (sort.key === 'name') return a.name.localeCompare(b.name, 'ko') * factor
    const first = valueAt(a.values, sort.key)
    const second = valueAt(b.values, sort.key)
    if (first == null) return second == null ? 0 : 1
    if (second == null) return -1
    return (first - second) * factor
  })
  const visibleRows = mode === 'sector' ? [...sortedRows, average] : sortedRows

  function toggleSort(key: string) {
    const direction = sort?.key === key
      ? sort.direction === 'ascending' ? 'descending' : 'ascending'
      : key === 'name' ? 'ascending' : 'descending'
    setSorts({ ...sorts, [mode]: { key, direction } })
  }

  function toggleCompany(companyId: Company['id'], checked: boolean) {
    setSelectedIds(checked ? [...new Set([...selectedIds, companyId])] : selectedIds.filter(id => id !== companyId))
  }

  return (
    <div className="valuation-tools" aria-label="기업 비교">
      <section className="vt-panel" aria-labelledby={`${id}-heading`}>
        <div className="vt-panel-head vt-compare-head">
          <div>
            <h2 id={`${id}-heading`}>{mode === 'sector' ? '동종업종 비교' : '종목 다중 비교'}</h2>
            <p>{mode === 'sector' ? `${company.name} · ${company.sector} · ` : ''}{year.year}년 기준 · 교육용 샘플 데이터</p>
          </div>
          <div className="vt-segment vt-no-print" role="group" aria-label="비교 방식">
            {modes.map(item => (
              <button key={item.value} type="button" aria-pressed={mode === item.value} onClick={() => setMode(item.value)}>{item.name}</button>
            ))}
          </div>
        </div>

        {mode === 'selected' && (
          <fieldset className="vt-selection vt-no-print">
            <legend>비교할 종목 선택</legend>
            <div className="vt-selection-row">
              <div className="vt-choices">
                {companies.map(candidate => (
                  <label className="vt-choice" key={candidate.id}>
                    <input type="checkbox" checked={selectedIds.includes(candidate.id)} onChange={event => toggleCompany(candidate.id, event.currentTarget.checked)} />
                    <span>{candidate.name}</span>
                  </label>
                ))}
              </div>
              <div className="vt-choice-actions">
                <button type="button" className="vt-quiet" disabled={selectedCompanies.length === companies.length} onClick={() => setSelectedIds(companies.map(candidate => candidate.id))}>전체 선택</button>
                <button type="button" className="vt-quiet" disabled={!selectedCompanies.length} onClick={() => setSelectedIds([])}>선택 해제</button>
              </div>
            </div>
          </fieldset>
        )}

        {visibleRows.length ? (
          <>
            <div className="vt-compare-meta">
              <p>{mode === 'sector' ? `선택 종목 1개 · 가상 비교기업 ${sectorPeers.length}개` : `선택 종목 ${selectedCompanies.length}개`}</p>
              <div className="vt-scale" aria-label="열별 값의 상대 크기: 낮음부터 높음까지">
                낮음 <span className="vt-scale-ramp" aria-hidden="true"><i /><i /><i /><i /></span> 높음
              </div>
            </div>
            <div className="vt-table-wrap" role="region" aria-labelledby={`${id}-heading`} tabIndex={0}>
              <table className="vt-table vt-compare" data-export="compare">
                <caption className="vt-sr-only">{year.year}년 {mode === 'sector' ? `${company.name} 동종업종 비교` : '종목 다중 비교'} · 교육용 샘플 데이터</caption>
                <thead>
                  <tr>
                    <th scope="col" aria-sort={sort?.key === 'name' ? sort.direction : undefined}>
                      <button type="button" className="vt-sort" onClick={() => toggleSort('name')}>기업<SortIcon direction={sort?.key === 'name' ? sort.direction : undefined} /></button>
                    </th>
                    {metricDefs.map(metric => (
                      <th scope="col" key={metric.key} aria-sort={sort?.key === metric.key ? sort.direction : undefined}>
                        <button type="button" className="vt-sort" title={metric.description} onClick={() => toggleSort(metric.key)}>
                          <span>{metric.label} <small>({metric.unit})</small></span>
                          <SortIcon direction={sort?.key === metric.key ? sort.direction : undefined} />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map(row => (
                    <tr key={row.id} className={row.average ? 'vt-average-row' : row.selected ? 'vt-selected-row' : undefined}>
                      <th scope="row"><span>{row.name}</span><small>{row.detail}</small></th>
                      {metricDefs.map(metric => {
                        const value = valueAt(row.values, metric.key)
                        const [low, high] = ranges[metric.key]
                        const tint = row.average || value == null ? 0 : high === low ? 6 : 2 + (value - low) / (high - low) * 16
                        return (
                          <td key={metric.key} className={value == null ? 'vt-missing' : undefined} style={{ '--vt-cell-tint': `${tint}%` } as CSSProperties}>
                            {value == null ? '해당 없음' : num(value, 2)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="vt-panel-foot"><span className="vt-no-print">열 제목을 누르면 정렬됩니다. </span>색상은 열 안에서 값의 크기를 비교하며, 높고 낮음이 좋고 나쁨을 뜻하지는 않습니다.</p>
          </>
        ) : (
          <div className="vt-empty"><strong>선택한 종목이 없습니다.</strong><p>위 목록에서 비교할 기업을 선택하세요.</p></div>
        )}
        {visibleRows.length > 0 && <div className="vt-compare-note">
          {mode === 'sector' && <p>업종 평균은 선택 종목을 제외한 가상 비교기업의 유효값 단순평균입니다.</p>}
          <p>금융업에는 EV/EBITDA를 적용하지 않습니다. ‘해당 없음’은 자료가 없거나 산식이 적용되지 않는 값입니다.</p>
        </div>}
      </section>
    </div>
  )
}
