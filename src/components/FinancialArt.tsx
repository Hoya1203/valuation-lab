const iso = (x:number,y:number,z:number) => `${x},${y-z}`
function Column({x,y,h}: {x:number;y:number;h:number}) {
  const w = 22, d = 12
  const a = (dx:number,dy:number,z:number) => iso(x+dx,y+dy,z)
  return <g strokeLinejoin="round" strokeWidth=".8">
    <polygon points={[a(-w,-d,0),a(0,0,0),a(0,0,h),a(-w,-d,h)].join(' ')}
      fill="url(#block-front)" stroke="#729fec"/>
    <polygon points={[a(0,0,0),a(w,-d,0),a(w,-d,h),a(0,0,h)].join(' ')}
      fill="url(#block-side)" stroke="#6e98da"/>
    <polygon points={[a(0,0,h),a(w,-d,h),a(0,-2*d,h),a(-w,-d,h)].join(' ')}
      fill="url(#block-top)" stroke="#accdfc"/>
    <line x1={x-3} y1={y-h-1.6} x2={x-3} y2={y-1.6} stroke="#9bc6fc" opacity=".4"/>
  </g>
}
export function FinancialArt() {
  return <svg className="financial-art" viewBox="0 0 340 150" aria-hidden="true">
    <defs>
      <linearGradient id="block-front" x1="0" y1="0" x2=".8" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#598cec" stopOpacity=".89"/><stop offset="1" stopColor="#264c94"/>
      </linearGradient>
      <linearGradient id="block-side" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#385fa9"/><stop offset="1" stopColor="#1e3666"/>
      </linearGradient>
      <linearGradient id="block-top" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#a9ccfa"/><stop offset="1" stopColor="#6b9ae8"/>
      </linearGradient>
      <pattern id="dot-grid" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".65" fill="#8eb8fb" opacity=".45"/>
      </pattern>
    </defs>
    <rect width="340" height="150" fill="url(#dot-grid)"/>
    <g stroke="#85acf0" strokeWidth=".7" opacity=".24">
      {Array.from({length:14},(_,i)=><path key={'a'+i} d={`M${-90+i*22},100 l185,101`}/>)}
      {Array.from({length:12},(_,i)=><path key={'b'+i} d={`M${24+i*22},150 l185,-101`}/>)}
    </g>
    <g fill="none" stroke="#6894d8" opacity=".56" strokeWidth=".8">
      <path d="m28 116 34-18 44 24 45-25 M186 122l51-28 36 20 35-19"/>
      <path d="m105 51 25-14 25 14 36-20 M203 44l46-25 33 18" strokeDasharray="3 3"/>
      <circle cx="27" cy="116" r="2.5"/><circle cx="307" cy="95" r="2.5"/>
      <circle cx="105" cy="51" r="2"/><circle cx="282" cy="37" r="2"/>
    </g>
    <Column x={99} y={129} h={19}/><Column x={134} y={123} h={34}/>
    <Column x={169} y={117} h={48}/><Column x={204} y={111} h={68}/>
    <g stroke="#a5caff" strokeWidth="1.2" opacity=".75"><path d="M74 69h6m-3-3v6M255 55h6m-3-3v6"/></g>
    <g fill="#c0dcff"><circle cx="249" cy="19" r="1.7"/><circle cx="62" cy="98" r="1.6"/></g>
  </svg>
}
