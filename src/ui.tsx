import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Part, Platform, System, Torque, Variant } from './data/types.ts'
import { usePhotos } from './photos.ts'
import { mm, sourceText, tint } from './select.ts'

/** Pasek tytułu przyjmuje kolor platformy, żeby pomyłka była widoczna od razu. */
export function Header({ title, sub, back, platform }: { title: string; sub?: string; back?: string; platform?: Platform }) {
  useEffect(() => {
    document.title = back ? `${title} · Implanty` : 'Implanty'
    const dark = matchMedia('(prefers-color-scheme: dark)').matches
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', platform?.color ?? (dark ? '#111214' : '#f2f3f4'))
  }, [title, back, platform])
  return (
    <header className={platform ? 'head tinted' : 'head'} style={tint(platform)}>
      {back && (
        <a className="back" href={back} aria-label="Wstecz">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      )}
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
    </header>
  )
}

export function Photo({ id, alt }: { id: string | undefined; alt: string }) {
  const { urls } = usePhotos()
  const dialog = useRef<HTMLDialogElement>(null)
  const url = id && urls[id]
  if (!url) return null
  return (
    <>
      <button type="button" className="photo" onClick={() => dialog.current?.showModal()} aria-label={`Powiększ zdjęcie: ${alt}`}>
        <img src={url} alt="" />
      </button>
      <dialog ref={dialog} className="zoom" aria-label={alt} onClick={() => dialog.current?.close()}>
        <img src={url} alt={alt} />
        <button type="button">Zamknij</button>
      </dialog>
    </>
  )
}

export function TorqueView({ torque }: { torque: Torque }) {
  return (
    <p className="torque">
      <b>{torque.ncm}<small> Ncm{torque.hand && ', ręcznie'}</small></b>
      <span>{torque.driver}</span>
    </p>
  )
}

type Attr = 'angle' | 'd' | 'gh' | 'post' | 'kind'
const ATTRS: { key: Attr; label: string; show: (v: string | number) => string }[] = [
  { key: 'angle', label: 'Kąt', show: (v) => (v === 0 ? 'prosty' : `${mm(+v)}°`) },
  { key: 'd', label: 'Średnica', show: (v) => `Ø${mm(+v)}` },
  { key: 'gh', label: 'Wysokość dziąsłowa', show: (v) => `${mm(+v)} mm` },
  { key: 'post', label: 'Wysokość trzonu', show: (v) => `${mm(+v)} mm` },
  { key: 'kind', label: 'Typ', show: String },
]
const describe = (v: Variant) =>
  ATTRS.flatMap(({ key, show }) => (v[key] === undefined ? [] : [key === 'gh' ? `dziąsło ${show(v[key])}` : key === 'post' ? `trzon ${show(v[key])}` : show(v[key])])).join(', ')

const FILTER_FROM = 5 // przy krótszej liście wzrok jest szybszy niż filtr
const LIST_MAX = 12

export function Variants({ variants }: { variants: Variant[] }) {
  const [pick, setPick] = useState<Partial<Record<Attr, string | number>>>({})
  const matches = (v: Variant, skip?: Attr) => ATTRS.every(({ key }) => key === skip || pick[key] === undefined || v[key] === pick[key])
  const filters = variants.length < FILTER_FROM ? [] : ATTRS.map((a) => ({ ...a, values: [...new Set(variants.flatMap((v) => v[a.key] ?? []))].sort((x, y) => (typeof x === 'number' && typeof y === 'number' ? x - y : 0)) }))
    .filter((a) => a.values.length > 1 && (a.key !== 'kind' || a.values.length < 5))
  const shown = variants.filter((v) => matches(v))
  return (
    <div className="variants">
      {filters.map((a) => (
        <fieldset key={a.key}>
          <legend>{a.label}</legend>
          {a.values.map((value) => (
            <button key={value} type="button" className="chip" aria-pressed={pick[a.key] === value}
              disabled={!variants.some((v) => v[a.key] === value && matches(v, a.key))}
              onClick={() => setPick({ ...pick, [a.key]: pick[a.key] === value ? undefined : value })}>
              {a.show(value)}
            </button>
          ))}
        </fieldset>
      ))}
      {shown.length > LIST_MAX ? <p className="muted">{shown.length} wariantów. Zawęź wybór powyżej.</p> : (
        <ul className="codes">
          {shown.map((v) => <li key={v.code ?? describe(v)}>{v.code && <b>{v.code}</b>}<span>{describe(v)}</span></li>)}
        </ul>
      )}
    </div>
  )
}

export function PartCard({ part, system, children }: { part: Part; system: System; children?: ReactNode }) {
  return (
    <article className="part">
      <div className="part-top">
        <Photo id={part.photo} alt={part.name} />
        <div>
          <h3>{part.name}</h3>
          <p className="orig" lang="en">{part.orig}</p>
          {part.torque && <TorqueView torque={part.torque} />}
        </div>
      </div>
      {children}
      {part.warn && <p className="warn">{part.warn}</p>}
      <Variants variants={part.variants} />
      {part.notes && <ul className="notes">{part.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      <p className="src">{sourceText(system, part.src)}</p>
    </article>
  )
}

export function Unverified({ system }: { system: System }) {
  if (system.verified) return null
  return <p className="warn banner">Dane do weryfikacji. Przed użyciem porównaj z katalogiem. <a href={`#/${system.id}/kontrola`}>Tabela kontrolna</a></p>
}
