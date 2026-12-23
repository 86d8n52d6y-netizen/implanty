import { existsSync, readFileSync } from 'node:fs'
import { expect } from '@playwright/test'
import { SYSTEMS } from '../src/data/index.ts'
import { PASSWORD, show, test, testPack } from './pomoc.ts'

// Repo jest publiczne, więc zamiast zdjęć producentów wszędzie jest ikona aplikacji.
const ICON = readFileSync('public/apple-touch-icon.png', 'base64')
const PHOTOS = Object.fromEntries(SYSTEMS.flatMap((s) => [s, ...s.parts, ...s.implants, ...s.platforms]).flatMap((x) => ('photo' in x && x.photo ? [[x.photo, ICON]] : [])))

const SCREENS = { start: '', srednica: 'tpc/p/42', korona: 'tpc/p/42/przykrecana', most: 'neo/p/gm/most', wiertla: 'ev/ch/42/zalecany', kontrola: 'tpc/kontrola' }
const VIEWS = {
  iphone: [{ name: 'telefon-jasny', width: 402, dark: false }, { name: 'telefon-ciemny', width: 402, dark: true }],
  chrome: [{ name: 'tablet', width: 768, dark: false }, { name: 'komputer', width: 1440, dark: false }],
}

test.use({ serviceWorkers: 'block' })

for (const [screen, path] of Object.entries(SCREENS)) test(`wygląd: ${screen}`, async ({ page }, info) => {
  await testPack(page, PHOTOS)
  await page.addInitScript((p) => localStorage.setItem('implanty.haslo', p), PASSWORD)
  if (!path) await show(page, 'tpc/p/42/przykrecana') // żeby na starcie było coś w „Ostatnio używane”
  const resize = async (width: number, height: number) => {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height])
  }
  for (const { name, width, dark } of VIEWS[info.project.name as keyof typeof VIEWS]) {
    await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' })
    await show(page, path)
    // WebKit na Macu ma tekst systemowy 13 px, prawdziwy iPhone 17 px.
    if (info.project.name === 'iphone') await page.addStyleTag({ content: 'html { font-size: 17px !important }' })
    await resize(width, 800)
    await expect(page.getByLabel('Hasło do zdjęć')).toHaveCount(0)
    // Okno wysokie jak cała strona zamiast `fullPage`, bo tam dolny pasek ląduje w połowie obrazka.
    await resize(width, await page.evaluate(() => document.body.offsetHeight))
    await page.evaluate(() => scrollTo(0, 0))
    const file = `${screen}-${name}.png`
    const options = { animations: 'disabled', caret: 'hide', scale: 'css' } as const
    if (existsSync(`e2e/wzorce/${file}`)) await expect.soft(page).toHaveScreenshot(file, options)
    else {
      await page.screenshot({ path: `wzorce-oczekujace/${file}`, ...options })
      info.annotations.push({ type: 'BLOCKED', description: `brak zatwierdzonego wzorca: wzorce-oczekujace/${file}` })
    }
  }
})
