import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { pack } from '../scripts/pack.mjs'

const PASSWORD = 'testowe-haslo'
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
    await page.getByRole('button', { name: 'Pokaż zdjęcia' }).click()
    await expect(page.getByText('Hasło się nie zgadza')).toBeVisible()
    await page.getByLabel('Hasło do zdjęć').fill(PASSWORD)
    await page.getByRole('button', { name: 'Pokaż zdjęcia' }).click()
    await expect(page.getByLabel('Hasło do zdjęć')).toHaveCount(0)
    await page.reload()
    await page.getByRole('button', { name: /Powiększ zdjęcie: Implant/ }).click()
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

test('każdy ekran wyniku mieści się na szerokość telefonu', async ({ page }) => {
  for (const r of ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa', 'gojenie']) {
    await page.goto(`./#/tpc/p/42/${r}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), r).toBeLessThanOrEqual(0)
  }
})
