export type Restoration = 'przykrecana' | 'cementowana' | 'most' | 'proteza' | 'tymczasowa' | 'gojenie'
export type Role = 'skan' | 'gojenie' | 'lacznik' | 'sruba' | 'cylinder' | 'retencja' | 'lab' | 'narzedzie'


/** Jeden wiersz tabeli w katalogu. Brak `p` = pasuje do każdej platformy systemu. */
export interface Variant {
  code?: string
  p?: string
  kind?: string
  d?: number
  gh?: number
  angle?: number
  post?: number
}

/** [klucz dokumentu, numer strony w pliku PDF] */
export type Source = readonly [doc: string, page: number]

/**
 * Moment dokładnie tak, jak podaje producent. `hand` = dokręcanie ręczne, `src` = gdy moment jest w innym miejscu niż kody.
 * Bez `ncm`: producent nie podaje liczby (`hand`) albo część się nakłada, bez śruby (bez `hand`).
 */
export interface Torque { ncm?: string; hand?: boolean; driver: string; src?: Source }

export interface Part {
  id: string
  role: Role
  for: Restoration[]
  name: string
  orig: string
  photo?: string
  torque?: Torque
  notes?: string[]
  warn?: string
  src: Source
  variants: Variant[]
}

export interface Implant {
  key: string
  d: number
  /** Zamiast średnicy, gdy części pasują do każdej (system z jedną platformą). */
  name?: string
  platform: string
  line?: string
  photo?: string
  /** `alt` = ten sam implant z inną powierzchnią */
  lengths: [mm: number, code?: string, alt?: string][]
  notes?: string[]
  warn?: string
  /** Gdy ta linia implantów ma w instrukcji własną sekwencję. */
  drills?: { note: string; src: Source }
}

export interface DrillStep {
  name: string
  code?: string
  /** Drugi kod tego samego kroku, np. wersja długa. */
  alt?: string
  rpm: string
  optional?: boolean
  note?: string
  photo?: string
}

export interface Protocol { key: string; name: string; hint: string }

export interface Platform { key: string; color: string; ink: string; hint: string }

export interface System {
  id: string
  name: string
  maker: string
  photo?: string
  docs: Record<string, string>
  platforms: Platform[]
  sizeNote?: string
  implants: Implant[]
  parts: Part[]
  /** Kiedy producent czegoś nie oferuje, mówimy to wprost zamiast pokazywać pustą listę. */
  gaps?: { platform: string; restoration: Restoration; text: string }[]
  protocols: Protocol[]
  /** implant.key → protocol.key → kroki; brak wpisu = protokół nie dotyczy tego implantu */
  drills: Record<string, Record<string, DrillStep[]>>
  drillNote: string
  drillSrc: Source
  /** Strony z tabelami kodów, dla scripts/check-codes.mjs */
  implantSrc: Source
  drillCodeSrc: Source
  insertion: { label: string; value: string; note?: string; platform?: string; src: Source }[]
  cautions: { text: string; src: Source }[]
  /** Data zatwierdzenia tabeli kontrolnej przez użytkownika; null = baner „do weryfikacji”. */
  verified: string | null
}

/** Skrócony zapis tabeli: rows('Narrow', ['gh', 'post'], [['CNTE0S', 0.8, 4.7], …]) */
export function rows(p: string | undefined, keys: (keyof Variant)[], data: (string | number)[][]): Variant[] {
  return data.map(([code, ...rest]) => Object.assign({ code, p }, Object.fromEntries(keys.map((k, i) => [k, rest[i]]))) as Variant)
}
