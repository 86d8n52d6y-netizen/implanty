import { expect, test } from 'vitest'
import { pack } from '../scripts/pack.ts'
import { SYSTEMS } from './data/index.ts'
import { decrypt, normalize } from './photos.ts'
import { drillsFor, findCode, partsFor, RESTORATIONS } from './select.ts'

const platformFor = (sys: string, d: number) => SYSTEMS.find((s) => s.id === sys)!.implants.filter((i) => i.d === d && !i.line).map((i) => i.platform)
/** Ostatnia liczba w nazwie wiertła to jego średnica: „Krótkie, kość miękka 2,4/3,3” → 3.3 */
const drillD = (name: string) => Number(name.match(/[\d,]+(?=\D*$)/)![0].replace(',', '.'))

test('TPC: platforma dla każdej średnicy, Ø3,8 w obu', () => {
  expect(platformFor('tpc', 3.3)).toEqual(['Narrow'])
  expect(platformFor('tpc', 3.8)).toEqual(['Narrow', 'Regular'])
  for (const d of [4.2, 4.6, 5.2]) expect(platformFor('tpc', d)).toEqual(['Regular'])
})

test('EV: Ø5,4 to L, nie XL; Ø3,0 to XS', () => {
  expect([3, 3.6, 4.2, 4.8, 5.4].flatMap((d) => platformFor('ev', d))).toEqual(['XS', 'S', 'M', 'L', 'L'])
})

test.each(SYSTEMS)('$id: każda odbudowa na każdej platformie ma komplet albo jawny brak', (s) => {
  for (const p of s.platforms) for (const r of RESTORATIONS) {
    const parts = partsFor(s, p.key, r.key)
    const gap = s.gaps?.some((g) => g.platform === p.key && g.restoration === r.key)
    const main = r.key === 'gojenie' ? 'gojenie' : 'lacznik'
    expect(gap || parts.some((x) => x.role === main && x.torque), `${p.key} ${r.key}`).toBe(true)
    for (const x of parts) for (const v of x.variants) expect(v.p ?? p.key).toBe(p.key)
  }
})

test.each(SYSTEMS)('$id: źródło, platformy, unikalne id i kody', (s) => {
  const keys = s.platforms.map((p) => p.key)
  expect(new Set(s.parts.map((p) => p.id)).size).toBe(s.parts.length)
  const codes = [...s.parts.flatMap((p) => p.variants.map((v) => v.code)), ...s.implants.flatMap((i) => i.lengths.flatMap(([, ...c]) => c))].filter(Boolean)
  expect(codes.filter((c, i) => codes.indexOf(c) !== i)).toEqual([])
  for (const src of [...s.parts, ...s.insertion, ...s.cautions].map((x) => x.src).concat([s.drillSrc], s.parts.flatMap((p) => (p.torque?.src ? [p.torque.src] : [])))) {
    expect(s.docs[src[0]]).toBeTruthy()
    expect(src[1]).toBeGreaterThan(0)
  }
  for (const p of s.parts) for (const v of p.variants) if (v.p) expect(keys).toContain(v.p)
  for (const i of s.implants) expect(keys).toContain(i.platform)
})

test.each(SYSTEMS)('$id: wiertła rosną i nie przekraczają średnicy implantu', (s) => {
  for (const i of s.implants.filter((x) => x.lengths.length > 0)) {
    const protocols = s.protocols.filter((p) => drillsFor(s, i.key, p.key))
    expect(protocols.length, i.key).toBeGreaterThan(0)
    for (const p of protocols) {
      const ds = drillsFor(s, i.key, p.key)!.filter((x) => /\d/.test(x.name)).map((x) => drillD(x.name))
      expect([...ds].sort((a, b) => a - b), `${i.key} ${p.key}`).toEqual(ds)
      expect(ds.at(-1)!).toBeLessThanOrEqual(i.d)
    }
  }
})

test('TPC: sekwencja dla Ø4,2 dokładnie jak w instrukcji (s. 22 PDF)', () => {
  const codes = (k: string) => drillsFor(SYSTEMS[0], '42', k)!.map((s) => s.code)
  expect(codes('gesta')).toEqual(['TSD2020PD', 'TSD2032SB', 'TSD2037DB'])
  expect(codes('pelny')).toEqual(['TSD2020PD', 'TSD2025DB', 'TSD2028DB', 'TSD2032DB', 'TSD2037DB'])
})

