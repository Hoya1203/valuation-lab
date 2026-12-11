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
  const [period,setPeriod] = usePreference('current-year',2024)
  const [dark,setDark] = usePreference('dark-mode',false)
  const [dialog,setDialog] = useState<{title:string;body:string}|null>(null)
  const [toast,setToast] = useState('')
  const company = companies.find(c=>c.id===id)||companies[0]
  const year = company.years.find(y=>y.year===period)||company.years[company.years.length-1]
  const info = (title:string,body:string) => setDialog({title,body})
  const help = () => info('데이터 이용 안내',
    '이 대시보드의 모든 수치는 교육용 샘플 데이터입니다. 실제 공시 재무제표나 실시간 주가가 아닙니다.\n\n'+
    '분석 범위: 삼성전자 · 현대차 · KB금융 · 네이버 · 셀트리온의 2020~2024년 연간 재무 데이터입니다. 기준 연도를 변경하면 지표, 기업 비교 및 DCF 기준값이 함께 바뀝니다.\n\n'+
    '업종 평균: 선택한 회사를 제외한 가상 동종기업 3개의 유효값을 단순평균합니다. 금액 단위는 1조 원 = 10,000억 원입니다.\n\n'+
    '기준 주가는 선택 연도의 샘플 가격이며, DCF 결과는 입력한 가정에 따른 추정치입니다.')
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
        <span>교육용 샘플 데이터 <i/> 2020–2024 연간 재무 데이터</span></footer>
    </main>
    {dialog&&<InfoDialog {...dialog} onClose={()=>setDialog(null)}/>}
    {toast&&<div className="toast" role="status"><Icon name="info" size={16}/>{toast}</div>}
  </>
}
