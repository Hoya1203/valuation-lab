import sampleCompanies from './companies.json'
// 2021~2025 연결 재무 데이터(S&P Global 집계)와 연말 종가. 업종 비교군(benchmarks)은 가상 데이터입니다.
export interface FinancialYear {
  year: number;
  revenue: number;         // 억원
  operatingProfit: number; // 억원
  netIncome: number;       // 억원
  roe: number;             // %
  debtRatio: number;       // %
  eps: number;             // 원
  bps: number;             // 원
  price: number;           // 원
  shares: number;          // 주 (raw)
  fcff: number;            // 억원
  debt: number;            // 억원 (이자부채)
  cash: number;            // 억원
  depreciation: number;    // 억원
  dps: number;             // 원/주
}
export interface Company {
  id: string;
  name: string;
  code: string;
  sector: string;
  years: FinancialYear[];
}
export const companies: Company[] = sampleCompanies

export const num = (value: number, digits = 0) => Number.isFinite(value)
  ? value.toLocaleString('ko-KR', {minimumFractionDigits: digits, maximumFractionDigits: digits}) : '—'

/** Input: 억 원. Keep the sign on the entire amount, including net cash. */
export function money(value: number) {
  if (!Number.isFinite(value)) return '—'
  const amount = Math.round(Math.abs(value))
  const trillions = Math.floor(amount / 10000)
  const remainder = amount % 10000
  return (value < 0 ? '−' : '') + [
    trillions ? `${num(trillions)}조` : '', remainder || !trillions ? `${num(remainder)}억` : '',
  ].filter(Boolean).join(' ')
}

export const metricDefs = [
  {key: 'per', label: 'PER', unit: '배', description: '주가수익비율 = 기준 주가 ÷ 주당순이익(EPS)'},
  {key: 'pbr', label: 'PBR', unit: '배', description: '주가순자산비율 = 기준 주가 ÷ 주당순자산(BPS)'},
  {key: 'psr', label: 'PSR', unit: '배', description: '주가매출비율 = 시가총액 ÷ 연간 매출액'},
  {key: 'ev', label: 'EV/EBITDA', unit: '배', description: '기업가치(시가총액 + 이자부채 − 현금성자산)를 영업이익과 감가상각비의 합으로 나눈 값입니다.'},
  {key: 'yield', label: '배당수익률', unit: '%', description: '연간 주당배당금 ÷ 기준 주가 × 100'},
  {key: 'roe', label: 'ROE', unit: '%', description: '자기자본이익률입니다. 지배주주 순이익 ÷ 평균 지배주주지분 × 100 (2021년은 기말 지분 기준).'},
  {key: 'debt', label: '부채비율', unit: '%', description: '부채총계 ÷ 자기자본 × 100. 해당 연도 연결 기준입니다.'},
] as const

type Values = Record<(typeof metricDefs)[number]['key'], number | null>
const ratio = (n: number, d: number) => d > 0 && Number.isFinite(n / d) ? n / d : null
export function metrics(company: Company, y: FinancialYear): Values {
  const cap = y.price * y.shares / 1e8
  return {
    per: ratio(y.price, y.eps), pbr: ratio(y.price, y.bps), psr: ratio(cap, y.revenue),
    ev: company.id === 'kb' || company.id === 'hyundai' ? null : ratio(cap + y.debt - y.cash, y.operatingProfit + y.depreciation),
    yield: ratio(y.dps * 100, y.price), roe: y.roe, debt: y.debtRatio,
  }
}

// Independent fictional peer benchmarks, in the same units and order as metricDefs.
const benchmarks: Record<string, (number | null)[]> = {
  samsung: [20.4, 1.58, 1.62, 7.42, 2.05, 8.26, 43.5],
  hyundai: [5.82, .79, .42, 5.98, 3.83, 12.74, 182.5],
  kb: [6.21, .54, 1.38, null, 4.45, 9.62, 925],
  naver: [24.81, 3.54, 3.82, 14.18, .51, 13.06, 90.7],
  celltrion: [54.6, 5.32, 6.89, 32.46, .42, 10.72, 61.8],
}
export function peers(company: Company, year: FinancialYear) {
  const base = benchmarks[company.id]
  return ['A', 'B', 'C'].map((suffix, i) => ({
    name: `${company.sector.split('/')[0]} ${suffix}사`,
    values: Object.fromEntries(metricDefs.map(({key}, index) => {
      const value = base[index]
      const multiple = [.84, 1.04, 1.12][(i + index) % 3]
      const yearFactor = 1 + (2025 - year.year) * (index % 2 ? -.014 : .026)
      return [key, value == null ? null : Number((value * multiple * yearFactor).toFixed(2))]
    })) as Values,
  }))
}

export function dcf(y: FinancialYear, growth: number, wacc: number, terminal: number) {
  if (![growth, wacc, terminal].every(Number.isFinite) || wacc <= terminal || y.shares <= 0) return null
  const r = wacc / 100, g = terminal / 100
  let flow = y.fcff, pv = 0
  for (let t = 1; t <= 5; t++) {
    flow *= 1 + growth / 100
    pv += flow / (1 + r) ** t
  }
  const terminalPV = flow * (1 + g) / (r - g) / (1 + r) ** 5
  const value = (pv + terminalPV - y.debt + y.cash) * 1e8 / y.shares
  return Number.isFinite(value) && value >= 0 ? value : null
}

export function healthScore(company: Company, y: FinancialYear) {
  const clamp = (n: number) => Math.round(Math.max(0, Math.min(100, n)))
  const profits = company.years.filter(row => row.year <= y.year).map(row => row.operatingProfit / row.revenue)
  const mean = profits.reduce((sum, n) => sum + n, 0) / profits.length
  const deviation = Math.sqrt(profits.reduce((sum, n) => sum + (n - mean) ** 2, 0) / profits.length)
  const sector = peers(company, y)
  const avgDebt = sector.reduce((s, row) => s + (row.values.debt ?? 0), 0) / sector.length
  const components = [
    {label: '수익성', score: clamp(50 + 2.5 * y.roe)},
    {label: '이익 안정성', score: clamp(mean > 0 ? 100 - (deviation / mean) * 50 : 0)},
    {label: '재무 안정성', score: clamp(100 - 30 * y.debtRatio / avgDebt)},
  ]
  const score = clamp(components.reduce((sum, item) => sum + item.score, 0) / components.length)
  const assessment = score >= 75 ? '비교적 안정적입니다' : score >= 50 ? '보통 수준입니다' : '주의가 필요합니다'
  const summary = `${y.year}년 ROE는 ${num(y.roe, 2)}%이며 부채비율은 업종 평균보다 ${y.debtRatio <= avgDebt ? '낮습니다' : '높습니다'}. 종합 재무 건전성은 ${assessment}.`
  return {score, summary, components}
}
