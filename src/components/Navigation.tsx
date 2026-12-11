import type { Company, FinancialYear } from '../data/finance'
import type { IconName } from './Icon'
import { Icon } from './Icon'

export type View = 'overview' | 'dcf' | 'compare'
const screens: { id: View; title: string; icon: IconName }[] = [
  { id: 'overview', title: '재무 개요', icon: 'grid' },
  { id: 'dcf', title: 'DCF 계산기', icon: 'calc' },
  { id: 'compare', title: '기업 비교', icon: 'compare' },
]
export function Header({ view, onView, dark, onTheme, onHelp }: {
  view: View; onView: (v:View) => void; dark:boolean; onTheme:()=>void; onHelp:()=>void
}) {
  return <header className="app-header"><div className="header-inner">
    <button className="brand" onClick={() => onView('overview')} aria-label="밸류에이션 랩 홈">
      <span className="brand-mark"><Icon name="flask" size={23}/></span><span>밸류에이션 랩</span>
    </button>
    <nav className="main-nav" aria-label="분석 화면">
      {screens.map(s => <button key={s.id} onClick={() => onView(s.id)}
        className={view === s.id ? 'nav-active' : ''} aria-current={view === s.id ? 'page' : undefined}>
        <Icon name={s.icon} size={16}/>{s.title}</button>)}
    </nav>
    <div className="header-actions"><span className="sample-label"><i/>교육용 샘플 데이터</span>
      <span className="header-line"/>
      <button className="header-icon" title={dark ? '라이트 모드' : '다크 모드'}
        aria-label={dark ? '라이트 모드로 전환' : '다크 모드로 전환'} onClick={onTheme}>
        <Icon name={dark ? 'sun' : 'moon'} size={18}/></button>
      <button className="header-icon help-button" onClick={onHelp} aria-label="데이터 이용 안내" title="데이터 이용 안내">
        <Icon name="help" size={18}/></button>
    </div>
  </div></header>
}
const headings = {
  overview: ['FINANCIAL OVERVIEW', '재무 대시보드', '기업의 재무 성과와 밸류에이션을 한눈에 살펴보세요.'],
  dcf: ['DISCOUNTED CASH FLOW', 'DCF 적정주가 계산기', '미래 현금흐름과 할인율 가정에 따른 기업의 내재가치를 분석하세요.'],
  compare: ['COMPANY COMPARISON', '기업 비교 분석', '동종업종과 관심 기업의 핵심 재무지표를 나란히 비교하세요.'],
}
export function PageTitle({ view,company,year,onYear,onExport,onPrint }: {
  view:View;company:Company;year:FinancialYear;onYear:(v:number)=>void;onExport:()=>void;onPrint:()=>void
}) {
  const [label,title,subtitle] = headings[view]
  return <div className="page-title"><div>
    <div className="eyebrow"><i/>{label}</div><h1>{title}</h1><p>{subtitle}</p>
  </div><div className="page-actions no-print">
    <label className="year-control"><Icon name="calendar" size={15}/>
      <select aria-label="기준 연도" value={year.year} onChange={e => onYear(Number(e.target.value))}>
        {[...company.years].reverse().map(y=><option key={y.year} value={y.year}>{y.year}년 기준</option>)}
      </select><Icon name="down" size={13}/></label>
    <span className="action-divider"/>
    <button className="control" onClick={onPrint}><Icon name="print" size={15}/>인쇄</button>
    <button className="control export-button" onClick={onExport}><Icon name="download" size={15}/>CSV 내보내기</button>
  </div></div>
}
