import {MapPin,House,Footprints,HandHeart,ChevronRight} from 'lucide-react'
import type {PageData,SectionData,Theme} from '@/cms/types'
import {Picture} from './Picture'
import {Faq} from './Interactive'
import {Shelter} from '@/motion/Shelter'
export function Hero({page,home}:{page:PageData,home:boolean}){
 const first=page.heroPrimary||{href:'/admissions',label:'Explore admissions'}
 const second=page.heroSecondary||{href:'/about',label:'Our story'}
 return <section className={'intro '+(home?'home-intro':'inner-intro')+(page.image?' paired':'')}><div className="wrap intro-grid"><div className="hero-copy">{page.eyebrow&&<p className="kicker">{home?<MapPin size={17}/>:<span className="kicker-rule"/>}{page.eyebrow}</p>}
 <h1>{home&&page.title==='A place to belong.'?<>A place<br/> to <em>belong.</em></>:page.title}</h1><p className="lead">{page.intro}</p>{(home||page.heroPrimary)&&<div className="button-row"><a className="primary" href={first.href}>{first.label}</a><a className="text-link" href={second.href}>{second.label}</a></div>}</div>
 {page.image&&<div className="hero-art"><Picture src={page.image} alt={page.imageAlt} caption={page.imageCaption} x={page.focalX} y={page.focalY} hero opening={home}/></div>}</div>{home&&<Contours/>}</section>
}
function Contours(){return <svg className="contours" aria-hidden="true" viewBox="0 0 720 170" preserveAspectRatio="none">{Array.from({length:11},(_,i)=><path key={i} d={`M-80 ${45+i*7} Q40 ${-8+i*7} 160 ${76+i*6} T420 ${101+i*6} T800 ${65+i*6}`}/>)}</svg>}
const icons=[House,Footprints,HandHeart]
function Pathways({s}:{s:SectionData}){return <div className="paths"><div className="wrap path-grid">{s.items?.map((item,i)=>{const Icon=icons[i%3];return <a href={item.href} key={item.title}><Icon className="path-icon"/><span><strong>{item.title}</strong><span>{item.body}</span></span><ChevronRight size={19}/></a>})}</div></div>}
export function Section({s,theme}:{s:SectionData,theme:Theme}){
 if(s.kind==='pathways')return <Pathways s={s}/>
 const picture=s.image&&<Picture src={s.image} alt={s.imageAlt} caption={s.imageCaption} x={s.focalX} y={s.focalY}/>
 const link=s.href&&<a className="text-link" href={s.href}>{s.label||s.title}</a>
 const copy=<div className="section-copy"><h2>{s.title}</h2>{s.body&&<p>{s.body}</p>}{link}</div>
 return <section data-variant={s.variant} data-align={s.alignment} data-surface={s.surface} data-density={s.density} data-mobile-density={s.mobileDensity} className={'chapter chapter-'+s.kind}><div className="wrap chapter-inner">
 {s.kind==='shelter'?<>{copy}<Shelter motion={theme.motion} poster={s.image}/></>:s.kind==='gallery'||(s.kind==='editorial'&&picture)?<>{picture}{copy}</>:<>{copy}{s.kind==='faq'?<Faq items={s.items||[]}/>:s.items?.length?<div className="item-list">{s.items.map((item,i)=><article key={i}>{s.kind==='steps'&&<span className="step-index">{i+1}</span>}<div><h3>{item.href?<a href={item.href}>{item.title}</a>:item.title}</h3><p>{item.body}</p></div>{item.href&&<ChevronRight aria-hidden="true" size={18}/>}</article>)}</div>:null}{picture}</>}
 {s.video&&<div><video controls preload="none" src={s.video} aria-label={s.videoCaption||s.title}/><details><summary>Video transcript</summary><p>{s.videoTranscript}</p></details></div>}
 </div></section>
}
