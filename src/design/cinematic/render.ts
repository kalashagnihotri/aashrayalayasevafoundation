import type { ImageData, SiteData } from '@/cms/types'
import { brandAssets, illustration, illustrationByUrl } from '@/content/assets'
import chapters from './content.json'
import { documentTemplate } from './document'
import { cinematicChapters, cinematicValueLines, fitsStage, type CinematicPhoto } from './settings'

const escapeMarkup = (value: string) => value.replace(/[&<>"']/g, character => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!
))

function photo(fallbackId: string, title: string, source?: ImageData, settings?: CinematicPhoto) {
  const image = settings?.image ? settings : source?.image ? source : illustration(fallbackId)
  const src = image.image!
  const bundled = illustrationByUrl.get(src)
  const variants = bundled?.variants.filter(variant => variant.url.endsWith('.webp'))
  const srcset = variants?.flatMap(variant => 'width' in variant ? [`${variant.url} ${variant.width}w`] : []).join(', ') ?? ''
  const x = settings?.focalX ?? image.focalX ?? bundled?.focal_point?.x ?? .5
  const y = settings?.focalY ?? image.focalY ?? bundled?.focal_point?.y ?? .5
  const pos = `${x * 100}% ${y * 100}%`
  return { src, srcset, sizes: '100vw', pos, origin: pos, title: settings?.caption ?? title, alt: settings?.imageAlt ?? image.imageAlt ?? title }
}

type Photo = ReturnType<typeof photo>

function imageElement(photo: Photo, className: string, { hero = false, decorative = false } = {}) {
  const sources = photo.srcset ? ` srcset="${escapeMarkup(photo.srcset)}" sizes="${photo.sizes}"` : ''
  const priority = hero ? 'fetchpriority="high"' : 'loading="lazy"'
  const alt = decorative ? '' : photo.alt
  return `<img class="${className}" src="${escapeMarkup(photo.src)}"${sources} style="object-position:${photo.pos}" alt="${escapeMarkup(alt)}" ${priority} decoding="async">`
}

const shortCopy = (value: string | undefined, maxLength: number) => value && fitsStage(value, maxLength) ? value : undefined

export function renderCinematic(site: SiteData) {
  const home = site.pages.find(page => page.path === '/')
  if (!home) return null

  const story = home.sections.find(section => section.kind === 'editorial')
  const gallery = home.sections.find(section => section.kind === 'gallery')
  const closer = home.sections.find(section => section.kind === 'closing')
  const slots = home.cinematic?.photos
  const hills = photo('H02', 'The hills', undefined, slots?.hills)
  const portrait = photo('H01', 'A familiar smile', home, slots?.portrait)
  const hands = photo('H03', 'A hand to hold', story, slots?.hands)
  const room = photo('H04-03', 'A place to rest', undefined, slots?.room)
  const village = photo('H05-ALT', 'A sense of belonging', undefined, slots?.village)
  const photos = [hills, portrait, hands, room, village]

  const existing = { home: { title: home.title, eyebrow: home.eyebrow, body: home.intro }, mission: story, reel: gallery, participate: closer }
  const resolved = cinematicChapters.map((chapter, index) => {
    const defaultCopy = chapters[index]
    const saved = home.cinematic?.chapters?.[chapter.key]
    const inherited = chapter.key in existing ? existing[chapter.key as keyof typeof existing] : undefined
    const title = saved?.title ?? shortCopy(inherited?.title, chapter.titleLimit)
    const eyebrow = saved?.eyebrow ?? (chapter.key === 'home' ? shortCopy(home.eyebrow, 90) : undefined) ?? defaultCopy.eyebrow
    const body = saved?.body ?? shortCopy(inherited?.body, chapter.bodyLimit) ?? defaultCopy.body
    const heading = title ? escapeMarkup(title) : defaultCopy.heading.map((part: {
      break?: boolean; text?: string; valueLine?: boolean; emphasis?: boolean
    }, line) => {
      if (part.break) return '<br>'
      if (part.valueLine) {
        const value = saved?.[cinematicValueLines[line]] ?? part.text ?? ''
        return `<span class="value-line">${escapeMarkup(value)}</span>`
      }
      const text = escapeMarkup(part.text ?? '')
      return part.emphasis ? `<em>${text}</em>` : text
    }).join(chapter.key === 'values' ? ' ' : '')
    return { label: saved?.label ?? title ?? defaultCopy.name, eyebrow, body, heading, span: saved?.scrollScreens ?? defaultCopy.scrollScreens }
  })

  const values: Record<string, string> = {
    TITLE: escapeMarkup(`${home.title} · Aashrayalaya`),
    DESCRIPTION: escapeMarkup(home.description ?? home.intro),
    MOTION: site.theme.motion === 'off' ? 'off' : 'on',
    BRAND: `<img src="${escapeMarkup(site.logo ?? brandAssets.emblem)}" class="brand-logo" alt=""><span class="wordmark"><span class="brand-word">AASHRAYALAYA</span> <small>SEVA FOUNDATION</small></span>`,
    LOCATION: escapeMarkup(site.footer),
    FOOTER_NOTE: 'This is a homepage preview. Concept illustrations represent the foundation’s vision.',
    COPYRIGHT: '© Aashrayalaya Seva Foundation',
    ACTIONS: '<a class="cta" href="/admissions">Explore admissions</a><a class="cta alt" href="/visit">Plan a visit</a>',
    IMAGE_hills: imageElement(hills, 'scene-backdrop', { hero: true, decorative: true }),
    IMAGE_portrait: imageElement(portrait, 'scene-backdrop', { decorative: true }),
    IMAGE_room: imageElement(room, 'scene-backdrop', { decorative: true }),
    IMAGE_village: imageElement(village, 'scene-backdrop', { decorative: true }),
    FRAME_hands: imageElement(hands, 'fallback-photo'),
    FRAME_village: imageElement(village, 'fallback-photo'),
    GALLERY: photos.slice(1).map(photo => `<figure>${imageElement(photo, 'gallery-image', { decorative: true })}<figcaption>${escapeMarkup(photo.title)}</figcaption></figure>`).join(''),
    MOTION_DATA: JSON.stringify({ names: resolved.map(chapter => chapter.label), photos }).replaceAll('<', '\\u003c'),
  }

  resolved.forEach((chapter, index) => {
    values[`CH${index}_EYEBROW`] = escapeMarkup(chapter.eyebrow)
    values[`CH${index}_BODY`] = escapeMarkup(chapter.body)
    values[`CH${index}_HEADING`] = chapter.heading
    values[`SPAN_${index}`] = String(chapter.span)
  })
  return documentTemplate.replace(/%%(\w+)%%/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`Unknown cinematic template field ${key}`)
    return values[key]
  })
}
