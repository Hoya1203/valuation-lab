import { companies, money, num } from '../data/finance'
import type { Company, FinancialYear } from '../data/finance'
import { Icon } from './Icon'
import { FinancialArt } from './FinancialArt'

export function CompanyBanner({company,year,onCompany}: {
  company:Company;year:FinancialYear;onCompany:(id:string)=>void
}) {
  const cap = year.price * year.shares / 1e8
  return <section className="company-banner" aria-label="분석 대상 기업">
    <div className="company-identity"><div className="banner-eyebrow">COMPANY PROFILE</div>
      <div className="company-select"><span>{company.name}</span><span className="select-arrow"><Icon name="down" size={16}/></span>
        <select aria-label="분석 종목" value={company.id} onChange={e => onCompany(e.target.value)}>
          {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select></div>
      <div className="company-meta"><span className="code-label">{company.code}</span><b>KOSPI</b><i/>{company.sector}</div>
    </div>
    <div className="quote-block"><span className="quote-label">기준 주가</span>
      <div className="quote-number">{num(year.price)}<small>원</small></div>
      <span className="quote-note">{year.year}.12.31 기준</span>
    </div>
    <div className="quote-block cap-block"><span className="quote-label">시가총액</span>
      <div className="quote-number">{num(cap/10000, 1)}<small>조 원</small></div>
      <span className="quote-note">{num(Math.round(cap))}억 원</span>
    </div>
    <FinancialArt/>
  </section>
}
