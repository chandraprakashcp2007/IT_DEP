import { expect, test, type Page } from '@playwright/test'

/**
 * End-to-end student journey. Runs against `npm run preview` by default,
 * or against any deployment with BASE_URL=https://… npm run test:e2e
 */

const STORAGE_KEY = 'kiot-futureverse:v1'
const WORLDS = ['cyber', 'code', 'circuit', 'brain', 'explorer']

/** A saved profile with every level completed (mirrors the app's storage schema). */
function completedState(name: string) {
  const key = name.toLowerCase().replace(/[^a-z]/g, '')
  const levels: Record<string, unknown> = {}
  for (const w of WORLDS) for (let i = 0; i < 5; i++) levels[`${w}:${i}`] = { completed: true, best: 420, flawless: true, plays: 1 }
  return JSON.stringify({
    v: 1,
    activeKey: key,
    settings: { muted: true, volume: 0.7, ambient: false, quality: 'balanced', qualityAuto: false },
    profiles: {
      [key]: {
        key, name, createdAt: new Date().toISOString(), levels, started: [], certificate: null,
        badges: ['first-mission', 'flawless', 'cyber-defender', 'code-explorer', 'circuit-master', 'logic-champion', 'future-innovator', 'grand-master'],
      },
    },
  })
}

async function seed(page: Page, state: string) {
  await page.addInitScript(([k, s]) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1') }
  }, [STORAGE_KEY, state] as const)
}

/** Collects console errors, uncaught exceptions and failed requests; asserted empty at the end of each test. */
function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`) })
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))
  page.on('requestfailed', (r) => {
    const why = r.failure()?.errorText ?? ''
    if (!why.includes('ERR_ABORTED')) errors.push(`[requestfailed] ${r.url()} ${why}`)
  })
  return errors
}

test('new student: intro → name entry → welcome → plays a level with correct scoring → progress survives refresh', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')

  // The intro may finish on its own on slow machines; skip it if it is still running
  await page.getByRole('button', { name: /skip intro/i }).click({ timeout: 10_000 }).catch(() => {})
  const nameInput = page.getByLabel('Your name')
  await expect(nameInput).toBeVisible({ timeout: 45_000 })

  // Validation: empty and markup input are rejected
  await page.getByRole('button', { name: /initialize my journey/i }).click()
  await expect(page.getByText(/please enter your name/i)).toBeVisible()
  await nameInput.fill('<img src=x onerror=alert(1)>')
  await page.getByRole('button', { name: /initialize my journey/i }).click()
  await expect(page.getByText(/english letters only/i)).toBeVisible()

  // Length limit is enforced
  const maxLen = await nameInput.getAttribute('maxlength')
  expect(Number(maxLen)).toBeGreaterThan(0)

  await nameInput.fill('Test Student')
  await page.getByRole('button', { name: /initialize my journey/i }).click()
  // Personalised welcome after the access-scan animation
  await expect(page.getByText(/welcome,/i).first()).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText(/test/i).first()).toBeVisible()
  await page.getByRole('button', { name: /let.s begin/i }).click({ timeout: 30_000 })

  // Dashboard → Cyber world → Level 1
  await page.locator('article').first().getByRole('button').click({ timeout: 45_000 })
  await page.getByTestId('level-0').click({ timeout: 45_000 })
  await page.getByTestId('start-mission').click()

  // One wrong answer first: 'password123' is weak, try STRONG
  await page.getByTestId('item-p1').click()
  await page.getByTestId('bin-strong').click()
  await expect(page.getByTestId('feedback-bad')).toBeVisible()

  const answers: Record<string, string> = { p1: 'weak', p2: 'strong', p3: 'weak', p4: 'strong', p5: 'weak', p6: 'strong', p7: 'weak', p8: 'weak' }
  for (const [item, bin] of Object.entries(answers)) {
    await page.getByTestId(`item-${item}`).click()
    await page.getByTestId(`bin-${bin}`).click()
  }
  // 7 first-try answers × 100 + 1 retry × 50
  await expect(page.getByTestId('hud-score')).toHaveText('750')
  await expect(page.getByTestId('level-complete')).toBeVisible({ timeout: 45_000 })

  // Refresh: the student's profile and progress are restored from this browser
  await page.reload()
  await expect(page.getByText(/test/i).first()).toBeVisible({ timeout: 45_000 })
  await expect(page.getByLabel('Your name')).toHaveCount(0)

  expect(errors, errors.join('\n')).toEqual([])
})

test('completed student: certificate PDF downloads → farewell → logout clears the session', async ({ page }) => {
  const errors = watchErrors(page)
  await seed(page, completedState('Anu-Priya D\'Souza'))
  await page.goto('/')

  await page.getByRole('button', { name: 'Certificate' }).first().click({ timeout: 45_000 })
  await expect(page.getByTestId('certificate-name')).toHaveText("Anu-Priya D'Souza")

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-pdf').click()])
  expect(download.suggestedFilename()).toBe("KIOT-Futureverse-Certificate-Anu-Priya-D-Souza.pdf")
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const c of stream) chunks.push(c as Buffer)
  const pdf = Buffer.concat(chunks)
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
  expect(pdf.length).toBeGreaterThan(3_000)
  expect(pdf.subarray(-6).toString()).toContain('%%EOF')
  expect(pdf.toString('latin1')).toMatch(/\/Type\s*\/Page\b/)

  await page.getByRole('button', { name: /finish journey/i }).click()
  await page.getByRole('button', { name: /exit experience/i }).click({ timeout: 45_000 })
  await expect(page.getByRole('heading', { name: /goodbye,\s*anu/i })).toBeVisible({ timeout: 45_000 })

  // After logout a refresh must not drop the next visitor into this student's dashboard
  await page.reload()
  await expect(page.getByRole('button', { name: 'Certificate' })).toHaveCount(0)

  expect(errors, errors.join('\n')).toEqual([])
})

test('mobile layout: dashboard fits a phone screen without horizontal scrolling', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  const errors = watchErrors(page)
  await seed(page, completedState('Mobile Student'))
  await page.goto('/')
  await expect(page.locator('article').first()).toBeVisible({ timeout: 45_000 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  expect(errors, errors.join('\n')).toEqual([])
  await ctx.close()
})
