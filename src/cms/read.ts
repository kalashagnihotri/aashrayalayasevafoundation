import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { hasRole } from './access'
import { draftSite, latestRelease } from './store'
import type { SiteData } from './types'

export async function readSite(preview = false): Promise<SiteData> {
  const payload = await getPayload({ config })
  if (preview) {
    const { user } = await payload.auth({ headers: await headers() })
    if (!user || !hasRole(user, 'admin','publisher','editor')) notFound()
    return draftSite(payload, user)
  }
  const release = await latestRelease(payload)
  if (!release || release.schemaVersion !== 1) notFound()
  return release.snapshot as unknown as SiteData
}
