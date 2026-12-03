'use client'
import {useEffect,useRef,useState} from 'react'
const ridge=['M-40 140 Q65 15 164 88 T355 74 T560 56 L560 240H-40Z','M-40 157 Q90 44 184 114 T381 99 T560 86 L560 240H-40Z','M-40 185 Q60 114 160 148 T346 146 T560 115 L560 240H-40Z','M-40 203 Q68 162 190 182 T400 168 T560 157 L560 240H-40Z']
export function Shelter({motion,poster}:{motion:string,poster?:string}){
 const ref=useRef<HTMLDivElement>(null),[manual,setManual]=useState(false),[ready,setReady]=useState(false)
 useEffect(()=>{
  const host=ref.current
  if(!host||manual||motion==='off')return
  const media=matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference) and (pointer: fine)')
  if((navigator as Navigator&{connection?:{saveData:boolean}}).connection?.saveData)return
  let generation=0,cleanup:(()=>void)|undefined
  const observer=new IntersectionObserver(async entries=>{
   if(!entries[0].isIntersecting||!media.matches||cleanup)return
   const current=++generation
   try{
    const {mountScene}=await import('./scene')
    if(current!==generation||!media.matches)return
    cleanup=await mountScene(host,motion,setReady)
    if(current!==generation){cleanup?.();cleanup=undefined}
   }catch{if(current===generation)setReady(false)}
  },{rootMargin:'100px'})
  const sync=()=>{generation++;cleanup?.();cleanup=undefined;setReady(false);observer.disconnect();if(media.matches)observer.observe(host)}
  sync();media.addEventListener('change',sync)
  return ()=>{generation++;observer.disconnect();cleanup?.();media.removeEventListener('change',sync)}
 },[manual,motion])
 return <figure className="shelter"><div ref={ref} className="model" data-ready={ready&&!manual}>{poster?<img className="shelter-poster" src={poster} alt="Symbolic illustration of an open doorway in layered green hills" width="531" height="332" loading="lazy"/>:<svg viewBox="0 0 520 240" role="img" aria-label="Symbolic illustration of an open doorway nestled in folded green hills"><circle cx="336" cy="62" r="31" fill="#ddbd7b"/>{ridge.map((d,i)=><path key={d} d={d} fill={['#829d81','#68866e','#476f55','#2e5844'][i]}/>)}<path d="M213 161V115L250 84 286 115V160H272V120L250 102 227 121V164Z" fill="#e1c98f"/></svg>}</div>
 <figcaption>Concept study · The Shelter</figcaption>{(ready||manual)&&<button className="still" onClick={()=>{setManual(!manual);setReady(false)}}>{manual?'Enable scene motion':'Use still illustration'}</button>}</figure>
}
