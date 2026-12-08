export const cinematicChapters = [
  { key: 'home', label: 'Opening', titleLimit: 58, bodyLimit: 175 },
  { key: 'mission', label: 'Our purpose', titleLimit: 56, bodyLimit: 165 },
  { key: 'memories', label: 'The little things', titleLimit: 56, bodyLimit: 155 },
  { key: 'reel', label: 'A life in frames', titleLimit: 58, bodyLimit: 155 },
  { key: 'homeLife', label: 'The home we envision', titleLimit: 56, bodyLimit: 165 },
  { key: 'values', label: 'Our promise', titleLimit: 0, bodyLimit: 165 },
  { key: 'roots', label: 'Where it begins', titleLimit: 56, bodyLimit: 165 },
  { key: 'participate', label: 'Get involved', titleLimit: 48, bodyLimit: 145 },
] as const

export const cinematicPhotoSlots = [
  { key: 'hills', label: 'Opening landscape' },
  { key: 'portrait', label: 'Portrait' },
  { key: 'hands', label: 'Care and connection' },
  { key: 'room', label: 'Home interior' },
  { key: 'village', label: 'Closing landscape' },
] as const

export const cinematicValueLines = ['line1', 'line2', 'line3'] as const
export const scrollLimits = (key: CinematicChapterKey) => ({
  min: key === 'participate' ? 1.25 : .5,
  max: 5,
})

type CinematicChapterKey = (typeof cinematicChapters)[number]['key']
type CinematicPhotoKey = (typeof cinematicPhotoSlots)[number]['key']

interface CinematicChapter {
  label?: string
  eyebrow?: string
  title?: string
  body?: string
  line1?: string
  line2?: string
  line3?: string
  scrollScreens?: number
}

export interface CinematicPhoto {
  image?: string
  imageAlt?: string
  caption?: string
  focalX?: number
  focalY?: number
}

export interface CinematicSettings {
  chapters?: Partial<Record<CinematicChapterKey, CinematicChapter>>
  photos?: Partial<Record<CinematicPhotoKey, CinematicPhoto>>
}

export function fitsStage(value: string, maxLength: number, longestWord = 24) {
  return value.length <= maxLength && value.split(/\s+/).every(word => word.length <= longestWord)
}
