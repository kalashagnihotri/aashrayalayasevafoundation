(()=>{
'use strict';
// The scroll timeline moves five shared image elements using 2D transforms.
const root=document.documentElement,stage=document.querySelector('#stage'),story=document.querySelector('#story'),header=document.querySelector('#header'),rail=document.querySelector('.rail'),index=document.querySelector('.chapter-index'),progress=document.querySelector('.progress i'),hud=document.querySelector('.hud'),scrim=document.querySelector('.scrim'),guides=document.querySelector('.reel-guides'),menu=document.querySelector('.menu'),nav=document.querySelector('.nav'),mq=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[...document.querySelectorAll('.scene')],markers=[...document.querySelectorAll('.marker')],{names,photos}=JSON.parse(document.querySelector('#cinematic-data').textContent);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{const q=clamp((v-a)/(b-a));return q*q*(3-2*q)},px=v=>`${Math.round(v*100)/100}px`;
const tiles=photos.map((p,i)=>{let el=document.createElement('div');el.className='tile';el.style.setProperty('--pos',p.pos);el.style.setProperty('--origin',p.origin);el.innerHTML=`<div class="photo-window"><img alt="" decoding="async"><span class="image-missing"><span></span></span></div><div class="tile-caption"><span></span><b>${String(i).padStart(2,'0')}</b></div>`;el.querySelector('.image-missing span').textContent=p.title+' — Photograph unavailable';el.querySelector('.tile-caption span').textContent=p.title;document.querySelector('#photos').append(el);return {el,img:el.querySelector('img'),loaded:false}});
function load(i){
  const t=tiles[i], p=photos[i];
  if(t.loaded)return;
  t.loaded=true;
  t.img.onerror=()=>t.el.classList.add('failed');
  t.img.sizes=p.sizes;
  if(p.srcset)t.img.srcset=p.srcset;
  t.img.src=p.src;
}
let W=0,H=0,mobile=false,positions=[],raf=0,last=-1,enhanced=false,footerVisible=false;
const dots=markers.map((m,i)=>{let a=document.createElement('a');a.href=`#${m.id.replace(/^anchor-/,'')}`;a.setAttribute('aria-label',names[i]);rail.append(a);return a});
const state=(x=0,y=0,w=W,h=H,extra={})=>({x,y,w,h,o:1,r:0,z:1,pad:0,foot:0,cap:0,zoom:1,clip:0,...extra});
const full=(extra={})=>state(0,0,W,H,extra);
const hidden=()=>state(0,0,1,1,{o:0});
function blend(a,b,t){const out={};for(const k in a)out[k]=lerp(a[k],b[k],t);return out}
function blank(){return photos.map(()=>hidden())}
function cards(){const out=blank();if(mobile){const gap=12,w=Math.min((W-2*25-gap)/2,205),top=H*(H<690?.36:.34),h=Math.min(H*.25,w*1.15),x=(W-w*2-gap)/2;[1,2,3,4].forEach((id,n)=>{out[id]=state(x+(n%2)*(w+gap),top+Math.floor(n/2)*(h+12)+(n%2?9:0),w,h,{r:[-3,3,-2,3][n],pad:6,foot:25,cap:1,z:2+n,zoom:1.02})})}else{const compact=H<660,w=Math.min(W*.214,H*.34,340),h=Math.min(H*(compact?.39:.46),w*1.26),cx=[.165,.385,.615,.825],cy=compact?[.65,.72,.64,.70]:[.59,.67,.58,.65];[1,2,3,4].forEach((id,n)=>{out[id]=state(W*cx[n]-w/2,H*cy[n]-h/2,w,h,{r:[-7,5,-5,6][n],pad:10,foot:37,cap:1,z:2+n,zoom:1.02})})}return out}
function reel(offset){const out=blank(),w=mobile?W*.73:Math.min(W*.36,560),h=mobile?H*.41:H*(H<660?.39:.45),gap=mobile?14:24,y=H*(mobile?.38:H<660?.40:.35),start=mobile?25:W*.065;[1,2,3,4].forEach((id,n)=>{out[id]=state(start+n*(w+gap)-offset,y,w,h,{pad:mobile?6:9,foot:mobile?28:36,cap:1,z:2+n,zoom:1})});return out}
function reelEnd(){const r=reel(0)[3];return r.x+r.w/2-W/2}
function split(){if(mobile){return state(25,H*.13,W-50,H*.31,{z:2})}return state(W*.53,H*.14,W*.405,H*.73,{z:2})}
function postcard(){if(mobile)return state(25,H*.115,W-50,H*(H<690?.29:.36),{pad:7,foot:25,cap:1,z:2});return state(W*.55,H*.14,W*.385,H*.73,{pad:12,foot:40,cap:1,z:2})}
const deep=[16,46,35],paper=[245,243,227],rgb=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')})`;
function composition(i,u){let a=blank(),shade=0,light=0,lines=[1,1,1],film=0,copyOut=0,next=0;
 switch(i){
 case 0:{const t=ease(.53,1,u);a[0]=full({zoom:lerp(1,1.26,ease(0,1,u)),z:1,o:1});a[1]=full({o:t,z:2,zoom:lerp(1.16,1,t),clip:lerp(15,0,t)});shade=1;copyOut=ease(.43,.77,u);next=ease(.79,1,u);break}
 case 1:{const t=ease(.57,1,u),c=cards()[1];a[1]=blend(full({z:2,zoom:lerp(1,1.08,ease(0,.57,u))}),c,t);light=t;shade=1-t;copyOut=ease(.47,.76,u);next=ease(.82,1,u);break}
 case 2:{const c=cards(),r=reel(0),t=ease(.77,1,u);a[1]=blend(c[1],r[1],t);for(let id=2;id<=4;id++){const start=.07+(id-2)*.17,show=ease(start,start+.18,u),from={...c[id],x:c[id].x+(id%2?35:-35),y:c[id].y+H*.055,r:c[id].r+(id%2?7:-7),o:0};a[id]=blend(blend(from,c[id],show),r[id],t)}light=1-t;film=t;copyOut=ease(.72,.91,u);next=ease(.88,1,u);break}
 case 3:{const travel=ease(.05,.70,u),expand=ease(.74,1,u),r=reel(reelEnd()*travel);a=r.map((v,id)=>id===3?blend(v,full({z:9,zoom:1}),expand):{...v,o:v.o*(1-expand),x:v.x+(v.x+v.w/2<W/2?-1:1)*W*.25*expand});a[3].z=9;shade=expand;film=1-expand;copyOut=ease(.68,.87,u);next=ease(.88,1,u);break}
 case 4:{const t=ease(.55,1,u);a[3]=blend(full({zoom:lerp(1,1.12,ease(0,.55,u)),z:2}),split(),t);shade=1-t;light=t;copyOut=ease(.45,.77,u);next=ease(.82,1,u);lines=[ease(.83,1,u),0,0];break}
 case 5:{const t=ease(.12,.46,u),expand=ease(.72,1,u);a[3]={...split(),o:1-t,z:2};a[2]={...split(),o:t,z:3,clip:lerp(23,0,t)};a[4]=blend({...split(),o:0,z:5,clip:16},full({z:5,zoom:1}),expand);a[2].o*=1-expand;a[3].o*=1-expand;light=1-expand;shade=expand;lines=[1,ease(.07,.26,u),ease(.30,.50,u)];copyOut=ease(.70,.90,u);next=ease(.89,1,u);break}
 case 6:{const t=ease(.56,1,u);a[4]=blend(full({z:2,zoom:lerp(1,1.13,ease(0,.56,u))}),postcard(),t);light=t;shade=1-t;copyOut=ease(.48,.76,u);next=ease(.82,1,u);break}
 case 7:a[4]=postcard();light=1;break;
 }return {a,shade,light,lines,film,copyOut,next}}
function renderTile(t,s){const e=t.el;e.style.opacity=s.o.toFixed(4);e.style.visibility=s.o<.001?'hidden':'visible';e.style.zIndex=String(Math.round(s.z));if(s.o<.001)return;e.style.width=px(Math.max(1,s.w));e.style.height=px(Math.max(1,s.h));e.style.transform=`translate3d(${px(s.x)},${px(s.y)},0) rotate(${s.r.toFixed(3)}deg)`;e.style.setProperty('--pad',px(s.pad));e.style.setProperty('--foot',px(s.foot));e.style.setProperty('--caption',s.cap.toFixed(3));e.style.setProperty('--zoom',s.zoom.toFixed(4));e.style.clipPath=s.clip>.05?`inset(${s.clip*.55}% ${s.clip*.4}% ${s.clip*.55}% ${s.clip}%)`:'none';e.style.boxShadow=s.pad>1?'0 12px 32px #102e2320':'none'}
function paint(){raf=0;if(!enhanced||!positions.length)return;const y=window.scrollY,stop=positions.at(-1).end-H;let i=0;for(let j=0;j<positions.length;j++)if(y>=positions[j].start-1)i=j;const p=positions[i],u=clamp((y-p.start)/Math.max(1,p.end-p.start)),c=composition(i,u);stage.style.backgroundColor=rgb(deep,paper,c.light);scrim.style.opacity=c.shade.toFixed(3);guides.style.opacity=c.film.toFixed(3);const rr=reel(0)[1];guides.style.setProperty('--reel-top',px(rr.y-10));guides.style.setProperty('--reel-bottom',px(rr.y+rr.h+10));
 tiles.forEach((t,j)=>{if(c.a[j].o>.001)load(j);renderTile(t,c.a[j])});
 // Adjacent images are preloaded, but each visible photo retains its identity.
 if(i<2){load(0);load(1)}if(i>=2||(i===1&&u>.5))photos.forEach((_,j)=>load(j));
 scenes.forEach((s,j)=>{let alpha=j===i?1-c.copyOut:j===i+1?c.next:0;let active=j===i&&alpha>.45||j===i+1&&alpha>.55;s.style.opacity=alpha.toFixed(3);s.style.visibility=alpha<.001?'hidden':'visible';s.classList.toggle('active',active);s.inert=!active;s.setAttribute('aria-hidden',String(!active));const copy=s.querySelector('.copy');copy.style.transform=`translate3d(0,${j===i?-18*c.copyOut:j===i+1?20*(1-c.next):0}px,0)`});
 const values=scenes[5];values.querySelectorAll('.value-line').forEach((l,j)=>{const v=i===4?c.lines[j]:i===5?c.lines[j]:1;l.style.opacity=v.toFixed(3);l.style.transform=`translateY(${(1-v)*24}px)`});
 const light=c.light>.58;footerVisible=y>stop+15;header.classList.toggle('light',light&&!footerVisible);rail.classList.toggle('light',light);index.classList.toggle('light',light);hud.style.visibility=footerVisible?'hidden':'visible';progress.style.transform=`scaleX(${clamp(y/Math.max(1,stop))})`;
 if(i!==last){last=i;document.querySelector('#count').textContent=`${String(i+1).padStart(2,'0')} / 08`;document.querySelector('#chapter-name').textContent=names[i];dots.forEach((d,j)=>j===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}
}
function request(){if(!raf)raf=requestAnimationFrame(paint)}
function measure(){if(!enhanced)return;W=stage.clientWidth;H=stage.clientHeight;mobile=W<=820;positions=markers.map(m=>{const b=m.getBoundingClientRect();return{start:b.top+window.scrollY,end:b.bottom+window.scrollY}});request()}
function configure(){enhanced=!mq.matches&&document.body.dataset.motion!=='off';root.classList.toggle('enhanced',enhanced);if(enhanced){markers.forEach((m,i)=>{m.id=scenes[i].id.replace(/^copy-/,'');scenes[i].id='copy-'+m.id});load(0);load(1);measure();if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t&&t.classList.contains('marker'))t.scrollIntoView({block:'start',behavior:'instant'})}}else{markers.forEach((m,i)=>{const id=m.id.replace(/^anchor-/,'');m.id='anchor-'+id;scenes[i].id=id;const s=scenes[i];s.classList.remove('active');s.style.opacity='';s.style.visibility='';s.inert=false;s.removeAttribute('aria-hidden');s.querySelector('.copy').style.transform=''});scenes[5].querySelectorAll('.value-line').forEach(l=>{l.style.opacity='';l.style.transform=''});header.classList.remove('light')}}
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu'}header.classList.add('menu-ready');menu.addEventListener('click',()=>{if(nav.classList.contains('open'))closeMenu();else{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.textContent='Close'}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const target=document.getElementById(a.hash.slice(1));if(!target)return;e.preventDefault();closeMenu();if(location.hash!==a.hash)history.pushState(null,'',a.hash);const moveFocus=e.detail===0||a.classList.contains('skip');
const destination=target.classList.contains('marker')?document.getElementById('copy-'+target.id):target;
target.scrollIntoView({block:'start',behavior:!enhanced||moveFocus?'instant':'smooth'});
if(moveFocus&&destination){
  destination.tabIndex=-1;
  requestAnimationFrame(()=>requestAnimationFrame(()=>destination.focus({preventScroll:true})));
}});
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',measure,{passive:true});mq.addEventListener('change',configure);configure();
})();
