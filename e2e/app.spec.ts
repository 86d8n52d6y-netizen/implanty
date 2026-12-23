import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { preview } from 'vite'
import { pack } from '../scripts/pack.mjs'
import { SYSTEMS } from '../src/data/index.ts'
import { layout, test } from './pomoc.ts'

const PASSWORD = 'test-owe2-hasl'
// Paczka testowa z jednym pikselem: prawdziwe hasło nie jest potrzebne ani tu, ani w CI.
const PIXEL = 'UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='
const testPack = (page: Page) => page.route('**/photos.bin', async (r) => r.fulfill({ body: Buffer.from(await pack({ 'tpc-i42': PIXEL, 'tpc-tibase': PIXEL }, PASSWORD)) }))

const axe = async (page: Page) => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

test('protetyka: Ø3,8 Regular → korona przykręcana', async ({ page }) => {
  await page.goto('./')
  await axe(page)
  await page.getByRole('link', { name: /Tapered Pro Conical/ }).click()
  await page.getByRole('group', { name: 'Platforma Regular' }).getByRole('link', { name: '3,8' }).click()
  await axe(page)
  await page.getByRole('link', { name: /Korona przykręcana/ }).click()
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Baza tytanowa antyrotacyjna' }) })
  await expect(card.locator('.torque')).toContainText('20 Ncm')
  await card.getByText('Kody i szczegóły').click()
  await card.getByRole('group', { name: 'Wysokość dziąsłowa' }).getByRole('button', { name: '3 mm' }).click()
  await card.getByRole('group', { name: 'Wysokość trzonu' }).getByRole('button', { name: '6,5 mm' }).click()
  await expect(card.locator('.codes li')).toHaveText([/CRTE3T/])
  await expect(page.getByText('CNTE3T')).toHaveCount(0)
  await axe(page)
  await page.goto('./')
  await page.getByRole('navigation', { name: 'Ostatnio używane' }).getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Korona przykręcana')
})

