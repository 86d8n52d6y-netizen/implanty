// Tylko lokalnie na Macu (PDF-y nie są w repo): czy każdy kod z danych istnieje w dokumencie, i na której stronie.
// Użycie: node scripts/check-codes.mjs "<folder z PDF-ami>"
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { promisify } from 'node:util'
import { SYSTEMS } from '../src/data/index.ts'

const dir = process.argv[2]
const FILES = {
  tpc: { prot: 'BioHorizons_TPC_Prosthetic_Catalog.pdf', chir: 'BioHorizons_TPC_Surgical_Manual_Catalog.pdf', pro: 'BioHorizons_Prosthetic_Solutions_2026.pdf', loc: 'LOCATOR_scanbody_instrukcja.pdf' },
  ev: { kat: 'EV_Prosthetics_Catalog.pdf', pod: 'EV_Prosthetics_Manual.pdf', chir: 'PrimeTaper_Surgical_Manual_Catalog.pdf', flo: 'Atlantis_IO_FLO_instrukcja_PL.pdf', flos: 'Atlantis_IO_FLO-S_instrukcja_PL.pdf', tab: 'Atlantis_FLO-S_tabela_zgodnosci_2023.pdf' },
  neo: { kat: 'Neodent_katalog_UE_2022.pdf', pod: 'Neodent_GM_Prosthetics_Manual.pdf', chir: 'Neodent_GM_Surgical_Manual.pdf', tin: 'Neodent_ulotka_TiN_2025.pdf', usa: 'Neodent_katalog_USA_2026.pdf' },
}
const JXA = `ObjC.import('PDFKit');function run(a){const d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));const o=[];for(let i=0;i<d.pageCount;i++)o.push(ObjC.unwrap(d.pageAtIndex(i).string));return JSON.stringify(o)}`
let bad = 0, n = 0, badM = 0, m = 0
for (const s of SYSTEMS) {
  const pages = Object.fromEntries(await Promise.all(Object.entries(FILES[s.id]).map(async ([k, f]) => {
    if (!existsSync(`${dir}/${f}`)) throw new Error(`Brak pliku: ${dir}/${f}`)
    return [k, JSON.parse((await promisify(execFile)('osascript', ['-l', 'JavaScript', '-e', JXA, `${dir}/${f}`], { maxBuffer: 1e8 })).stdout)]
  })))
  const has = (text, code) => new RegExp(`(^|[^A-Za-z0-9-])${code.replace(/[.]/g, '\\$&')}(?![A-Za-z0-9])`).test(text)
  const check = (code, [doc, page], what) => {
    n++
    if (has(pages[doc][page - 1] ?? '', code)) return
    const found = pages[doc].flatMap((t, i) => (has(t, code) ? [i + 1] : []))
    if (found.length === 0) { bad++; console.log(`BRAK  ${s.id} ${code} (${what})`) } else console.log(`strona ${found.join(', ')} zamiast ${page}: ${code} (${what})`)
  }
  for (const p of s.parts) for (const v of p.variants) if (v.code) check(v.code, p.src, p.name)
  // Moment: każda liczba musi stać przy jednostce na podanej stronie (przy zakresie „10–15” jednostka bywa tylko na końcu).
  for (const p of s.parts) for (const ncm of p.torque?.ncm?.match(/\d+/g) ?? []) {
    const [doc, page] = p.torque.src ?? p.src
    m++
    if (!new RegExp(`(^|\\D)${ncm}(\\s?[-–]\\s?\\d+)?\\s*N\\.?\\s?cm`, 'i').test(pages[doc][page - 1] ?? '')) { badM++; console.log(`MOMENT  ${s.id} ${ncm} Ncm: nie ma go na stronie ${doc} ${page} (${p.name})`) }
  }
  for (const i of s.implants) for (const [, ...cs] of i.lengths) for (const c of cs) if (c) check(c, s.implantSrc, `implant ${i.key}`)
  for (const [k, ps] of Object.entries(s.drills)) for (const steps of Object.values(ps)) for (const d of steps) for (const c of [d.code, d.alt]) if (c) check(c, s.drillCodeSrc, `wiertło ${k}`)
}
console.log(`Kody: sprawdzono ${n}, brakuje ${bad}. Momenty: sprawdzono ${m}, do obejrzenia na stronie ${badM}`)
process.exit(bad ? 1 : 0)
