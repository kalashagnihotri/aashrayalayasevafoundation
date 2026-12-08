import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanPage, cleanSite, referencedFiles } from '@/cms/validate'
import { checksum } from '@/cms/store'
import { illustrations } from '@/content/assets'
import { defaultTheme } from '@/cms/types'
import { renderCinematic } from '@/design/cinematic/render'
import { cinematicChapters, cinematicPhotoSlots } from '@/design/cinematic/settings'

test('cinematic preview renders editable text in initial HTML and keeps the motion slots', () => {
  const site = cleanSite([{ path: '/', title: '<em>Editable</em>', intro: 'A short introduction.', sections: [] }], {
    navigation: [{ label: 'Our purpose', href: '/' }], footer: 'Aashrayalaya',
    theme: { ...defaultTheme, motion: 'off' },
  }, true)
  const html = renderCinematic(site)
  assert.ok(html)
  assert.match(html, /<h1>&lt;em&gt;Editable&lt;\/em&gt;<\/h1>/)
  assert.match(html, /<body data-motion="off">/)
  assert.equal((html.match(/<section class="scene/g) ?? []).length, 8)
  assert.equal((html.match(/class="marker"/g) ?? []).length, 8)
  const data = html.match(/id="cinematic-data" type="application\/json">(.*?)<\/script>/)?.[1]
  assert.ok(data)
  assert.equal(JSON.parse(data).photos.length, 5)
  assert.doesNotMatch(html, /%%\w+%%|https:\/\/images\.pexels\.com/)
})

const home = { path: '/', title: 'A place to belong.', intro: 'A short introduction.', sections: [] }
const settings = { navigation: [{ label: 'Home', href: '/' }], footer: 'Aashrayalaya', theme: defaultTheme }

test('all chapter timings and photo slots render in their fixed order', () => {
  const chapters = Object.fromEntries(cinematicChapters.map(({ key }, index) => [key, {
    title: `Heading ${index + 1}`, label: `Chapter ${index + 1}`, eyebrow: `Eyebrow ${index + 1}`,
    body: `Chapter body ${index + 1}`, scrollScreens: 2 + index / 10,
    ...(key === 'values' && { line1: 'Respect.', line2: 'Choice.', line3: 'Company.' }),
  }]))
  const photos = Object.fromEntries(cinematicPhotoSlots.map(({ key }, index) => [key, {
    image: illustrations[index].default.url, caption: `Frame ${index + 1}`,
    imageAlt: `Image description ${index + 1}`, focalX: 0, focalY: 1,
  }]))
  const site = cleanSite([{ ...home, cinematic: { chapters, photos } }], settings)
  const html = renderCinematic(site)!
  assert.deepEqual([...html.matchAll(/id="anchor-([a-z-]+)" style="--span:([0-9.]+)"/g)].map(([, id, span]) => [id, Number(span)]), [
    ['home', 2], ['mission', 2.1], ['memories', 2.2], ['reel', 2.3], ['home-life', 2.4], ['values', 2.5], ['roots', 2.6], ['participate', 2.7],
  ])
  assert.deepEqual([...html.matchAll(/class="value-line">([^<]+)/g)].map(([, line]) => line), ['Respect.', 'Choice.', 'Company.'])
  assert.match(html, /<h1>Heading 1<\/h1>/)
  assert.match(html, /Chapter body 8/)
  const data = JSON.parse(html.match(/id="cinematic-data" type="application\/json">(.*?)<\/script>/)![1])
  assert.deepEqual(data.names, cinematicChapters.map((_, index) => `Chapter ${index + 1}`))
  assert.deepEqual(data.photos.map((photo: { src: string; title: string; alt: string; origin: string }) =>
    [photo.src, photo.title, photo.alt, photo.origin]
  ), cinematicPhotoSlots.map((_, index) => [illustrations[index].default.url, `Frame ${index + 1}`, `Image description ${index + 1}`, '0% 100%']))
  const snapshot = JSON.parse(JSON.stringify(site))
  assert.equal(checksum(cleanSite(snapshot.pages, snapshot, false, true)), checksum(site))
})

test('cinematic publication validates timing and media without changing existing release checksums', () => {
  const blank = { chapters: { home: { title: '', scrollScreens: null } }, photos: { hills: { image: null } } }
  assert.equal(checksum(cleanSite([{ ...home, cinematic: blank }], settings)), checksum(cleanSite([home], settings)))
  for (const scrollScreens of [0.49, 5.01, Number.NaN, '1.5']) {
    assert.throws(() => cleanPage({ ...home, cinematic: { chapters: { home: { scrollScreens } } } }), /scroll distance/)
  }
  assert.throws(() => cleanPage({ ...home, cinematic: { chapters: { participate: { scrollScreens: 1 } } } }), /scroll distance/)
  const filename = '01234567-89ab-4def-8abc-0123456789ab.webp'
  const withAsset = (status: string) => ({
    ...home, cinematic: { photos: { room: { asset: { filename, status, alt: 'Approved room illustration' } } } },
  })
  assert.throws(() => cleanPage(withAsset('pending')), /unapproved/)
  assert.throws(() => cleanPage(withAsset('withdrawn'), true), /withdrawn/)
  assert.equal(cleanPage(withAsset('pending'), true).cinematic?.photos?.room?.image, '/api/media/file/' + filename)
  const site = cleanSite([withAsset('approved')], settings)
  assert.deepEqual([...referencedFiles(site)], [filename])
  const snapshot = JSON.parse(JSON.stringify(site))
  assert.equal(checksum(cleanSite(snapshot.pages, snapshot, false, true)), checksum(site))
})
