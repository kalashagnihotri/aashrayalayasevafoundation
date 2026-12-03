import { brandAssets } from '@/content/assets'
import {HandHeart} from 'lucide-react'
import type {SiteData} from '@/cms/types'
import {MenuPanel} from './MenuPanel'
export function Header({site,path}:{site:SiteData,path:string}){
 return <header className="mast"><div className="wrap mast-in"><a className="brand" href="/" aria-label="Aashrayalaya Seva Foundation home"><img src={site.logo || brandAssets.horizontal} alt="Aashrayalaya Seva Foundation" className="brand-custom" width="919" height="211"/></a>
 <nav className="desktop-nav" aria-label="Primary">{site.navigation.map(l=><a aria-current={l.href===path?'page':undefined} key={l.href} href={l.href}>{l.label}</a>)}</nav>
 <div className="mast-actions"><a className="primary support" href="/support"><HandHeart size={18}/> Support our work</a><MenuPanel links={site.navigation}/></div></div></header>
}
export function Footer({site}:{site:SiteData}){
 const groups=[['Foundation',['Our story','/about'],['Our mission','/mission'],['Life at Aashrayalaya','/life'],['Gallery','/gallery'],['Stories & events','/stories']],['Find support',['Care & facilities','/care'],['Admissions','/admissions'],['Visit','/visit'],['FAQs','/faq'],['Contact','/contact']],['Get involved',['Volunteer','/get-involved/volunteer'],['Partnerships','/get-involved/partnership'],['Giving','/support'],['Transparency','/transparency']]]
 return <footer className="footer"><div className="wrap"><div className="footer-grid"><div><p className="footer-name">Aashrayalaya</p><p>{site.footer}</p></div>{groups.map(([name,...links])=><div key={String(name)}><h2>{name}</h2>{links.map(([label,href])=><a key={href} href={href}>{label}</a>)}</div>)}</div><div className="footer-end">{[['Privacy','/privacy'],['Terms','/terms'],['Accessibility','/accessibility'],['Safeguarding','/safeguarding'],['Site map','/sitemap']].map(([label,href])=><a href={href} key={href}>{label}</a>)}</div></div></footer>
}
