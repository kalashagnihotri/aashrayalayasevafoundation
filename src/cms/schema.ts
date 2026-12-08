import { illustrations, logoOptions } from '@/content/assets'
import cinematicDefaults from '@/design/cinematic/content.json'
import { cinematicChapters, cinematicPhotoSlots, cinematicValueLines, fitsStage, scrollLimits } from '@/design/cinematic/settings'
import { APIError, type CollectionConfig, type Field, type GlobalConfig, type PayloadRequest } from 'payload'
import { adminOnly, canEdit, canReview, deny, guardStaffCreate, hasRole, roles } from './access'
import { bundledImages, defaultFooter, defaultNavigation, defaultTheme, densities, imageCrops, motionPresets, sectionKinds, sectionVariants } from './types'
import { safeLink, safePath, validateTheme } from './validate'

const text = (name: string, maxLength: number, required = false): Field => ({ name, type: 'text', maxLength, required })
const select = (name: string, values: readonly string[], defaultValue?: string): Field => ({
  name, type: 'select', options: [...values], defaultValue,
})
const urlField: Field = { name: 'href', type: 'text', validate: (value:unknown) => !value || safeLink(value) || 'Use a public site path or an HTTPS URL.' }
const bundledImageOptions = bundledImages.map(value => ({ value, label: illustrations.find(asset => asset.default.url === value)?.slug.replaceAll('-', ' ') ?? value }))
const mediaFields = (): Field[] => [
  { name: 'asset', type: 'upload', relationTo: 'media', label: 'Media library image', admin: { description: 'A library image takes precedence over the bundled illustration.' } },
  {name:'focalX',type:'number',min:0,max:1,defaultValue:0.5},{name:'focalY',type:'number',min:0,max:1,defaultValue:0.5},
  {name:'image',type:'select',options:bundledImageOptions}, text('imageAlt', 240), text('imageCaption', 400), select('imageCrop',imageCrops),
]

function cinematicText(name: string, label: string, maxLength: number, multiline = false, longestWord = 24): Field {
  const field = {
    name, label, maxLength,
    validate: (value: unknown) => value == null || value === '' ||
      typeof value === 'string' && fitsStage(value.trim(), maxLength, longestWord) ||
      `Use up to ${maxLength} characters, with words up to ${longestWord} characters.`,
  }
  return multiline ? { ...field, type: 'textarea' } : { ...field, type: 'text' }
}

const cinematicField: Field = {
  name: 'cinematic', type: 'group', label: 'Cinematic homepage',
  admin: {
    condition: data => data.path === '/',
    description: 'Settings apply to the cinematic preview. Leave a field blank to inherit its current content or the default for that slot.',
  },
  fields: [
    { name: 'chapters', type: 'group', label: 'Chapters and scroll timing', fields: cinematicChapters.map((chapter, index): Field => ({
      name: chapter.key, type: 'group', label: `${index + 1}. ${chapter.label}`,
      fields: [{
        type: 'collapsible', label: 'Copy and scroll timing', admin: { initCollapsed: true },
        fields: [
          cinematicText('label', 'Chapter navigation label', 36),
          cinematicText('eyebrow', 'Eyebrow', 90),
          ...(chapter.key === 'values'
            ? cinematicValueLines.map((line, i) => cinematicText(line, `Animated line ${i + 1}`, 28, false, 16))
            : [cinematicText('title', 'Heading', chapter.titleLimit)]),
          cinematicText('body', 'Body', chapter.bodyLimit, true),
          { name: 'scrollScreens', type: 'number', label: 'Scroll distance in screens', ...scrollLimits(chapter.key),
            admin: { step: .05, placeholder: String(cinematicDefaults[index].scrollScreens),
              description: `1 equals one viewport height. Allowed range ${scrollLimits(chapter.key).min}–${scrollLimits(chapter.key).max} screens.` } },
        ],
      }],
    })) },
    { name: 'photos', type: 'group', label: 'Photo slots', fields: cinematicPhotoSlots.map(slot => ({
      name: slot.key, type: 'group', label: slot.label,
      fields: [{
        type: 'collapsible', label: 'Image and crop', admin: { initCollapsed: true },
        fields: [
          { name: 'asset', type: 'upload', relationTo: 'media', label: 'Media library image',
            filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } },
            admin: { description: 'A media library image takes precedence over the bundled illustration.' } },
          { name: 'image', type: 'select', label: 'Bundled illustration', options: bundledImageOptions },
          { ...text('imageAlt', 240), label: 'Image description' },
          cinematicText('caption', 'Frame caption', 42),
          { name: 'focalX', type: 'number', label: 'Horizontal focal point', min: 0, max: 1,
            admin: { step: .01, description: 'From 0 at the left to 1 at the right.' } },
          { name: 'focalY', type: 'number', label: 'Vertical focal point', min: 0, max: 1,
            admin: { step: .01, description: 'From 0 at the top to 1 at the bottom.' } },
        ],
      }],
    })) },
  ],
}

