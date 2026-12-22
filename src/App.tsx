import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react'
import { SOON, SYSTEMS } from './data/index.ts'
import type { Implant, System } from './data/types.ts'
import { unlock, usePhotos } from './photos.ts'
import { addRecent, readRecent } from './recent.ts'
import { drillsFor, findCode, implantName, mm, partsFor, RESTORATIONS, ROLES, sourceText, systemById, tint } from './select.ts'
import { Header, PartCard, Photo, Unverified } from './ui.tsx'

const useHash = () => useSyncExternalStore((l) => { addEventListener('hashchange', l); return () => removeEventListener('hashchange', l) }, () => location.hash)

export default function App() {
  const hash = useHash()
  useEffect(() => { scrollTo(0, 0) }, [hash]) // klamry konieczne: w Chrome scrollTo zwraca Promise, a React wziąłby go za cleanup
  const [id, view, size, last] = hash.replace(/^#\/?/, '').split('/')
  const system = systemById(id)
  if (!system) return <Start />
  if (view === 'kontrola') return <Control system={system} />
  const implant = system.implants.find((i) => i.key === size)
  if (view === 'ch') return <Surgery key={size} system={system} implant={implant} protocol={last} />
  const restoration = RESTORATIONS.find((r) => r.key === last)
  if (implant && restoration) return <Result key={hash} system={system} implant={implant} restoration={restoration} />
  return <Prosthetics system={system} implant={implant} />
}

function Start() {
  const [query, setQuery] = useState('')
  const hits = findCode(query)
  const recent = readRecent()
  return (
    <>
      <Header title="Implanty" />
      <main>
        <label className="search">
          Szukaj po kodzie z opakowania
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="np. CRTE2S" autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
        </label>
        {query.trim().length > 0 && (
          <section aria-live="polite">
            {hits.length === 0 && <p className="muted">{query.trim().length < 3 ? 'Wpisz co najmniej 3 znaki.' : 'Nie ma takiego kodu w bazie. Sprawdź, czy przepisany jest numer katalogowy (REF), a nie numer serii (LOT).'}</p>}
            {hits.map(({ system, part, variant, implant, code }) => part && variant
              ? <PartCard key={system.id + code} system={system} part={{ ...part, variants: [variant] }}><p className="fits">{system.name}{variant.p ? `, platforma ${variant.p}` : ', każda platforma'}</p></PartCard>
              : implant && <a key={system.id + code} className="row" href={`#/${system.id}/p/${implant.key}`}><span><b>{code}</b><small>Implant {system.name}, {implantName(implant)}, {implant.platform}</small></span></a>)}
          </section>
        )}
        {query.trim().length === 0 && (
          <>
            <h2>System</h2>
            <nav aria-label="Systemy">
              {SYSTEMS.map((s) => (
                <div key={s.id} className="row system">
                  <Photo id={s.photo} alt={`Implant ${s.name}`} />
                  <a href={`#/${s.id}/p`}><b>{s.name}</b><small>{s.maker}</small></a>
                </div>
              ))}
              {SOON.map((s) => <p key={s} className="row soon"><span><b>{s.split(' · ')[0]}</b><small>{s.split(' · ')[1]}, w przygotowaniu</small></span></p>)}
            </nav>
            {recent.length > 0 && (
              <>
                <h2>Ostatnio używane</h2>
                <nav aria-label="Ostatnio używane">
                  {recent.map((r) => <a key={r.hash} className="row" href={r.hash}><i className="dot" style={{ background: r.color }} /><span><b>{r.title}</b><small>{r.sub}</small></span></a>)}
                </nav>
              </>
            )}
            <PhotoLock />
          </>
        )}
        <p className="legal">Dane z katalogów producentów. Decyzja kliniczna należy do Ciebie, a przed zabiegiem obowiązuje aktualna instrukcja (IFU) producenta.</p>
      </main>
    </>
  )
}

function PhotoLock() {
  const { status } = usePhotos()
  const [password, setPassword] = useState('')
  if (status === 'otwarte') return null
  const submit = (e: FormEvent) => { e.preventDefault(); void unlock(password.trim()) }
  return (
    <form className="lock" onSubmit={submit}>
      <label htmlFor="haslo">Hasło do zdjęć</label>
      <p className="muted">Wpisujesz je raz na tym urządzeniu. Bez hasła wszystko działa, tylko bez zdjęć.</p>
      <div>
        <input id="haslo" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" disabled={!password.trim() || status === 'otwieram'}>{status === 'otwieram' ? 'Otwieram…' : 'Pokaż zdjęcia'}</button>
      </div>
      <p role="status" className="warn-text">
        {status === 'zle-haslo' && 'Hasło się nie zgadza. Sprawdź wielkość liter i myślniki.'}
        {status === 'brak-pliku' && 'Nie udało się pobrać zdjęć. Połącz się z internetem i spróbuj ponownie.'}
      </p>
    </form>
  )
}

function Tabs({ system, active }: { system: System; active: 'p' | 'ch' }) {
  return (
    <nav className="tabs" aria-label="Rodzaj pracy">
      <a href={`#/${system.id}/p`} aria-current={active === 'p' ? 'page' : undefined}>Protetyka</a>
      <a href={`#/${system.id}/ch`} aria-current={active === 'ch' ? 'page' : undefined}>Chirurgia</a>
    </nav>
  )
}

function SizePicker({ system, implants, selected, base }: { system: System; implants: Implant[]; selected?: Implant; base: string }) {
  return (
    <section>
      <h2>Średnica implantu</h2>
      {system.platforms.map((p) => (
        <div key={p.key} className="platform" style={tint(p)} role="group" aria-label={`Platforma ${p.key}`}>
          <p><b>{p.key}</b> <span>{p.hint}</span></p>
          <div>
            {implants.filter((i) => i.platform === p.key).map((i) => (
              <a key={i.key} href={`${base}/${i.key}`} aria-current={selected?.key === i.key ? 'true' : undefined}>{mm(i.d)}{i.line && <small>{i.line}</small>}</a>
            ))}
          </div>
        </div>
      ))}
      {system.sizeNote && <p className="muted">{system.sizeNote}</p>}
    </section>
  )
}

const platformOf = (system: System, implant: Implant | undefined) => system.platforms.find((p) => p.key === implant?.platform)

function Prosthetics({ system, implant }: { system: System; implant?: Implant }) {
  const base = `#/${system.id}/p`
  return (
    <>
      <Header title={system.name} sub={system.maker} back="#/" platform={platformOf(system, implant)} />
      <main>
        <Tabs system={system} active="p" />
        <Unverified system={system} />
        <SizePicker system={system} implants={system.implants.filter((i) => !i.line)} selected={implant} base={base} />
        <h2>Odbudowa</h2>
        {implant ? (
          <nav aria-label="Odbudowa">
            {RESTORATIONS.map((r) => <a key={r.key} className="row" href={`${base}/${implant.key}/${r.key}`}><span><b>{r.name}</b><small>{r.hint}</small></span></a>)}
          </nav>
        ) : <p className="muted">Najpierw wybierz średnicę.</p>}
      </main>
    </>
  )
}

function Result({ system, implant, restoration }: { system: System; implant: Implant; restoration: (typeof RESTORATIONS)[number] }) {
  const platform = platformOf(system, implant)
  const sub = `${system.name}, ${implantName(implant)}, ${implant.platform}`
  const parts = partsFor(system, implant.platform, restoration.key)
  const gap = system.gaps?.find((g) => g.platform === implant.platform && g.restoration === restoration.key)
  const color = platform?.color ?? 'transparent'
  useEffect(() => addRecent({ hash: location.hash, title: restoration.name, sub, color }), [restoration, sub, color])
  const torques = Object.entries(Object.groupBy(parts.filter((p) => p.torque && p.role !== 'lab'), (p) => `${p.torque!.ncm}${p.torque!.hand ? ' ręcznie' : ''}`)) as [string, typeof parts][]
  return (
    <>
      <Header title={restoration.name} sub={sub} back={`#/${system.id}/p/${implant.key}`} platform={platform} />
      <main>
        <Unverified system={system} />
        {implant.warn && <p className="warn">{implant.warn}</p>}
        {gap && <p className="warn">{gap.text}</p>}
        {torques.length > 0 && (
          <section className="torques">
            <h2>Momenty</h2>
            <dl>
              {torques.map(([key, list]) => <div key={key}><dt>{list[0].torque!.ncm}<small> Ncm{list[0].torque!.hand && ', ręcznie'}</small></dt><dd>{list.map((p) => p.name).join(', ')}</dd></div>)}
            </dl>
          </section>
        )}
        {ROLES.map(({ key, name }) => {
          const list = parts.filter((p) => p.role === key)
          if (list.length === 0) return null
          const cards = list.map((p) => <PartCard key={p.id} part={p} system={system} />)
          return key === 'lab' || key === 'narzedzie'
            ? <details key={key}><summary>{name}<span className="count">{list.length}</span></summary>{cards}</details>
            : <section key={key}><h2>{name}</h2>{cards}</section>
        })}
      </main>
    </>
  )
}

function Surgery({ system, implant, protocol }: { system: System; implant?: Implant; protocol?: string }) {
  const [length, setLength] = useState<number>()
  const base = `#/${system.id}/ch`
  const platform = platformOf(system, implant)
  const chosen = system.protocols.find((p) => p.key === protocol)
  const steps = implant && protocol ? drillsFor(system, implant.key, protocol) : undefined
  const sub = implant && `${system.name}, ${implantName(implant)}, ${implant.platform}`
  const color = platform?.color ?? 'transparent'
  useEffect(() => { if (steps && chosen && sub) addRecent({ hash: location.hash, title: `Wiertła: ${chosen.name.toLowerCase()}`, sub, color }) }, [steps, chosen, sub, color])
  const code = implant?.lengths.find(([l]) => l === length)?.[1]
  return (
    <>
      <Header title={system.name} sub={sub ? sub.replace(`${system.name}, `, 'Chirurgia, ') : 'Chirurgia'} back="#/" platform={platform} />
      <main>
        <Tabs system={system} active="ch" />
        <Unverified system={system} />
        <SizePicker system={system} implants={system.implants} selected={implant} base={base} />
        {implant && (
          <>
            {implant.warn && <p className="warn">{implant.warn}</p>}
            {implant.notes && <ul className="notes">{implant.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
            <section className="variants">
              <fieldset>
                <legend>Długość{code && <> <b className="code">{code}</b></>}</legend>
                {implant.lengths.map(([l]) => <button key={l} type="button" className="chip" aria-pressed={l === length} onClick={() => setLength(l === length ? undefined : l)}>{mm(l)} mm</button>)}
              </fieldset>
            </section>
            <h2>Kość i protokół</h2>
            <nav className="protocols" aria-label="Kość i protokół">
              {system.protocols.filter((p) => system.drills[implant.key]?.[p.key]).map((p) => <a key={p.key} href={`${base}/${implant.key}/${p.key}`} aria-current={p.key === protocol ? 'true' : undefined}><b>{p.name}</b><small>{p.hint}</small></a>)}
            </nav>
          </>
        )}
        {implant && steps && (
          <>
            <h2>Wiertła{length && ` do znacznika ${mm(length)} mm`}</h2>
            <ol className="steps">
              {steps.map((s, i) => (
                <li key={s.code ?? i}>
                  <Photo id={s.photo} alt={s.name} />
                  <div><b>{s.name}</b><small>{s.code}{s.optional && (s.code ? ', opcjonalnie' : 'opcjonalnie')}</small>{s.note && <small>{s.note}</small>}</div>
                  <p>{s.rpm}<small>obr./min</small></p>
                </li>
              ))}
            </ol>
            <p className="muted">{implant.drills?.note ?? system.drillNote}</p>
            <p className="src">{sourceText(system, implant.drills?.src ?? system.drillSrc)}</p>
          </>
        )}
        {implant && (
          <>
            <h2>Wprowadzanie implantu</h2>
            <dl className="facts">
              {system.insertion.filter((f) => !f.platform || f.platform === implant.platform).map((f) => (
                <div key={f.label}><dt>{f.label}</dt><dd><b>{f.value}</b>{f.note && <span>{f.note}</span>}<small className="src">{sourceText(system, f.src)}</small></dd></div>
              ))}
            </dl>
            <h2>Na co uważać</h2>
            <ul className="notes">{system.cautions.map((c) => <li key={c.text}>{c.text} <small className="src">{sourceText(system, c.src)}</small></li>)}</ul>
          </>
        )}
      </main>
    </>
  )
}

/** Tabela do zatwierdzenia przez użytkownika: każda część z momentem i stroną w PDF. */
function Control({ system }: { system: System }) {
  return (
    <>
      <Header title="Tabela kontrolna" sub={system.name} back={`#/${system.id}/p`} />
      <main>
        <p className="muted">Porównaj z katalogiem. Numer strony to strona pliku PDF.</p>
        <table>
          <thead><tr><th scope="col">Część</th><th scope="col">Moment</th><th scope="col">Strona</th></tr></thead>
          <tbody>
            {system.parts.map((p) => (
              <tr key={p.id}>
                <th scope="row">{p.name}<small lang="en">{p.orig}</small></th>
                <td>{p.torque ? <><b>{p.torque.ncm} Ncm{p.torque.hand && ' ręcznie'}</b><small>{p.torque.driver}</small></> : <small>nie podano</small>}</td>
                <td>{p.src[1]}<small>{system.docs[p.src[0]].split(' ')[1]}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </>
  )
}