test('EV: sekwencje dokładnie jak w tabelach (instrukcja chirurgiczna, s. 14 i 15 PDF)', () => {
  const nums = (key: string, p: string) => drillsFor(SYSTEMS[1], key, p)!.map((s) => s.name.match(/iertło (\d)/)?.[1] ?? s.name[0]).join('')
  expect(['36', '42', '48', '54'].map((k) => nums(k, 'zalecany'))).toEqual(['P134', 'P1345', 'P1356', 'P13567'])
  expect(['36', '42', '48', '54'].map((k) => nums(k, 'bardzo-miekka'))).toEqual(['P124', 'P135', 'P1346', 'P1357'])
  expect(['36', '42', '48', '54'].map((k) => nums(k, 'bardzo-gesta'))).toEqual(['P134G', 'P1345G', 'P1356G', 'P13567G'])
})

test('Neodent: sekwencje dokładnie jak w tabeli (podręcznik chirurgiczny, s. 28 PDF)', () => {
  const seq = (key: string, p: string) => drillsFor(SYSTEMS[2], key, p)?.map((s) => `${s.code!.slice(4)}${s.optional ? '*' : ''}`).join(' ')
  expect(['35', '375', '40', '43', '50', '60', '70'].map((k) => seq(k, 'gesta'))).toEqual([
    '170* 425 578 513', '170* 425 561 579 514', '170* 425 561 564 580 515', '170* 425 561 564 567 581 516', '170* 425 561 564 567* 570 582 517', undefined, undefined,
  ])
  expect(['35', '375', '40', '43', '50', '60', '70'].map((k) => seq(k, 'miekka'))).toEqual([
    '170* 425 561', '170* 425 561 564*', '170* 425 561 567*', '170* 425 561 564 570*', '170* 425 561 570 573*', '170* 425 561 564 570 573 576', '170* 425 561 570 573 576 577*',
  ])
})

test.each(SYSTEMS)('$id: każda część zakładana w ustach mówi, jak ją dokręcić', (s) => {
  expect(s.parts.filter((p) => !['lab', 'narzedzie', 'retencja'].includes(p.role) && !p.torque).map((p) => p.id)).toEqual([])
})

test('scanbody: moment dokładnie jak w dokumentach producentów', () => {
  const scan = SYSTEMS.flatMap((s) => s.parts).filter((p) => p.role === 'skan').map((p) => [p.id, p.torque!.ncm ?? (p.torque!.hand ? 'ręcznie' : 'bez śruby')])
  expect(Object.fromEntries(scan)).toEqual({
    'tpc-scanbody': '10–15', 'tpc-scanpost': '10–15', 'tpc-mu-scanbody': '15', 'tpc-loc-scanbody': 'bez śruby',
    'ev-ioflo': 'ręcznie', 'ev-ioflos': 'ręcznie', 'ev-ioflos-mb': 'ręcznie',
    'neo-scan': 'ręcznie', 'neo-scan-mini': 'ręcznie', 'neo-scan-micro': 'ręcznie', 'neo-scan-abut': 'ręcznie', 'neo-scan-uni': 'bez śruby', 'neo-scan-od': 'bez śruby',
  })
})

test('Neodent: prosty Mini Conical 32, kątowy 20 Ncm, inne śrubokręty', () => {
  const [straight, angled] = ['neo-mini', 'neo-mini-angled'].map((id) => SYSTEMS[2].parts.find((p) => p.id === id)!.torque!)
  expect([straight.ncm, angled.ncm]).toEqual(['32', '20'])
  expect(straight.driver).not.toBe(angled.driver)
})

test('szukanie po kodzie: małe litery, spacje, myślniki', () => {
  expect(findCode('crte2s')[0]).toMatchObject({ code: 'CRTE2S', variant: { p: 'Regular', gh: 2 } })
  expect(findCode('02748 cb')[0].code).toBe('02748-CB')
  expect(findCode('CTA3810R')[0].implant?.platform).toBe('Regular')
  expect(findCode('109943')[0].implant?.key).toBe('35')
  expect(findCode('cr')).toEqual([])
  expect(findCode('zzzzz')).toEqual([])
})

test('zdjęcia: dobre hasło otwiera, złe nie', async () => {
  expect(normalize(' ABcd2345 ef')).toBe('abcd-2345-ef')
  const bin = await pack({ a: Buffer.from('ABC'), ż: Buffer.from('dé') }, 'dobre')
  const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) as ArrayBuffer
  const files = await Promise.all(Object.entries(await decrypt(buf, 'dobre')).map(async ([id, file]) => [id, await file.text()]))
  expect(files).toEqual([['a', 'ABC'], ['ż', 'dé']])
  await expect(decrypt(buf, 'zle')).rejects.toThrow()
})
