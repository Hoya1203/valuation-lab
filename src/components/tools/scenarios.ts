// 교육용 DCF 시나리오 저장 도우미

export type ScenarioKey = 'conservative' | 'base' | 'optimistic'

export interface ScenarioAssumptions {
  growth: number   // %
  wacc: number     // %
  terminal: number // %
}

export interface ScenarioData {
  conservative: ScenarioAssumptions | null
  base: ScenarioAssumptions | null
  optimistic: ScenarioAssumptions | null
}

export const SCENARIO_LABELS: Record<ScenarioKey, string> = {
  conservative: '보수',
  base: '기본',
  optimistic: '낙관',
}

export const SCENARIO_ORDER: ScenarioKey[] = ['conservative', 'base', 'optimistic']

// 종목별 교육용 초깃값
// KB금융은 DCF 미적용이므로 제외
const DEFAULTS_BY_COMPANY: Record<string, ScenarioData> = {
  samsung: {
    conservative: { growth: 3,  wacc: 10.5, terminal: 1.5 },
    base:         { growth: 6,  wacc: 9.5,  terminal: 2.0 },
    optimistic:   { growth: 10, wacc: 8.5,  terminal: 2.5 },
  },
  hyundai: {
    conservative: { growth: 2,  wacc: 10.0, terminal: 1.5 },
    base:         { growth: 5,  wacc: 9.0,  terminal: 2.0 },
    optimistic:   { growth: 9,  wacc: 8.0,  terminal: 2.5 },
  },
  naver: {
    conservative: { growth: 5,  wacc: 11.0, terminal: 2.0 },
    base:         { growth: 10, wacc: 10.0, terminal: 2.5 },
    optimistic:   { growth: 15, wacc: 9.0,  terminal: 3.0 },
  },
  celltrion: {
    conservative: { growth: 4,  wacc: 11.5, terminal: 2.0 },
    base:         { growth: 8,  wacc: 10.5, terminal: 2.5 },
    optimistic:   { growth: 13, wacc: 9.5,  terminal: 3.0 },
  },
}

const FALLBACK_DEFAULTS: ScenarioData = {
  conservative: { growth: 3,  wacc: 10.5, terminal: 1.5 },
  base:         { growth: 6,  wacc: 9.5,  terminal: 2.0 },
  optimistic:   { growth: 10, wacc: 8.5,  terminal: 2.5 },
}

export function getDefaultScenarios(companyId: string): ScenarioData {
  return DEFAULTS_BY_COMPANY[companyId] ?? FALLBACK_DEFAULTS
}

/** preferences API에 쓸 키 — 종목별로 분리 */
export function scenarioPrefKey(companyId: string): string {
  return `dcf-scenarios-${companyId}`
}

/** 저장된 값이 올바른 ScenarioAssumptions인지 검사 */
function isValidAssumptions(v: unknown): v is ScenarioAssumptions {
  if (!v || typeof v !== 'object') return false
  const a = v as Record<string, unknown>
  return (
    typeof a.growth === 'number' && Number.isFinite(a.growth) &&
    typeof a.wacc   === 'number' && Number.isFinite(a.wacc) &&
    typeof a.terminal === 'number' && Number.isFinite(a.terminal)
  )
}

/** 저장된 JSON 값을 ScenarioData로 변환 — 부분 복원 허용 */
export function parseScenarioData(raw: unknown, companyId: string): ScenarioData {
  const defaults = getDefaultScenarios(companyId)
  if (!raw || typeof raw !== 'object') return defaults
  const r = raw as Record<string, unknown>
  return {
    conservative: isValidAssumptions(r.conservative) ? r.conservative : defaults.conservative,
    base:         isValidAssumptions(r.base)         ? r.base         : defaults.base,
    optimistic:   isValidAssumptions(r.optimistic)   ? r.optimistic   : defaults.optimistic,
  }
}
