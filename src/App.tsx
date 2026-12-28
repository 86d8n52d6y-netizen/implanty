import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { SYSTEMS } from './data/index.ts'
import type { Implant, System } from './data/types.ts'
import { addRecent, readRecent } from './recent.ts'
import { drillsFor, findCode, implantName, mm, partsFor, RESTORATIONS, ROLES, sourceText, systemById, tighten, tint } from './select.ts'
import { Header, Img, PartCard, Photo, PhotoLock, Rail, Unverified } from './ui.tsx'

const useHash = () => useSyncExternalStore((l) => { addEventListener('hashchange', l); return () => removeEventListener('hashchange', l) }, () => location.hash)

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

export default function App() {
  const hash = useHash()
  // Po wyborze średnicy ekran sam podjeżdża do następnego kroku. Klamry konieczne: w Chrome scrollTo zwraca Promise, a React wziąłby go za cleanup.
  // Layout: razem z rysowaniem, bo zwykły efekt biegnie później i cofał przewinięcie zrobione w międzyczasie.
  useLayoutEffect(() => { if (document.getElementById('dalej')) scrollToId('dalej'); else scrollTo(0, 0) }, [hash])
  return <><Rail active={systemById(route(hash)[0])?.id} /><Screen hash={hash} /></>
}

