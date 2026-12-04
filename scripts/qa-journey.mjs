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
async function passThrough(page, chapter, fraction) {
  await page.locator(`.journey-${chapter}`).evaluate((el, fraction) => {
    const entrance = scrollY + el.getBoundingClientRect().top - innerHeight
    scrollTo(0, entrance + (el.offsetHeight + innerHeight) * fraction)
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

      const petals = page.locator('.journey-flower-petal')
      assert.ok(await petals.last().evaluate(el => Number(getComputedStyle(el).opacity)) < 1)
      await page.locator('.journey-purpose-art').scrollIntoViewIfNeeded()
      await shot(page, `seva-opening-${width}`)
      await page.waitForFunction(() => [...document.querySelectorAll('.journey-flower-petal')]
        .every(petal => getComputedStyle(petal).opacity === '1'))
      await shot(page, `seva-open-${width}`)
      await advance(page, 'arrival', .04)
      assert.equal(await petals.last().evaluate(el => getComputedStyle(el).opacity), '1')

      const ridge = page.locator('.journey-ridge')
      const contours = page.locator('.journey-shelter-contours')
      const verticalOffset = el => new DOMMatrix(getComputedStyle(el).transform).m42
      await passThrough(page, 'shelter', .27)
      const ridgeStart = await ridge.evaluate(verticalOffset)
      const contoursStart = await contours.evaluate(verticalOffset)
      await passThrough(page, 'shelter', .52)
      assert.ok(await ridge.evaluate(verticalOffset) > ridgeStart)
      assert.ok(await contours.evaluate(verticalOffset) < contoursStart)
      assert.equal(await page.locator('.journey-shelter-stage').evaluate(el => getComputedStyle(el).position), 'relative')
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
      } else {
        const garden = page.getByRole('button', { name: 'An afternoon in the garden' })
        await garden.click()
        assert.equal(await garden.getAttribute('aria-pressed'), 'true')
        assert.equal(await selection.getAttribute('aria-valuetext'), 'An afternoon in the garden')
        await page.locator('.journey-plate[data-plate="1"]').evaluate(async plate => {
          await Promise.all(plate.getAnimations().map(animation => animation.finished))
        })
        assert.notEqual(await garden.evaluate(el => getComputedStyle(el.parentElement).transform), 'none')
      }
      await page.locator('.journey-life').evaluate(el => {
        const top = scrollY + el.getBoundingClientRect().top
        scrollTo(0, top + parseFloat(getComputedStyle(el).paddingTop) - 28)
      })
      await shot(page, `collage-${width}`)
      const lastLine = page.locator('.journey-invitation-contours path').last()
      assert.ok(await lastLine.evaluate(el => parseFloat(getComputedStyle(el).strokeDashoffset)) > 0)
      await passThrough(page, 'invitation', .45)
      await page.waitForFunction(() => {
        const path = document.querySelector('.journey-invitation-contours path:last-child')
        return parseFloat(getComputedStyle(path).strokeDashoffset) === 0
      })
      await shot(page, `invitation-${width}`)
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
  console.log('Reversible opening, one-time bloom and contour drawing, parallax, gallery input, still view and axe checks passed.')
} finally {
  await browser.close()
}
