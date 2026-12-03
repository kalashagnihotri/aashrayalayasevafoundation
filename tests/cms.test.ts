import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import pg from 'pg'
import {cleanPage,validateTheme} from '@/cms/validate'
import {defaultTheme} from '@/cms/types'

test('editorial validation rejects invalid links, disallowed fields and inaccessible colours',()=>{
  assert.throws(()=>cleanPage({path:'/api/file',title:'Example',intro:'Sample',sections:[]}),/lowercase public page/)
  assert.throws(()=>cleanPage({path:'/',title:'Example',intro:'Sample',sections:[{kind:'custom-script',title:'Invalid'}]}),/section type/)
  assert.throws(()=>cleanPage({path:'/',title:'Example',intro:'Sample',heroPrimary:{href:'javascript:alert(1)',label:'Invalid'},sections:[]}),/HTTPS/)
  assert.throws(()=>validateTheme({...defaultTheme,surface:'#FFFFFF',ink:'#EEEEEE'}),/contrast/)
})

test('fresh migration, seeded authentication, release revisions and independent policy', {timeout:55_000}, async () => {
  const original = new URL(process.env.DATABASE_URL!)
  assert.ok(['127.0.0.1','localhost','[::1]'].includes(original.hostname))
  assert.equal(process.env.LOCAL_DEMO,'true')
  const db='cms_test_'+randomUUID().replaceAll('-','')
  const temp=await mkdtemp(path.join(tmpdir(),'asf-cms-'))
  const client=new pg.Client({connectionString:new URL('/postgres',original).href})
  await client.connect()
  const env:NodeJS.ProcessEnv={...process.env,DATABASE_URL:new URL('/'+db,original).href,CMS_MEDIA_DIR:temp,NODE_ENV:'development',PAYLOAD_CONFIG_PATH:'src/payload.config.ts'}
  try {
    await client.query('CREATE DATABASE '+db)
    execFileSync(process.execPath,['--import','tsx','node_modules/payload/bin.js','migrate','--disable-transpile'],{env,stdio:'pipe',timeout:15000})
    execFileSync(process.execPath,['--import','tsx','scripts/seed.ts'],{env,stdio:'pipe',timeout:20000})
    const saved = process.env.DATABASE_URL
    process.env.DATABASE_URL=env.DATABASE_URL
    const {getPayload}=await import('payload')
    const {default:config}=await import('@payload-config')
    const {checksum,draftSite,latestRelease,writeRelease}=await import('@/cms/store')
    const payload=await getPayload({config,key:db})
    try {
      const admin=await payload.login({collection:'users',data:{email:env.DEV_ADMIN_EMAIL!,password:env.DEV_ADMIN_PASSWORD!}})
      const editor=await payload.login({collection:'users',data:{email:'editor@example.test',password:env.DEV_ADMIN_PASSWORD!}})
      assert.ok(admin.user && editor.user)
      const user={...admin.user,collection:'users' as const}
      const original=await latestRelease(payload)
      assert.equal(original?.revision,1)
      assert.ok((original?.snapshot as {pages:unknown[]}).pages.length>=28)
      const page=(await payload.find({collection:'pages',where:{path:{equals:'/'}},user,overrideAccess:false})).docs[0]
      await payload.update({collection:'pages',id:page.id,data:{revision:page.revision,title:'Synthetic preview heading'},user,overrideAccess:false})
      const draft=await draftSite(payload,user)
      assert.equal(draft.pages.find(p=>p.path==='/')?.title,'Synthetic preview heading')
      assert.equal((await latestRelease(payload))?.checksum,original?.checksum)
      const editorUser={...editor.user,collection:'users' as const}
      await assert.rejects(writeRelease(payload,editorUser,1,checksum(draft)),/permission/)
      assert.equal(await writeRelease(payload,user,1,checksum(draft)),2)
      assert.notEqual((await latestRelease(payload))?.checksum,original?.checksum)
      await assert.rejects(writeRelease(payload,user,1,checksum(draft)),/release changed/i)
      const giving=(await payload.find({collection:'giving-policy',limit:1,user,overrideAccess:false})).docs[0]
      await payload.update({collection:'giving-policy',id:giving.id,data:{oneTime:false},user,overrideAccess:false})
      assert.equal(await writeRelease(payload,user,2,String(original?.checksum),1),3)
      assert.equal((await latestRelease(payload))?.checksum,original?.checksum)
      const savedGiving=await payload.findByID({collection:'giving-policy',id:giving.id,user,overrideAccess:false})
      assert.equal(savedGiving.oneTime,false)
    } finally {
      const pool = (payload.db as unknown as {pool:pg.Pool}).pool
      await payload.destroy()
      await pool.end()
      process.env.DATABASE_URL=saved
    }
  } finally {
    await client.query('DROP DATABASE IF EXISTS '+db+' WITH (FORCE)')
    await client.end()
    await rm(temp,{recursive:true,force:true})
  }
})
