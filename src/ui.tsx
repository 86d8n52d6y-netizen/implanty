import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Part, Platform, System, Torque, Variant } from './data/types.ts'
import { SYSTEMS } from './data/index.ts'
import { unlock, usePhotos } from './photos.ts'
import { mm, sourceText, tighten, tint } from './select.ts'

/** Pigułka w kolorze platformy zostaje na górze przy przewijaniu, żeby pomyłka była widoczna od razu. */
export function Header({ title, sub, back, platform, chip }: { title: string; sub?: string; back?: string; platform?: Platform; chip?: string }) {
  useEffect(() => { document.title = back ? `${title} · Implanty` : 'Implanty' }, [title, back])
  return (
    <>
      {back && (
        <nav className="bar" aria-label="Powrót">
          <a className="round" href={back} aria-label="Wstecz">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
          {chip && <p className="chip-pf" style={tint(platform)}>{chip}</p>}
        </nav>
      )}
      <header className={back ? 'title' : 'title brand'}>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </header>
    </>
  )
}

/** Pasek systemów, tylko na komputerze. */
export const Rail = ({ active }: { active?: string }) => (
  <nav className="rail" aria-label="Pasek systemów">
    <a href="#/" aria-label="Start" aria-current={active ? undefined : 'page'}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4.5 11 12 4.5 19.5 11v8.5h-5V14h-5v5.5h-5z" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" /></svg>
      <span>Start</span>
    </a>
    {SYSTEMS.map((s) => <a key={s.id} href={`#/${s.id}/p`} aria-label={`${s.id.toUpperCase()}, ${s.name}`} aria-current={active === s.id ? 'page' : undefined}><b>{s.id.toUpperCase()}</b><span>{s.name}</span></a>)}
  </nav>
)

/** Samo zdjęcie, do kafli, które są linkami. */
export function Img({ id }: { id: string | undefined }) {
  const url = usePhotos().urls[id ?? '']
  return url ? <span className="shot"><img src={url} alt="" /></span> : null
}

export function Photo({ id, alt }: { id: string | undefined; alt: string }) {
  const url = usePhotos().urls[id ?? '']
  const dialog = useRef<HTMLDialogElement>(null)
  if (!url) return null
  return (
    <>
      <button type="button" className="photo" onClick={() => dialog.current?.showModal()} aria-label={`Powiększ zdjęcie: ${alt}`}>
        <img src={url} alt="" />
      </button>
      <dialog ref={dialog} className="zoom" aria-label={alt} onClick={() => dialog.current?.close()}>
        <img src={url} alt={alt} />
        <button type="button" className="btn">Zamknij</button>
      </dialog>
    </>
  )
}

export function PhotoLock({ open }: { open?: boolean }) {
  const { status } = usePhotos()
  const [password, setPassword] = useState('')
  if (status === 'otwarte') return null
  const submit = (e: FormEvent) => { e.preventDefault(); void unlock(password) }
  return (
    <details className="card lock" open={open}>
      <summary>Włącz zdjęcia<Plus /></summary>
      <form onSubmit={submit}>
        <label htmlFor="haslo">Hasło do zdjęć</label>
        <div>
          {/* type=text: długie hasło w ukrytym polu trudno przepisać na telefonie */}
          <input id="haslo" type="text" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="btn" disabled={!password.trim() || status === 'otwieram'}>{status === 'otwieram' ? 'Otwieram…' : 'Pokaż'}</button>
        </div>
        <p role="status">
          {status === 'zle-haslo' ? 'Hasło się nie zgadza. Sprawdź, czy są wszystkie znaki; kreski i wielkość liter nie mają znaczenia.'
            : status === 'brak-pliku' ? 'Nie udało się pobrać zdjęć. Połącz się z internetem i spróbuj ponownie.'
              : 'Wpisujesz je raz w Safari i raz w aplikacji z ikony, bo pamiętają je osobno.'}
        </p>
      </form>
    </details>
  )
}

const Plus = () => <svg className="plus" viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><path d="M12 7v10M7 12h10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" /></svg>

function TorqueView({ torque }: { torque: Torque }) {
  const [big, unit] = tighten(torque)
  return (
    <p className="torque">
      <b className={unit ? undefined : 'word'}>{big}{unit && <small> {unit}</small>}</b>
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

const Codes = ({ variants }: { variants: Variant[] }) => (
  <ul className="codes">
    {variants.map((v) => <li key={v.code ?? describe(v)}>{v.code && <b>{v.code}</b>}<span>{describe(v)}</span></li>)}
  </ul>
)

const FILTER_FROM = 5 // przy krótszej liście wzrok jest szybszy niż filtr
const LIST_MAX = 12

function Variants({ variants }: { variants: Variant[] }) {
  const [pick, setPick] = useState<Partial<Record<Attr, string | number>>>({})
  const matches = (v: Variant, skip?: Attr) => ATTRS.every(({ key }) => key === skip || pick[key] === undefined || v[key] === pick[key])
  const filters = variants.length < FILTER_FROM ? [] : ATTRS.map((a) => ({ ...a, values: [...new Set(variants.flatMap((v) => v[a.key] ?? []))].sort((x, y) => (typeof x === 'number' && typeof y === 'number' ? x - y : 0)) }))
    .filter((a) => a.values.length > 1 && (a.key !== 'kind' || a.values.length < 5))
  const shown = variants.filter((v) => matches(v))
  return (
    <>
      {filters.map((a) => (
        <fieldset key={a.key}>
          <legend>{a.label}</legend>
          {a.values.map((value) => (
            <button key={value} type="button" className="pill" aria-pressed={pick[a.key] === value}
              disabled={!variants.some((v) => v[a.key] === value && matches(v, a.key))}
              onClick={() => setPick({ ...pick, [a.key]: pick[a.key] === value ? undefined : value })}>
              {a.show(value)}
            </button>
          ))}
        </fieldset>
      ))}
      {shown.length > LIST_MAX ? <p className="muted">{shown.length} wariantów. Zawęź wybór powyżej.</p> : <Codes variants={shown} />}
    </>
  )
}

const INLINE = 2 // tyle kodów mieści się na karcie bez rozwijania

export function PartCard({ part, system, children }: { part: Part; system: System; children?: ReactNode }) {
  const inline = part.variants.length <= INLINE
  return (
    <article className="card part">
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
      {inline && <Codes variants={part.variants} />}
      <details>
        <summary>{inline ? 'Szczegóły' : 'Kody i szczegóły'}{!inline && <span className="count">{part.variants.length}</span>}<Plus /></summary>
        {!inline && <Variants variants={part.variants} />}
        {part.notes && <ul className="notes">{part.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        <p className="src">{sourceText(system, part.src)}{part.torque?.src && `. Moment: ${sourceText(system, part.torque.src)}`}</p>
      </details>
    </article>
  )
}

export function Unverified({ system }: { system: System }) {
  if (system.verified) return null
  return <p className="warn">Dane do weryfikacji. Przed użyciem porównaj z katalogiem. <a href={`#/${system.id}/kontrola`}>Tabela kontrolna</a></p>
}