export async function logChange(req: PayloadRequest, action: string, resource: string, revisionKey?: string) {
  await req.payload.create({
    collection: 'cms-audit', req, overrideAccess: true, depth: 0,
    data: { action, resource, actor: req.user ? String(req.user.id) : 'local-seed', revisionKey },
  })
}

export const Users: CollectionConfig = {
  slug: 'users', labels: { singular: 'Staff account', plural: 'Staff accounts' }, auth: {
    tokenExpiration: 3600, maxLoginAttempts: 6, lockTime: 15 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.APP_ORIGIN?.startsWith('https://') || false },
  },
  admin: { group: 'Settings', useAsTitle: 'email', defaultColumns: ['email','role'] },
  access: {
    admin: ({ req }) => hasRole(req.user, ...roles),
    read: ({ req }) => hasRole(req.user, 'admin') || (req.user ? { id: { equals: req.user.id } } : false),
    create: adminOnly, update: adminOnly, delete: deny, unlock: adminOnly,
  },
  hooks: {
    beforeChange: [({ req, operation, data }) => {
      if (operation === 'create') guardStaffCreate(req)
      if (process.env.LOCAL_DEMO === 'true' && data.email && !String(data.email).toLowerCase().endsWith('@example.test')) throw new APIError('Use a fictional @example.test staff address.',400)
      return data
    }],
    afterChange: [async ({ req, doc, operation }) => { await logChange(req, 'staff-' + operation, 'users/' + doc.id) }],
  },
  fields: [{ name: 'role', type: 'select', required: true, options: [...roles], defaultValue: 'observer' }],
}
export const Audit: CollectionConfig = {
  slug: 'cms-audit', admin: { group: 'Settings', defaultColumns: ['createdAt','action','resource','actor'] },
  access: { read: canReview, create: deny, update: deny, delete: deny },
  fields: [text('actor', 80, true), text('action', 100, true), text('resource', 300, true),
    { name: 'revisionKey', type: 'text', unique: true, admin: { hidden: true } }],
}
export const Releases: CollectionConfig = {
  slug: 'site-releases', admin: { group: 'Website', useAsTitle: 'revision', defaultColumns: ['revision','action','actor','createdAt'] },
  access: { read: canReview, create: deny, update: deny, delete: deny },
  fields: [
    {name:'revision',type:'number',required:true,unique:true}, {name:'schemaVersion',type:'number',required:true},
    {name:'action',type:'select',options:['publish','rollback'],required:true}, text('actor',80,true),text('checksum',64,true),
    {name:'sourceRevision',type:'number'}, {name:'snapshot',type:'json',required:true, admin:{ hidden:true }},
  ],
}

