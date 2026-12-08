import { unstable_cache } from 'next/cache'
import { readSite } from '@/cms/read'
import { renderCinematic } from '@/design/cinematic/render'

const publishedHomepage = unstable_cache(async () => renderCinematic(await readSite()), ['cinematic-preview-document'], {
  tags: ['cinematic-preview-published'],
  revalidate: 300,
})

export async function GET(request: Request) {
  const draft = new URL(request.url).searchParams.get('preview') === '1'
  const document = draft ? renderCinematic(await readSite(true)) : await publishedHomepage()
  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  }
  return new Response(document ?? 'Homepage unavailable.', { status: document ? 200 : 404, headers })
}
