import type { CSSProperties } from 'react'

const paths = {
  flask: 'M9 3h6 M10 3v6L4.2 18.4A1.7 1.7 0 0 0 5.7 21h12.6a1.7 1.7 0 0 0 1.5-2.6L14 9V3 M7.2 15h9.6 M10 17.8h.01 M14 18.5h.01',
  home: 'm3 10 9-7 9 7 M5 9v11h5v-6h4v6h5V9',
  down: 'm7 10 5 5 5-5', right: 'm9 6 6 6-6 6',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M5 19l1.5-1.5 M17.5 6.5 19 5',
  moon: 'M20.5 14A8.6 8.6 0 0 1 10 3.5 8.7 8.7 0 1 0 20.5 14Z',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  calc: 'M5 3h14v18H5z M8 7h8 M8 11h1 M14 11h1 M8 15h1 M14 15h1 M8 18h1 M14 18h1',
  compare: 'M4 20V10h4v10z M10 20V4h4v16z M16 20v-9h4v9z',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 16v4h16v-4',
  print: 'M7 8V3h10v5 M6 17H3V9h18v8h-3 M7 14h10v7H7z M17 11h1',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 11v6 M12 7.5h.01',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M9 9a3 3 0 1 1 4.4 2.7c-1.3.7-1.4 1.4-1.4 2.5 M12 17h.01',
  book: 'M3 5c3-1 6-.5 9 1 3-1.5 6-2 9-1v14c-3-1-6-.5-9 1-3-1.5-6-2-9-1z M12 6v14',
  building: 'M4 21V7l12-4v18 M16 9h4v12 M2 21h20 M8 9h1 M12 8h1 M8 13h1 M12 12h1 M8 17h1 M12 16h1',
  calendar: 'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18',
  shield: 'm12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5z M8 12l3 3 5-6',
  arrow: 'm4 16 6-6 4 4 7-9 M16 5h5v5',
  layers: 'm12 3 10 5-10 5L2 8z M3 12l9 5 9-5 M3 16l9 5 9-5',
  close: 'm6 6 12 12 M18 6 6 18', check: 'm4 12 5 5L20 6',
  settings: 'M3 7h5m5 0h8 M3 17h10m5 0h3 M8 4h5v6H8z M13 14h5v6h-5z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l4 2',
  database: 'M20 6c0 4-16 4-16 0s16-4 16 0z M4 6v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0',
  table: 'M3 4h18v16H3z M3 10h18 M10 10v10',
}
export type IconName = keyof typeof paths
export function Icon({ name, size = 18, style }: {name: IconName; size?: number; style?: CSSProperties}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d={paths[name]} />
  </svg>
}