const revisionField: Field = { name: 'revision', type: 'number', defaultValue: 0, admin: { readOnly: true, position: 'sidebar', description: 'Reload before saving an older copy.' } }
function nextRevision(incoming: unknown, previous: unknown) {
  const current = Number(previous ?? 0)
  if (current && incoming !== current) throw new APIError('This working copy is stale. Reload and reapply your changes.',409)
  return current + 1
}
export const Pages: CollectionConfig = {
  slug: 'pages', versions: { maxPerDoc: 40 }, defaultSort: 'path',
  admin: {
    group: 'Website', useAsTitle: 'title', defaultColumns: ['title','path','updatedAt','revision'],
    description: 'Save changes to the private working copy. A publisher releases the complete site from the dashboard.',
    preview: doc => safePath(doc.path) ? doc.path + '?preview=1' : null,
    livePreview: { url: ({ data }) => safePath(data.path) ? data.path + '?preview=1' : '/?preview=1' },
  },
  access: { create: canEdit, read: canEdit, update: canEdit, delete: ({req}) => hasRole(req.user,'admin','publisher'), readVersions: canEdit },
  hooks: {
    beforeChange: [({ data, originalDoc, operation }) => ({
      ...data, revision: nextRevision(data.revision, operation === 'update' ? originalDoc?.revision : 0),
    })],
    afterChange: [async ({ req, doc }) => { await logChange(req,'save-page','pages/' + doc.id,'page/' + doc.id + '/' + doc.revision) }],
    afterDelete: [async ({ req, id }) => { await logChange(req,'delete-page','pages/' + id) }],
  },
  fields: [
    {name:'path',type:'text',required:true,unique:true, validate: (value:unknown) => safePath(value) || 'Use a lowercase public page path.'},
    text('title',220,true), {name:'intro',type:'textarea',required:true,maxLength:3000}, text('eyebrow',140), text('description',400),
    select('heroVariant',['threshold','landscape']), ...mediaFields(), revisionField,
    ...['heroPrimary','heroSecondary'].map((name):Field => ({name,type:'group',fields:[urlField,text('label',100)]})),
    {name:'sections',type:'array',maxRows:24, labels:{singular:'Section',plural:'Sections'},fields:[
      {name:'kind',type:'select',options:[...sectionKinds],required:true},text('title',220,true),
      {name:'body',type:'textarea',maxLength:8000},urlField,text('label',100), ...mediaFields(),
      {name:'videoAsset',type:'upload',relationTo:'media',filterOptions:{mimeType:{equals:'video/mp4'}},label:'Optional video with transcript'},
      {name:'items',type:'array',maxRows:40,fields:[text('title',220,true),{name:'body',type:'textarea',maxLength:8000},urlField, {type:'collapsible',label:'Optional editorial image',admin:{initCollapsed:true},fields:mediaFields()}]},
      { type: 'collapsible', label: 'Appearance', admin: { initCollapsed: true }, fields: [
        {name:'visible',type:'checkbox',defaultValue:true},select('variant',sectionVariants),
        select('motionPreset',motionPresets), {name:'motionDuration',type:'number',min:150,max:800,admin:{description:'In milliseconds. Visitor and system motion preferences take precedence.'}},
        select('density',densities), select('mobileDensity',densities), select('alignment',['start','center']),select('surface',['paper','mist','forest']),
      ] },
      {name:'schemaVersion',type:'number',defaultValue:1, min:1, max:1, admin:{hidden:true}},
    ]},
    cinematicField,
  ],
}
export const Website: GlobalConfig = {
  slug: 'website', label: 'Navigation, footer and theme', versions:{ max:40 }, admin: {group:'Website',description:'Private working settings. Publish from the dashboard.'},
  access: {read:canEdit,update:canEdit,readVersions:canEdit},
  hooks: {
    beforeChange:[({data,originalDoc}) => {
      try { validateTheme({ ...defaultTheme, ...originalDoc?.theme, ...data.theme }) } catch (e) { throw new APIError((e as Error).message,400) }
      return {...data, revision: nextRevision(data.revision, originalDoc?.revision)}
    }],
    afterChange:[async ({req,doc}) => { await logChange(req,'save-settings','website','website/' + doc.revision) }],
  },
  fields:[
    {name:'navigation',type:'array',maxRows:16,required:true,defaultValue:defaultNavigation,fields:[text('label',80,true),{...urlField,required:true} as Field]},
    {name:'footer',type:'textarea',required:true,maxLength:600,defaultValue:defaultFooter},
    {name:'footerGroups',type:'array',maxRows:4,admin:{description:'Optional ordered link groups. Standard groups appear when this list is empty.'},fields:[
      text('title',80,true),
      {name:'links',type:'array',minRows:1,maxRows:10,fields:[text('label',80,true),{...urlField,required:true} as Field]},
    ]},
    {name:'logo',type:'select',options:logoOptions},revisionField,
    {name:'theme',type:'group',fields:[
      select('palette',['forest','clay','ink'],defaultTheme.palette),select('font',['editorial','humanist'],defaultTheme.font),select('density',densities,defaultTheme.density),
      {name:'headingScale',type:'number',required:true,defaultValue:1,min:0.95,max:1.15},
      {name:'headingWeight',type:'number',required:true,defaultValue:500,min:400,max:700},
      {name:'motionDuration',type:'number',required:true,defaultValue:350,min:150,max:800},
      {name:'bodySize',type:'number',required:true,defaultValue:18,min:17,max:22},
      ...(['accent','surface','ink'] as const).map(name => ({ name,type:'text' as const,required:true,defaultValue:defaultTheme[name],maxLength:7 })),
      select('motion',['off','low','standard'],defaultTheme.motion),
    ]},
  ],
}