test('chirurgia: Ø4,2, kość gęsta', async ({ page }) => {
  await page.goto('./#/tpc/ch')
  await page.getByRole('group', { name: 'Platforma Regular' }).getByRole('link', { name: '4,2', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Kość i protokół' })).toBeInViewport()
  await page.getByRole('button', { name: '12 mm' }).click()
  await page.getByRole('link', { name: /Kość gęsta/ }).click()
  await expect(page.getByText('CTA4212')).toBeVisible()
  await expect(page.locator('.steps li')).toHaveText([/TSD2020PD/, /TSD2032SB/, /TSD2037DB/])
  await expect(page.getByText('136 Ncm')).toBeVisible()
  await axe(page)
})

test('szukanie po kodzie', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('searchbox').fill('cr17 mu3')
  await expect(page.getByRole('heading', { name: 'Multi-unit kątowy' })).toBeVisible()
  await expect(page.getByText('platforma Regular')).toBeVisible()
  await page.getByRole('searchbox').fill('xyz123')
  await expect(page.getByText('Nie ma takiego kodu')).toBeVisible()
})

test.describe('zdjęcia', () => {
  test.use({ serviceWorkers: 'block' }) // żeby podmiana paczki działała
  test('złe hasło, dobre hasło, pamięć po odświeżeniu', async ({ page }) => {
    await testPack(page)
    await page.goto('./')
    await page.getByLabel('Hasło do zdjęć').fill('zle')
    await page.getByRole('button', { name: 'Pokaż' }).click()
    await expect(page.getByText('Hasło się nie zgadza')).toBeVisible()
    await page.getByLabel('Hasło do zdjęć').fill('TEST owe2hasl')
    await page.getByRole('button', { name: 'Pokaż' }).click()
    await expect(page.getByLabel('Hasło do zdjęć')).toHaveCount(0)
    await page.goto('./#/tpc/p/38r/przykrecana')
    await page.reload()
    await page.getByRole('button', { name: 'Powiększ zdjęcie: Baza tytanowa antyrotacyjna' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Zamknij' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})

// Wyłączony serwer zamiast trybu offline: działa tak samo w Chrome i w WebKit, więc iPhone nie jest pominięty.
test('działa bez internetu', async ({ page, bledy }) => {
  const server = await preview({ preview: { port: 4300 + test.info().workerIndex }, logLevel: 'silent' })
  const url = server.resolvedUrls!.local[0]
  await page.goto(url)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await server.close()
  expect(await fetch(url).then(() => 'serwer działa', () => 'serwer wyłączony')).toBe('serwer wyłączony')
  await page.reload()
  await page.getByRole('link', { name: /Tapered Pro Conical/ }).click()
  await expect(page.getByRole('heading', { name: 'Średnica implantu' })).toBeVisible()
  expect(await page.evaluate(async () => (await fetch('photos.bin')).ok)).toBe(true)
  expect(bledy).toEqual([])
})

test('pasek pod kciukiem przenosi do działu', async ({ page }) => {
  await page.goto('./#/tpc/p/42/most')
  await expect(page.getByRole('heading', { name: 'Narzędzia' })).not.toBeInViewport()
  await page.getByRole('navigation', { name: 'Przejdź do działu' }).getByRole('button', { name: 'Narzędzia' }).click()
  await expect(page.getByRole('heading', { name: 'Narzędzia' })).toBeInViewport()
})

test('PrimeTaper: Ø5,4 pokazuje części L i ostrzega przed XL', async ({ page }) => {
  await page.goto('./#/ev/p')
  await page.getByRole('group', { name: 'Platforma L' }).getByRole('link', { name: '5,4' }).click()
  await axe(page)
  await page.getByRole('link', { name: /Korona przykręcana/ }).click()
  await expect(page.getByText(/Astra Tech EV Ø5,4 ma XL/)).toBeVisible()
  await expect(page.getByText('68012091')).toBeVisible()
  await expect(page.getByText('68012089')).toHaveCount(0)
  await axe(page)
  await page.goto('./#/ev/ch/54/zalecany')
  await expect(page.locator('.steps li').last()).toContainText('Tylko kość korowa: wiertło 7')
  await expect(page.getByRole('group', { name: 'Platforma XS' })).toHaveCount(0)
  await axe(page)
  await page.goto('./#/ev/p/30/proteza')
  await expect(page.getByText(/nie ma wersji XS/)).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(0)
})

test('Neodent: bez pytania o średnicę, prosty 32 i kątowy 20 Ncm; Ø6,0 bez kości I i II', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: /Helix GM/ }).click()
  await expect(page.getByRole('heading', { name: 'Średnica implantu' })).toHaveCount(0)
  await axe(page)
  await page.getByRole('link', { name: /Most przykręcany/ }).click()
  const card = (name: string) => page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) })
  await expect(card('Scanbody na Mini Conical').locator('.torque')).toHaveText('Ręcznieśrubokręt Neo z uchwytem ręcznym')
  await expect(page.getByRole('region', { name: 'Momenty dokręcania' })).toContainText(/Ręcznie.*Scanbody na implant/)
  await expect(card('Mini Conical prosty').locator('.torque')).toContainText('32 Ncmśrubokręt sześciokątny')
  await expect(card('Mini Conical kątowy 17° i 30°').locator('.torque')).toContainText('20 Ncmśrubokręt Neo')
  await axe(page)
  await page.goto('./#/neo/ch/60')
  await expect(page.getByRole('link', { name: /Kość III i IV/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Kość I i II/ })).toHaveCount(0)
  await page.goto('./#/neo/ch/43/gesta')
  await page.getByRole('button', { name: '10 mm' }).click()
  await expect(page.getByText('140.949 / 109.949')).toBeVisible()
  await expect(page.locator('.steps li').last()).toContainText('103.516')
  await axe(page)
})

const RESULTS = ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa', 'gojenie']
const SCREENS = {
  start: [''],
  tpc: ['tpc/p/42', 'tpc/ch/42/gesta', 'tpc/ch/33/pelny', 'tpc/kontrola', ...RESULTS.map((r) => `tpc/p/42/${r}`)],
  ev: ['ev/p/54', 'ev/ch/54/bardzo-gesta', 'ev/kontrola', 'ev/p/30/proteza', ...RESULTS.map((r) => `ev/p/54/${r}`)],
  neo: ['neo/p', 'neo/p/60', 'neo/ch/50/gesta', 'neo/ch/70/miekka', 'neo/kontrola', ...RESULTS.map((r) => `neo/p/gm/${r}`)],
}
const SIZES = [
  // 17 px to domyślny tekst iPhone'a, 23 px największy zwykły; 320 px to też powiększenie 400% na komputerze.
  { width: 0, px: 17 }, { width: 0, px: 23 }, { width: 320, px: 17 }, { width: 768, px: 17 }, { width: 1440, px: 17 },
]
const show = async (page: Page, path: string) => {
  await page.goto(`./#/${path}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

for (const [name, paths] of Object.entries(SCREENS)) {
  test(`${name}: układ na telefonie, tablecie i komputerze`, async ({ page }) => {
    test.slow()
    const phone = page.viewportSize()!
    for (const { width, px } of SIZES) {
      await page.setViewportSize({ width: width || phone.width, height: phone.height })
      for (const path of paths) {
        await show(page, path)
        // Verdana: szeroki krój, zapas na inne telefony.
        await page.addStyleTag({ content: `html { font-size: ${px}px !important } body { font-family: Verdana, sans-serif !important } *, ::details-content { transition: none !important }` })
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true }))
        expect.soft(await layout(page), `${path || 'start'}, ${width || 'telefon'}, tekst ${px}px`).toEqual([])
      }
    }
  })

  test(`${name}: dostępność każdego ekranu, jasny i ciemny`, async ({ page }) => {
    test.slow()
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      for (const path of paths) { await show(page, path); await axe(page) }
    }
  })
}

test('kontrola reguł: celowo zepsuta strona zgłasza każdy rodzaj błędu', async ({ page }) => {
  await page.setContent(`<meta name="viewport" content="width=device-width"><div id="root">
    <p style="width:3000px">za szeroki</p><p style="width:60px;overflow:hidden;white-space:nowrap">tekst obcięty w połowie</p>
    <button style="height:20px">mały</button><div><div>pierwszy</div><div style="margin-top:-12px">drugi</div></div></div>`)
  const found = await layout(page)
  for (const rule of ['poza ekranem', 'obcięte', 'cel poniżej 44 px', 'nachodzi']) expect(found.filter((f) => f.startsWith(rule)), rule).not.toEqual([])
})

// Oczekiwane wartości test składa sam z danych, bez funkcji aplikacji, i porównuje z tym, co widać na ekranie.
for (const s of SYSTEMS) test(`${s.id}: na ekranie jest dokładnie to, co w danych`, async ({ page }) => {
  test.slow()
  for (const i of s.implants) {
    if (i.lengths.length === 0 || s.platforms.length > 1) for (const r of RESULTS) {
      await show(page, `${s.id}/p/${i.key}/${r}`)
      const want = s.gaps?.some((g) => g.platform === i.platform && g.restoration === r) ? [] : s.parts
        .filter((p) => (p.for as string[]).includes(r) && p.variants.some((v) => !v.p || v.p === i.platform))
        .map((p) => `${p.name} | ${!p.torque ? '' : p.torque.ncm ? `${p.torque.ncm} Ncm${p.torque.hand ? ', ręcznie' : ''}` : p.torque.hand ? 'Ręcznie' : 'Bez śruby'} | ${p.torque?.driver ?? ''}`)
      const got = await page.getByRole('article').evaluateAll((l) => l.map((a) => `${a.querySelector('h3')!.textContent} | ${a.querySelector('.torque b')?.textContent ?? ''} | ${a.querySelector('.torque span')?.textContent ?? ''}`))
      expect(got.sort(), `${i.key} ${r}`).toEqual(want.sort())
    }
    for (const [k, steps] of Object.entries(s.drills[i.key] ?? {})) {
      await show(page, `${s.id}/ch/${i.key}/${k}`)
      const got = await page.locator('.steps li').allTextContents()
      expect(got.length, `${i.key} ${k}`).toBe(steps.length)
      steps.forEach((d, n) => { expect(got[n]).toContain(d.name); expect(got[n]).toContain(d.rpm); if (d.code) expect(got[n]).toContain(d.code) })
    }
  }
})

test('nieznany adres nie psuje aplikacji', async ({ page }) => {
  for (const [path, title] of [['xyz', 'Implanty'], ['tpc/p/99/most', 'Tapered Pro Conical'], ['ev/ch/54/xyz', 'PrimeTaper EV'], ['neo/p/gm/xyz', 'Helix GM']]) {
    await show(page, path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  }
})

test('ostatnia karta nie chowa się pod dolnym paskiem', async ({ page }) => {
  for (const path of ['tpc/p/42/most', 'neo/ch/43/gesta']) {
    await show(page, path)
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
    const last = (await page.locator('main .card').last().boundingBox())!, dock = (await page.locator('.dock').boundingBox())!
    expect(last.y + last.height, path).toBeLessThanOrEqual(dock.y)
  }
})
