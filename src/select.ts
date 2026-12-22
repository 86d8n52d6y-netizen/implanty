import type { CSSProperties } from 'react'
import { SYSTEMS } from './data/index.ts'
import type { DrillStep, Part, Platform, Restoration, Role, Source, System, Variant } from './data/types.ts'

export const RESTORATIONS: { key: Restoration; name: string; hint: string }[] = [
  { key: 'przykrecana', name: 'Korona przykręcana', hint: 'Pojedynczy ząb na bazie tytanowej' },
  { key: 'cementowana', name: 'Korona lub most cementowany', hint: 'Łączniki standardowe i indywidualne' },
  { key: 'most', name: 'Most przykręcany, All-on-X', hint: 'Łączniki multi-unit, śruby mostu' },
  { key: 'proteza', name: 'Proteza na zaczepach', hint: 'Zaczepy i wkładki retencyjne' },
  { key: 'tymczasowa', name: 'Odbudowa tymczasowa', hint: 'Łączniki tymczasowe' },
  { key: 'gojenie', name: 'Gojenie', hint: 'Śruby zamykające i gojące' },
]

export const ROLES: { key: Role; name: string }[] = [
  { key: 'skan', name: 'Skan' },
  { key: 'lacznik', name: 'Łącznik' },
  { key: 'gojenie', name: 'Gojenie i osłona' },
  { key: 'sruba', name: 'Śruba' },
  { key: 'cylinder', name: 'Cylinder' },
  { key: 'retencja', name: 'Matryce i wkładki' },
  { key: 'lab', name: 'Laboratorium' },
  { key: 'narzedzie', name: 'Narzędzia' },
]

export const systemById = (id: string | undefined) => SYSTEMS.find((s) => s.id === id)

const fits = (v: Variant, platform: string) => v.p === undefined || v.p === platform

/** Części do odbudowy na danej platformie, każda tylko z pasującymi wariantami, w kolejności pracy. */
export function partsFor(system: System, platform: string, restoration: Restoration): Part[] {
  return ROLES.flatMap(({ key }) =>
    system.parts
      .filter((p) => p.role === key && p.for.includes(restoration))
      .map((p) => ({ ...p, variants: p.variants.filter((v) => fits(v, platform)) }))
      .filter((p) => p.variants.length > 0),
  )
}

export function drillsFor(system: System, implantKey: string, protocolKey: string): DrillStep[] | undefined {
  return system.drills[implantKey]?.[protocolKey]
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export interface Hit { system: System; part?: Part; variant?: Variant; implant?: System['implants'][number]; code: string }

/** Szuka po kodzie z opakowania; spacje, kropki, myślniki i wielkość liter nie mają znaczenia. */
export function findCode(text: string, systems = SYSTEMS): Hit[] {
  const q = norm(text)
  if (q.length < 3) return []
  const hits: Hit[] = systems.flatMap((system) => [
    ...system.parts.flatMap((part) => part.variants.flatMap((variant) => (variant.code ? [{ system, part, variant, code: variant.code }] : []))),
    ...system.implants.flatMap((implant) => implant.lengths.flatMap(([, code]) => (code ? [{ system, implant, code }] : []))),
  ])
  const rank = (h: Hit) => { const c = norm(h.code); return c === q ? 0 : c.startsWith(q) ? 1 : c.includes(q) ? 2 : 3 }
  return hits.filter((h) => rank(h) < 3).sort((a, b) => rank(a) - rank(b)).slice(0, 12)
}

export const mm = (n: number) => String(n).replace('.', ',')
export const implantName = (i: System['implants'][number]) => `Ø${mm(i.d)}${i.line ? ` ${i.line}` : ''}`
export const sourceText = (system: System, [doc, page]: Source) => `${system.docs[doc]}, s. ${page}`
export const tint = (p: Platform | undefined) => (p ? { '--pf': p.color, '--pf-ink': p.ink } as CSSProperties : undefined)
