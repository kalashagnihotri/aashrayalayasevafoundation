import * as THREE from 'three'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
export async function mountScene(host:HTMLElement,motion:string,onReady:(value:boolean)=>void){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4,4,2.45,-2.45,.01,30)
 const resources:{dispose:()=>void}[]=[]
 function mesh(shape:THREE.Shape,color:string,z:number,depth=.15){
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.022,bevelThickness:.025,curveSegments:32})
  const mat=new THREE.MeshStandardMaterial({color,roughness:1})
  const m=new THREE.Mesh(geometry,mat);m.position.z=z;scene.add(m);resources.push(geometry,mat);return m
 }
 const sky=new THREE.Shape();sky.absarc(1.4,1.06,.42,0,Math.PI*2,false);mesh(sky,'#f4cc83',-1.4,.06)
 const ridges=['#96ad99','#819c81','#587c60','#355e48']
 for(let i=0;i<4;i++){const shape=new THREE.Shape();const y=.58-i*.42;shape.moveTo(-6,-2.9);shape.lineTo(-6,y-.2);shape.bezierCurveTo(-3,y+1.9,-1.9,y+.6,-.5,y-.1);shape.bezierCurveTo(1.7,y-.95,3.6,y+1.8,6,y+.6);shape.lineTo(6,-2.9);shape.closePath();mesh(shape,ridges[i],-1.05+i*.40)}
 const arch=new THREE.Shape();const outline=[[-.67,-.8],[-.67,.14],[0,.74],[.67,.14],[.67,-.8],[.48,-.8],[.48,.06],[0,.5],[-.48,.06],[-.48,-.8]]
 outline.forEach(([x,y],i)=>i?arch.lineTo(x,y):arch.moveTo(x,y));arch.closePath();mesh(arch,'#e1c48b',.26,.24)
 scene.add(new THREE.AmbientLight('#fff1d6',1.7));const key=new THREE.DirectionalLight('#fff0ce',2.6);key.position.set(-3,5,5);scene.add(key)
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true')
 let progress=.5,visible=true,disposed=false
 function draw(){if(disposed||document.hidden||!visible)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.left=-2.45*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();camera.position.set((progress-.5)*(motion==='low'?.6:1.2),.32+progress*.17,8);camera.lookAt(0,-.07,0);renderer.render(scene,camera)}
 const resize=new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);draw()});resize.observe(host)
 const observer=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)draw()});observer.observe(host)
 const trig=ScrollTrigger.create({trigger:host,start:'top bottom',end:'bottom top',onUpdate:s=>{progress=s.progress;draw()}})
 const lost=(e:Event)=>{e.preventDefault();cleanup();onReady(false)}
 function cleanup(){if(disposed)return;disposed=true;trig.kill();observer.disconnect();resize.disconnect();document.removeEventListener('visibilitychange',draw);renderer.domElement.removeEventListener('webglcontextlost',lost);resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
 document.addEventListener('visibilitychange',draw);renderer.domElement.addEventListener('webglcontextlost',lost);renderer.setSize(host.clientWidth,host.clientHeight,false);draw();onReady(true);return cleanup
}
