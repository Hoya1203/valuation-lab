export function exportTable(company:string,year:number,title:string):boolean {
  const table = document.querySelector<HTMLTableElement>('main table[data-export]')
  if (!table) return false
  const quote = (s:string) => `"${s.replace(/"/g,'""')}"`
  const lines = [
    ['밸류에이션 랩',title,'학습용 정리 데이터'],
    ['분석 종목',company,'기준 연도',String(year)],
    ...Array.from(table.rows, row=>Array.from(row.cells, cell=>cell.innerText.replace(/\s*\n\s*/g,' ').trim())),
  ]
  const csv='\uFEFF'+lines.map(r=>r.map(quote).join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}))
  const a=document.createElement('a')
  a.href=url
  a.download=`밸류에이션랩_${company}_${year}_${title}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
  return true
}
