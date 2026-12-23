import { expect, test as base, type Page } from '@playwright/test'
import { pack } from '../scripts/pack.mjs'

/** Metoda z Gabinetu: błąd w konsoli, wyjątek albo HTTP ≥ 400 w dowolnym teście to FAIL. */
export const test = base.extend<{ bledy: string[] }>({
  bledy: [async ({ page }, use) => {
    const list: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') list.push(`konsola: ${m.text()}`) })
    page.on('pageerror', (e) => { list.push(`wyjątek: ${e.message}`) })
    page.on('response', (r) => { if (r.status() >= 400) list.push(`HTTP ${r.status()} ${r.url()}`) })
    await use(list)
    expect(list).toEqual([])
  }, { auto: true }],
})

export const show = async (page: Page, path: string) => {
  await page.goto(`./#/${path}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

export const PASSWORD = 'test-owe2-hasl'
/** Podstawia paczkę zdjęć z hasłem testowym. Wymaga `serviceWorkers: 'block'`. */
export const testPack = (page: Page, files: Record<string, string>) => page.route('**/photos.bin', async (r) => r.fulfill({ body: Buffer.from(await pack(files, PASSWORD)) }))

/** Naruszenia reguł układu na otwartym ekranie. Że reguły coś wykrywają, dowodzi test „kontrola reguł”. */
export const layout = (page: Page) => page.evaluate(() => {
  const name = (e: Element) => `${e.tagName.toLowerCase()} „${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 30)}”`
  const seen = (e: Element) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0
  const box = (e: Element) => e.getBoundingClientRect()
  const all = [...document.querySelectorAll('#root *')].filter(seen)
  const out = all.filter((e) => !e.closest('.dock') && (box(e).right > innerWidth + 1 || box(e).left < -1)).map((e) => `poza ekranem: ${name(e)}`)
  const cut = all.filter((e) => !e.closest('.dock') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => `obcięte: ${name(e)}`)
  // Link w zdaniu może być niższy (WCAG 2.5.8), każdy inny cel ma 44 px.
  const small = all.filter((e) => e.matches('a, button, summary, input') && !e.closest('p') && (box(e).height < 43.5 || box(e).width < 43.5)).map((e) => `cel poniżej 44 px: ${name(e)} ${Math.round(box(e).width)}×${Math.round(box(e).height)}`)
  // Sąsiednie bloki z tekstem nie mogą na siebie wchodzić.
  const over = all.flatMap((p) => {
    const kids = [...p.children].filter((k) => seen(k) && k.textContent?.trim() && !['fixed', 'sticky', 'absolute'].includes(getComputedStyle(k).position) && getComputedStyle(k).display !== 'inline')
    return kids.slice(1).flatMap((b, i) => {
      const [r, s] = [box(kids[i]), box(b)]
      return Math.min(r.right, s.right) - Math.max(r.left, s.left) > 2 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 2 ? [`nachodzi: ${name(kids[i])} na ${name(b)}`] : []
    })
  })
  return [...out, ...cut, ...small, ...over]
})