const route = (hash: string) => hash.replace(/^#\/?/, '').split('/')

function Screen({ hash }: { hash: string }) {
  const [id, view, size, last] = route(hash)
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
  const typed = query.trim().length
  return (
    <>
      <Header title="Implanty" />
      <main>
        <label className="search">
          <span>Szukaj po kodzie z opakowania</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="np. CRTE2S" autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
        </label>
        {typed > 0 ? (
          <section className="grid" aria-live="polite">
            {hits.length === 0 && <p className="card muted">{typed < 3 ? 'Wpisz co najmniej 3 znaki.' : 'Nie ma takiego kodu w bazie. Sprawdź, czy przepisany jest numer katalogowy (REF), a nie numer serii (LOT).'}</p>}
            {hits.map(({ system, part, variant, implant, code }) => part && variant
              ? <PartCard key={system.id + code} system={system} part={{ ...part, variants: [variant] }}><p className="fits">{system.name}{variant.p ? `, platforma ${variant.p}` : ', każda platforma'}</p></PartCard>
              : implant && <a key={system.id + code} className="card row" href={`#/${system.id}/p/${implant.key}`}><span><b>{code}</b><small>Implant {system.name}, {implantName(implant)}, {implant.platform}</small></span></a>)}
          </section>
        ) : (
          <>
            <PhotoLock open />
            <nav className="tiles systems" aria-label="Systemy">
              {SYSTEMS.map((s) => <a key={s.id} className="card tile wide" href={`#/${s.id}/p`}><span><b>{s.name}</b><small>{s.maker}</small></span><Img id={s.photo} /></a>)}
            </nav>
            {recent.length > 0 && (
              <>
                <h2>Ostatnio używane</h2>
                <nav className="card rows" aria-label="Ostatnio używane">
                  {recent.map((r) => <a key={r.hash} className="row" href={r.hash}><i className="dot" style={{ background: r.color }} /><span><b>{r.title}</b><small>{r.sub}</small></span></a>)}
                </nav>
              </>
            )}
          </>
        )}
        <p className="legal">Dane z katalogów producentów. Decyzja kliniczna należy do Ciebie, a przed zabiegiem obowiązuje aktualna instrukcja (IFU) producenta.</p>
        <p className="legal">Zdjęcie w ciemnym tle: <a href="https://commons.wikimedia.org/wiki/File:Dental_implants.jpg">Tiia Monto</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.pl">CC BY 4.0</a>, przycięte i przyciemnione.</p>
      </main>
    </>
  )
}

function Tabs({ system, active }: { system: System; active: 'p' | 'ch' }) {
  return (
    <nav className="dock" aria-label="Rodzaj pracy">
      <a href={`#/${system.id}/p`} aria-current={active === 'p' ? 'page' : undefined}>Protetyka</a>
      <a href={`#/${system.id}/ch`} aria-current={active === 'ch' ? 'page' : undefined}>Chirurgia</a>
    </nav>
  )
}

function SizePicker({ system, implants, selected, base }: { system: System; implants: Implant[]; selected?: Implant; base: string }) {
  return (
    <section>
      <h2>Średnica implantu</h2>
      <div className="grid">
        {system.platforms.filter((p) => implants.some((i) => i.platform === p.key)).map((p) => (
          <div key={p.key} className="card platform" style={tint(p)} role="group" aria-label={`Platforma ${p.key}`}>
            <p><b>{p.key}</b><span>{p.hint}</span></p>
            <div>
              {implants.filter((i) => i.platform === p.key).map((i) => (
                <a key={i.key} href={`${base}/${i.key}`} style={{ '--d': i.d } as CSSProperties} aria-current={selected?.key === i.key ? 'true' : undefined}>{mm(i.d)}{i.line && <small>{i.line}</small>}</a>
              ))}
            </div>
          </div>
        ))}
      </div>
      {system.sizeNote && <p className="muted">{system.sizeNote}</p>}
    </section>
  )
}

const platformOf = (system: System, implant: Implant | undefined) => system.platforms.find((p) => p.key === implant?.platform)
const chipOf = (implant: Implant | undefined, extra: string) => implant && `${implantName(implant)} ${implant.platform}, ${extra}`

function Prosthetics({ system, implant: chosen }: { system: System; implant?: Implant }) {
  // Jedna platforma = te same części do każdej średnicy, więc nie ma o co pytać.
  const single = system.platforms.length === 1
  const implant = chosen ?? (single ? system.implants[0] : undefined)
  const base = `#/${system.id}/p`
  return (
    <>
      <Header title={system.name} sub={system.maker} back="#/" platform={platformOf(system, implant)} chip={chipOf(implant, 'protetyka')} />
      <main className="split">
        <PhotoLock />
        <Unverified system={system} />
        {single ? <p className="muted">{system.sizeNote}</p> : <SizePicker system={system} implants={system.implants.filter((i) => !i.line)} selected={implant} base={base} />}
        <section className={single ? undefined : 'side'}>
          <h2 id={implant && !single ? 'dalej' : undefined}>Odbudowa</h2>
          {implant ? (
            <nav className="tiles" aria-label="Odbudowa">
              {RESTORATIONS.map((r) => (
                <a key={r.key} className="card tile" href={`${base}/${implant.key}/${r.key}`}>
                  <b>{r.name}</b>
                  <Img id={partsFor(system, implant.platform, r.key).find((p) => p.role === 'lacznik' || p.role === 'gojenie')?.photo} />
                </a>
              ))}
            </nav>
          ) : <p className="muted">Najpierw wybierz średnicę.</p>}
        </section>
      </main>
      <Tabs system={system} active="p" />
    </>
  )
}

function Result({ system, implant, restoration }: { system: System; implant: Implant; restoration: (typeof RESTORATIONS)[number] }) {
  const platform = platformOf(system, implant)
  const sub = `${system.name}, ${implantName(implant)}, ${implant.platform}`
  const gap = system.gaps?.find((g) => g.platform === implant.platform && g.restoration === restoration.key)
  const parts = gap ? [] : partsFor(system, implant.platform, restoration.key)
  const roles = ROLES.filter((r) => parts.some((p) => p.role === r.key))
  const color = platform?.color ?? 'transparent'
  useEffect(() => addRecent({ hash: location.hash, title: restoration.name, sub, color }), [restoration, sub, color])
  const torques = Object.entries(Object.groupBy(parts.filter((p) => (p.torque?.ncm || p.torque?.hand) && p.role !== 'lab'), (p) => `${p.torque!.ncm ?? ''}${p.torque!.hand ? ' ręcznie' : ''}`)) as [string, typeof parts][]
  return (
    <>
      <Header title={restoration.name} back={`#/${system.id}/p/${implant.key}`} platform={platform} chip={chipOf(implant, system.name)} />
      <main className="split">
        <PhotoLock />
        <Unverified system={system} />
        {implant.warn && <p className="warn">{implant.warn}</p>}
        {gap && <p className="warn">{gap.text}</p>}
        {torques.length > 0 && (
          <section className="card torques" style={tint(platform)} aria-label="Momenty dokręcania">
            <dl>
              {torques.map(([key, list]) => {
                const [big, unit] = tighten(list[0].torque!)
                return <div key={key}><dt className={unit ? undefined : 'word'}>{big}{unit && <small>{unit}</small>}</dt><dd>{list.map((p) => p.name).join(', ')}</dd></div>
              })}
            </dl>
          </section>
        )}
        <div className={torques.length > 0 ? 'side' : undefined}>
          {roles.map(({ key, name }) => (
            <section key={key} id={key}>
              <h2>{name}</h2>
              <div className="grid">{parts.filter((p) => p.role === key).map((p) => <PartCard key={p.id} part={p} system={system} />)}</div>
            </section>
          ))}
        </div>
      </main>
      <nav className="dock" aria-label="Przejdź do działu">
        {roles.map(({ key, name }) => <button key={key} type="button" onClick={() => scrollToId(key)}>{name}</button>)}
      </nav>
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
  useEffect(() => { if (steps && chosen && sub) addRecent({ hash: location.hash, title: `Wiertła: ${chosen.name[0].toLowerCase()}${chosen.name.slice(1)}`, sub, color }) }, [steps, chosen, sub, color])
  const code = implant?.lengths.find(([l]) => l === length)?.slice(1).join(' / ')
  return (
    <>
      <Header title={system.name} sub={system.maker} back="#/" platform={platform} chip={chipOf(implant, 'chirurgia')} />
      <main className="split">
        <PhotoLock />
        <Unverified system={system} />
        <div>
          <SizePicker system={system} implants={system.implants.filter((i) => system.drills[i.key])} selected={implant} base={base} />
          {implant && (
            <div id={steps ? undefined : 'dalej'} className="next">
              {implant.warn && <p className="warn">{implant.warn}</p>}
              {implant.notes && <ul className="notes">{implant.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
              <h2>Długość{code && <> <b className="code">{code}</b></>}</h2>
              <div role="group" aria-label="Długość">
                {implant.lengths.map(([l]) => <button key={l} type="button" className="pill solid" aria-pressed={l === length} onClick={() => setLength(l === length ? undefined : l)}>{mm(l)} mm</button>)}
              </div>
              <h2>Kość i protokół</h2>
              <nav className="tiles protocols" aria-label="Kość i protokół">
                {system.protocols.filter((p) => system.drills[implant.key]?.[p.key]).map((p) => <a key={p.key} className="card" href={`${base}/${implant.key}/${p.key}`} aria-current={p.key === protocol ? 'true' : undefined}><b>{p.name}</b><small>{p.hint}</small></a>)}
              </nav>
            </div>
          )}
        </div>
        {implant && (
          <div className="side">
            {steps && (
              <>
                <h2 id="dalej">Wiertła{length && ` do znacznika ${mm(length)} mm`}</h2>
                <ol className="steps">
                  {steps.map((s, i) => (
                    <li key={s.code ?? i} className="card">
                      <Photo id={s.photo} alt={s.name} />
                      <div><b>{s.name}</b><small>{s.code}{s.alt && ` / ${s.alt}`}{s.optional && (s.code ? ', opcjonalnie' : 'opcjonalnie')}</small><p>{s.rpm}<small> obr./min</small></p>{s.note && <small>{s.note}</small>}</div>
                    </li>
                  ))}
                </ol>
                <p className="muted">{implant.drills?.note ?? system.drillNote}</p>
                <p className="src">{sourceText(system, implant.drills?.src ?? system.drillSrc)}</p>
              </>
            )}
            <h2>Wprowadzanie implantu</h2>
            <dl className="card facts">
              {system.insertion.filter((f) => !f.platform || f.platform === implant.platform).map((f) => (
                <div key={f.label}><dt>{f.label}</dt><dd><b>{f.value}</b>{f.note && <span>{f.note}</span>}<small className="src">{sourceText(system, f.src)}</small></dd></div>
              ))}
            </dl>
            <h2>Na co uważać</h2>
            <ul className="card notes">{system.cautions.map((c) => <li key={c.text}>{c.text} <small className="src">{sourceText(system, c.src)}</small></li>)}</ul>
          </div>
        )}
      </main>
      <Tabs system={system} active="ch" />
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
        <div className="card">
          <table>
            <thead><tr><th scope="col">Część i źródło</th><th scope="col">Moment</th></tr></thead>
            <tbody>
              {system.parts.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}<small lang="en">{p.orig}</small><small>{sourceText(system, p.src)}</small></th>
                  <td>{p.torque ? <><b>{tighten(p.torque).join(' ')}</b><small>{p.torque.driver}</small>{p.torque.src && <small>{sourceText(system, p.torque.src)}</small>}</> : <small>nie podano</small>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  )
}
