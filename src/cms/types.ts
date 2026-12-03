import { illustrations } from '@/content/assets'
export const sectionKinds = ['editorial', 'links', 'faq', 'gallery', 'shelter', 'pathways', 'care', 'notice', 'steps', 'stories'] as const
export const densities = ['compact', 'normal', 'airy'] as const
export type Density = typeof densities[number]

export interface SectionData {
  id?: string
  kind: string
  title: string
  body?: string
  href?: string
  label?: string
  image?: string
  imageAlt?: string
  imageCaption?: string
  focalX?: number
  focalY?: number
  video?: string
  videoTranscript?: string
  videoCaption?: string
  items?: { title: string; body: string; href?: string }[]
  density?: Density
  variant?: 'standard' | 'inset' | 'split'
  alignment?: 'start' | 'center'
  surface?: 'paper' | 'mist' | 'forest'
  mobileDensity?: Density
}

export interface PageData {
  path: string
  title: string
  intro: string
  eyebrow?: string
  description?: string
  image?: string
  imageAlt?: string
  imageCaption?: string
  focalX?: number
  focalY?: number
  heroPrimary?: { href:string; label:string }
  heroSecondary?: { href:string; label:string }
  sections: SectionData[]
}

export interface Theme {
  headingScale: number
  headingWeight: number
  motionDuration: number
  palette: 'forest' | 'clay' | 'ink'
  font: 'editorial' | 'humanist'
  density: Density
  bodySize: number
  accent: string
  surface: string
  ink: string
  motion: 'off' | 'low' | 'standard'
}

export interface SiteData {
  pages: PageData[]
  theme: Theme
  navigation: { label: string; href: string }[]
  footer: string
  logo?: string
}

export const defaultTheme: Theme = {
  headingScale:1, headingWeight:500, motionDuration:350,
  palette: 'forest', font: 'editorial', density: 'normal', bodySize: 18,
  accent: '#286046', surface: '#fcfaf3', ink: '#202f27', motion: 'low',
}
export const defaultNavigation = [
  { label: 'Our story', href: '/about' },
  { label: 'Care & life', href: '/care' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Get involved', href: '/get-involved' },
]
export const bundledImages = [
  ...illustrations.map(asset => asset.default.url),
  '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp',
  '/images/foundation.webp', '/images/emblem.webp',
]
export const defaultFooter = 'Aashrayalaya Seva Foundation · Mehre, Barsar, Hamirpur, Himachal Pradesh'
