import { useEffect, useState } from 'react'
import { companies } from './data/finance'
import { usePreference } from './lib/preferences'
import { exportTable } from './lib/export'
import { Header, PageTitle } from './components/Navigation'
import type { View } from './components/Navigation'
import { CompanyBanner } from './components/CompanyBanner'
import { MetricStrip } from './components/MetricStrip'
import { TrendCharts } from './components/TrendCharts'
import { ValuationBands } from './components/ValuationBands'
import { Statement, HealthPanel } from './components/Statement'
import { InfoDialog } from './components/InfoDialog'
import { DcfView } from './components/tools/DcfView'
import { CompareView } from './components/tools/CompareView'
import { Icon } from './components/Icon'
import './styles/layout.css'
import './styles/overview.css'
import './styles/responsive.css'
export default function App() {
  const [view,setView] = useState<View>('overview')
  const [id,setId] = usePreference('current-company',companies[0].id)
  const [period,setPeriod] = usePreference('current-year',2025)
  const [dark,setDark] = usePreference('dark-mode',false)
  const [dialog,setDialog] = useState<{title:string;body:string}|null>(null)
  const [toast,setToast] = useState('')
  const company = companies.find(c=>c.id===id)||companies[0]
  const year = company.years.find(y=>y.year===period)||company.years[company.years.length-1]
  const info = (title:string,body:string) => setDialog({title,body})
  const help = () => info('데이터 이용 안내',
    '재무 수치는 S&P Global 집계(StockAnalysis.com) 연결 기준이며, 연말 주가는 네이버증권 종가(수정주가)입니다. 업종 비교군은 가상 데이터입니다. 학습용 정리본으로, 투자 판단의 근거가 아닙니다.\n\n'+
    '분석 범위: 삼성전자 · 현대차 · KB금융 · 네이버 · 셀트리온의 2021~2025년 연간 재무 데이터입니다. 기준 연도를 변경하면 지표, 기업 비교 및 DCF 기준값이 함께 바뀝니다.\n\n'+
    '시가총액은 연말 종가 × 발행주식수(삼성전자·현대차는 우선주 포함)로 단순 계산한 값입니다. 셀트리온 주당 수치는 이후 무상증자 조정을 되돌려 실제 종가와 맞췄습니다.\n\n'+
    '업종 평균: 선택한 회사를 제외한 가상 동종기업 3개의 유효값을 단순평균합니다. 금액 단위는 1조 원 = 10,000억 원입니다.\n\n'+
    '기준 주가는 선택 연도 마지막 거래일 종가이며, DCF 결과는 입력한 가정에 따른 추정치입니다. DCF의 현금흐름은 영업활동현금흐름에서 설비투자를 뺀 FCF로 단순화했습니다.')
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark])
  useEffect(()=>{document.title=`${{overview:'재무 대시보드',dcf:'DCF 계산기',compare:'기업 비교'}[view]} | 밸류에이션 랩`},[view])
  useEffect(()=>{
    const error=()=>setToast('설정을 저장하지 못했어요. 현재 화면의 분석은 계속할 수 있습니다.')
    window.addEventListener('preference-save-error',error)
    return ()=>window.removeEventListener('preference-save-error',error)
  },[])
  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),3200);return ()=>clearTimeout(t)}},[toast])
  const changeView = (v:View) => {setView(v);window.scrollTo({top:0,behavior:'instant'})}
  const save = () => {
    const done=exportTable(company.name,year.year,{overview:'재무제표',dcf:'DCF 민감도',compare:'기업 비교'}[view])
    setToast(done?'현재 표를 CSV 파일로 내보냈습니다.':'내보낼 표가 없습니다. 종목을 선택해 주세요.')
  }
  return <><Header view={view} onView={changeView} dark={dark} onTheme={()=>setDark(!dark)} onHelp={help}/>
    <main className="workspace"><PageTitle view={view} company={company} year={year}
      onYear={setPeriod} onExport={save} onPrint={()=>window.print()}/>
      <CompanyBanner company={company} year={year} onCompany={setId}/>
      {view==='overview'?<>
        <MetricStrip company={company} year={year} onInfo={info}/>
        <ValuationBands company={company} year={year} dark={dark}/>
        <TrendCharts company={company} year={year} dark={dark}/>
        <Statement company={company} year={year}/><HealthPanel company={company} year={year} onInfo={info}/>
      </>:view==='dcf'?<DcfView key={company.id} company={company} year={year}/>
        :<CompareView company={company} year={year}/>}
      <footer className="app-footer"><span><Icon name="flask" size={15}/>밸류에이션 랩</span>
        <span>학습용 정리 데이터 <i/> 2021–2025 연간 재무 데이터</span></footer>
    </main>
    {dialog&&<InfoDialog {...dialog} onClose={()=>setDialog(null)}/>}
    {toast&&<div className="toast" role="status"><Icon name="info" size={16}/>{toast}</div>}
  </>
}
