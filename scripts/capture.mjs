// Visual QA: captures every major screen at a given viewport and reports console errors.
// Usage: node scripts/capture.mjs [width] [height] [outDir] [--intro]
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const [w = '1440', h = '900', out = 'shots'] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const withIntro = process.argv.includes('--intro')
const onlyIntro = process.argv.includes('--only-intro')
const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
const W = Number(w), H = Number(h)
mkdirSync(out, { recursive: true })

const WORLDS = ['cyber', 'code', 'circuit', 'brain', 'explorer']
function seed(levels, name = 'Chandra Prakash') {
  const key = name.toLowerCase().replace(/[^a-z]/g, '')
  const lv = {}
  for (const wid of WORLDS) for (let i = 0; i < 5; i++) if (levels(wid, i)) lv[`${wid}:${i}`] = { completed: true, best: 420, flawless: i % 2 === 0, plays: 1 }
  const badges = ['first-mission', 'flawless']
  for (const [wid, b] of [['cyber', 'cyber-defender'], ['code', 'code-explorer'], ['circuit', 'circuit-master'], ['brain', 'logic-champion'], ['explorer', 'future-innovator']])
    if ([0, 1, 2, 3, 4].every((i) => lv[`${wid}:${i}`])) badges.push(b)
  if (Object.keys(lv).length === 25) badges.push('grand-master')
  return JSON.stringify({ v: 1, activeKey: key, settings: { muted: true, volume: 0.7, ambient: false, quality: 'high', qualityAuto: true },
    profiles: { [key]: { key, name, createdAt: new Date().toISOString(), levels: lv, badges, started: [], certificate: null } } })
}

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const errors = []
async function newPage(state) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 800 })
  if (state) await ctx.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('kiot-futureverse:v1', s); sessionStorage.setItem('seeded', '1') } }, state)
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`) })
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))
  page.on('requestfailed', (r) => errors.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`))
  return page
}
const shot = (page, name, full = false) => page.screenshot({ path: `${out}/${name}.png`, fullPage: full })

// 1. Intro (fresh visitor)
{
  const page = await newPage()
  await page.goto(BASE)
  if (withIntro) {
    for (const t of [0.9, 2.2, 3.4, 4.6, 5.4, 6.1, 6.55, 7.6, 9.2, 10.4]) {
      const p2 = await newPage()
      await p2.goto(`${BASE}/?introAt=${t}`)
      await p2.waitForTimeout(7000)
      await shot(p2, `01-intro-${String(t).replace('.', '_')}s`)
      await p2.context().close()
    }
  }
  await page.waitForTimeout(1500)
  if (onlyIntro) { await browser.close(); console.log(errors.join('\n') || 'No console errors.'); process.exit(0) }
  await page.getByRole('button', { name: /skip intro/i }).click({ force: true, timeout: 60000 })
  await page.waitForTimeout(1600)
  await shot(page, '02-entry')
  await page.getByRole('button', { name: /initialize my journey/i }).click()
  await page.waitForTimeout(500)
  await shot(page, '03-entry-error')
  await page.getByLabel('Your name').fill('Chandra Prakash')
  await page.getByRole('button', { name: /initialize my journey/i }).click()
  await page.waitForTimeout(1300)
  await shot(page, '04-scanning')
  await page.waitForTimeout(2600)
  await shot(page, '05-welcome')
  await page.waitForTimeout(3200)
  await shot(page, '06-mission-popup')
  await page.getByRole('button', { name: /let.s begin/i }).click()
  await page.waitForTimeout(2200)
  await shot(page, '07-dashboard-new')
  await shot(page, '07b-dashboard-new-full', true)
  await page.context().close()
}

// 2. Mid-progress dashboard, world hubs, every level in play
{
  const page = await newPage(seed((wid, i) => true))
  await page.goto(BASE)
  await page.waitForTimeout(2500)
  await shot(page, '08-dashboard-progress')
  for (const wid of WORLDS) {
    await page.evaluate(() => window.scrollTo(0, 0))
    const card = page.locator('article').filter({ hasText: wid === 'code' ? 'code_quest()' : '' }).nth(WORLDS.indexOf(wid) - (wid === 'code' ? 1 : 0))
    await page.locator('article').nth(WORLDS.indexOf(wid)).getByRole('button').click()
    await page.waitForTimeout(1800)
    await shot(page, `10-${wid}-hub`)
    for (let i = 0; i < 5; i++) {
      await page.getByTestId(`level-${i}`).click()
      await page.waitForTimeout(1100)
      if (i === 0) await shot(page, `11-${wid}-briefing`)
      await page.getByTestId('start-mission').click()
      await page.waitForTimeout(3200)
      await shot(page, `12-${wid}-L${i + 1}`)
      await page.getByRole('button', { name: 'Leave mission' }).click()
      await page.waitForTimeout(400)
      await page.getByRole('button', { name: /^leave mission$/i }).last().click()
      await page.waitForTimeout(1200)
    }
    await page.getByRole('button', { name: /all worlds/i }).click()
    await page.waitForTimeout(1500)
    void card
  }
  await page.getByRole('button', { name: 'Achievements' }).first().click()
  await page.waitForTimeout(1500)
  await shot(page, '20-achievements')
  await page.getByRole('button', { name: 'Certificate' }).first().click()
  await page.waitForTimeout(2500)
  await shot(page, '21-certificate')
  await page.getByRole('button', { name: /finish journey/i }).click()
  await page.waitForTimeout(4200)
  await shot(page, '22-farewell')
  await page.getByRole('button', { name: /exit experience/i }).click()
  await page.waitForTimeout(4800)
  await shot(page, '23-goodbye')
  await page.context().close()
}

// 3. Locked certificate + settings
{
  const page = await newPage(seed((wid, i) => wid === 'cyber' || (wid === 'code' && i < 2)))
  await page.goto(BASE)
  await page.waitForTimeout(2000)
  await page.getByRole('button', { name: 'Settings' }).first().click()
  await page.waitForTimeout(800)
  await shot(page, '24-settings')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Certificate' }).first().click()
  await page.waitForTimeout(1500)
  await shot(page, '25-certificate-locked')
  await page.context().close()
}

await browser.close()
console.log(errors.length ? `ERRORS (${errors.length}):\n${[...new Set(errors)].join('\n')}` : 'No console errors.')
