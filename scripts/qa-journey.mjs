import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import axe from 'axe-core'

const origin = new URL(process.env.JOURNEY_QA_ORIGIN || 'http://127.0.0.1:3000')
assert.ok(['127.0.0.1', 'localhost'].includes(origin.hostname), 'Journey QA runs on loopback.')
const folder = process.env.JOURNEY_CAPTURE_DIR
if (folder) await mkdir(folder, { recursive: true })

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const widths = [320, 375, 390, 768, 1024, 1440, 1920]

async function shot(page, name, fullPage = false) {
  if (folder) await page.screenshot({ path: `${folder}/${name}.jpg`, fullPage, type: 'jpeg', quality: 88 })
}
async function advance(page, chapter, fraction) {
  await page.locator(`.journey-${chapter}`).evaluate((el, fraction) => {
    const top = scrollY + el.getBoundingClientRect().top
    scrollTo(0, top + Math.max(0, el.offsetHeight - innerHeight) * fraction)
  }, fraction)
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}
async function accessible(page) {
  await page.addScriptTag({content: axe.source})
  const issues = await page.evaluate(async () => (await window.axe.run({
    runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']},
  })).violations.map(issue => [issue.id, issue.nodes.map(node => node.target)]))
  assert.deepEqual(issues, [])
}
async function ready(page, reducedMotion) {
  const response = await page.goto(new URL('/design/journey', origin).href, { waitUntil: 'networkidle' })
  assert.equal(response.status(), 200)
  await page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager'
    await Promise.all([document.fonts.ready, ...Array.from(document.images, image => image.decode())])
  })
  if (!reducedMotion) await page.locator('.journey[data-motion="on"]').waitFor()
  assert.equal(await page.locator('canvas').count(), 0)
}

try {
  for (const width of widths) {
    const compact = width <= 390
    const page = await browser.newPage({ viewport: {width, height: compact ? 844 : 900}, hasTouch: compact, isMobile: compact })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await ready(page, false)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    if ([390,1440].includes(width)) {
      await shot(page, `arrival-${width}`)
      await accessible(page)
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content')
      await page.keyboard.press('Enter')
      assert.match(page.url(), /#content$/)

      await advance(page, 'arrival', .82)
      assert.equal(await page.locator('.journey-opening-title').evaluate(el => +getComputedStyle(el).opacity), 0)
      assert.equal(await page.locator('.journey-opening-next').evaluate(el => +getComputedStyle(el).opacity), 1)
      assert.ok(Math.abs(await page.locator('.journey-opening').evaluate(el => el.getBoundingClientRect().top)) < 2)
      await shot(page, `welcome-${width}`)
      await advance(page, 'arrival', .04)
      assert.equal(await page.locator('.journey-opening-title').evaluate(el => +getComputedStyle(el).opacity), 1)

      await advance(page, 'purpose', .29)
      await shot(page, `seva-opening-${width}`)
      await advance(page, 'purpose', .86)
      assert.equal(await page.locator('.journey-purpose-next').evaluate(el => +getComputedStyle(el).opacity), 1)
      await shot(page, `seva-open-${width}`)
      await advance(page, 'shelter', .83)
      assert.equal(await page.locator('.journey-shelter-last').evaluate(el => +getComputedStyle(el).opacity), 1)
      await shot(page, `foothills-${width}`)

      const selection = page.getByRole('slider', {name:/Explore daily life/})
      await selection.focus()
      await page.keyboard.press('End')
      await page.waitForFunction(() => document.querySelector('.journey-collage')?.getAttribute('data-selection') === '2')
      assert.equal(await selection.getAttribute('aria-valuetext'), 'A quiet place outside')
      const collage = page.locator('.journey-plates')
      if (compact) {
        assert.ok(await collage.evaluate(el => el.scrollLeft) > 0)
        await collage.evaluate(el => el.scrollTo(0,0))
        await page.waitForFunction(() => document.querySelector('.journey-collage')?.getAttribute('data-selection') === '0')
        const menu = page.locator('.concept-menu summary')
        await menu.press('Enter')
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('.concept-menu[open]').count(),0)
      }
      await page.locator('.journey-life').evaluate(el => {
        const top = scrollY + el.getBoundingClientRect().top
        scrollTo(0, top + parseFloat(getComputedStyle(el).paddingTop) - 28)
      })
      await shot(page, `collage-${width}`)
      await page.getByRole('button', { name: 'Still view' }).click()
      assert.equal(await page.locator('.journey[data-motion="on"]').count(), 0)
      assert.equal(await page.locator('.journey-progress').count(), 0)
      await page.getByRole('button', { name: 'Still view' }).click()
      await page.locator('.journey[data-motion="on"]').waitFor()
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.locator('.journey[data-motion="on"]').waitFor({ state:'detached' })
      assert.equal(await page.locator('.journey-progress').count(),0)
    }
    assert.deepEqual(errors, [])
    console.log(`${width}px · native scroll, no overflow or canvas`)
    await page.close()
  }

  for (const width of [390,1440]) {
    const page = await browser.newPage({viewport:{width,height:width === 390 ? 844 : 900}, reducedMotion:'reduce'})
    await ready(page, true)
    assert.equal(await page.locator('.journey[data-motion="on"]').count(),0)
    assert.equal(await page.getByRole('button', {name:'Still view'}).count(),0)
    await accessible(page)
    await shot(page,`still-full-${width}`,true)
    await page.close()
  }
  console.log('Scrub, reverse, touch gallery position, keyboard, still image mode and axe checks passed.')
} finally {
  await browser.close()
}
