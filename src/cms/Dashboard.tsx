import type { ServerComponentProps } from 'payload'
import { canRelease, hasRole } from './access'
import { checksum, draftSite, latestRelease } from './store'
import { ContentError } from './validate'
import ReleaseControls from './ReleaseControls'

export default async function Dashboard({payload,user}: ServerComponentProps) {
  if (!user || !payload) return null
  const finance = hasRole(user,'admin','finance')
  const content = hasRole(user,'admin','publisher','editor','observer')
  if (!content && !finance) return null
  const head = content ? await latestRelease(payload) : undefined
  let hash: string | undefined
  let issue = ''
  const publisher = canRelease(user)
  if (publisher) {
    try { hash = checksum(await draftSite(payload,user,undefined,false)) }
    catch (e) { issue = e instanceof ContentError ? e.message : 'The working copy could not be validated.' }
  }
  const history = publisher && head ? (await payload.find({collection:'site-releases',sort:'-revision',limit:100,depth:0,
    overrideAccess:false,user,where:{revision:{less_than:head.revision}}, select:{revision:true,checksum:true}})).docs : []
  return <section aria-label="Staff workspace" className="staff-workspace">
    {content && <><h2>Website publication</h2><p>{head ? 'Active release ' + head.revision + '.' : 'The website has no active release.'}
      {hasRole(user,'admin','publisher','editor') && <> <a href="/?preview=1">Preview saved changes</a></>}</p></>}
    {issue && <p role="status">{issue}</p>}
    {publisher && <ReleaseControls revision={Number(head?.revision ?? 0)} draftChecksum={hash}
      history={history.map(row => ({revision:Number(row.revision),checksum:String(row.checksum)}))}/>}
    {finance && <p><a href="/finance-office">Open finance desk</a></p>}
  </section>
}
