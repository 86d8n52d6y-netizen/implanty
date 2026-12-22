import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { pack } from '../scripts/pack.mjs'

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

test('działa bez internetu', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright WebKit nie obsługuje trybu offline z service workerem')
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('link', { name: /Tapered Pro Conical/ }).click()
  await expect(page.getByRole('heading', { name: 'Średnica implantu' })).toBeVisible()
  expect(await page.evaluate(async () => (await fetch('photos.bin')).ok)).toBe(true)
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
for (const [name, paths] of Object.entries(SCREENS)) test(`${name}: każdy ekran mieści się na szerokość, także przy powiększonym tekście`, async ({ page }) => {
  // Verdana: szeroki krój, zapas na inne telefony. 17 px to domyślny tekst iPhone'a, 23 px największy zwykły; przeglądarka testowa ma mniejszy.
  for (const px of [17, 23]) for (const path of paths) {
    await page.goto(`./#/${path}`)
    await page.addStyleTag({ content: `html { font-size: ${px}px !important } body { font-family: Verdana, sans-serif !important }` })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true }))
    const wide = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 || (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')).map((e) => `${e.tagName}.${e.className} ${e.textContent?.slice(0, 40)}`))
    expect(wide, `${path} ${px}px`).toEqual([])
  }
})
