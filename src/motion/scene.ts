import {
  AmbientLight, DirectionalLight, ExtrudeGeometry, Mesh, MeshStandardMaterial,
  OrthographicCamera, Scene, Shape, WebGLRenderer,
} from 'three'
import { gsap, ScrollTrigger } from './gsap'

const palettes: Record<string,string[]> = {
  forest: ['#a2ad8f','#819775','#5d7e60','#355d49'],
  clay: ['#c2ab86','#a3906f','#837653','#594e37'],
  ink: ['#98a8ac','#789298','#536f76','#324f57'],
}

export function mountScene(host: HTMLElement, chapter: HTMLElement, intensity: string, palette: string, onReady: (value: boolean) => void) {
  const renderer = new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  const scene = new Scene()
  const camera = new OrthographicCamera(-4,4,2.1,-2.1,.01,30)
  const resources: { dispose: () => void }[] = []
  function cutout(shape:Shape,color:string,z:number,depth=.16,light=0) {
    const geometry = new ExtrudeGeometry(shape,{depth,steps:1,bevelSegments:1,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,curveSegments:20})
    const material = new MeshStandardMaterial({color,roughness:.98,emissive:color,emissiveIntensity:light})
    const mesh = new Mesh(geometry,material)
    mesh.position.z = z
    scene.add(mesh)
    resources.push(geometry,material)
    return mesh
  }

  const sun = new Shape()
  sun.absarc(1.9,.92,.43,0,Math.PI*2,false)
  cutout(sun,'#e7bd78',-1.8,.035,.15)
  const hills = (palettes[palette] ?? palettes.forest).map((color,i) => {
    const hill = new Shape()
    const height = .55-i*.39
    hill.moveTo(-7,-3); hill.lineTo(-7,height)
    hill.bezierCurveTo(-4,height+1.65,-2.7,height+.75,-.55,height-.18)
    hill.bezierCurveTo(1.5,height-1.1,3.45,height+1.6,7,height+.36)
    hill.lineTo(7,-3); hill.closePath()
    return cutout(hill,color,-1.3+i*.44)
  })
  const portal = new Shape()
  const outline = [[-.79,-.8],[-.79,.13],[0,.82],[.79,.13],[.79,-.8],[.57,-.8],[.57,.06],[0,.55],[-.57,.06],[-.57,-.8]]
  outline.forEach(([x,y],i) => i ? portal.lineTo(x,y) : portal.moveTo(x,y))
  portal.closePath()
  cutout(portal,'#d7b884',.64,.34)

  const opening = new Shape()
  opening.moveTo(-.55,-.82); opening.lineTo(-.55,.045); opening.lineTo(0,.54)
  opening.lineTo(.55,.045); opening.lineTo(.55,-.82); opening.closePath()
  const doorway = cutout(opening,'#e0a05d',.48,.045,.12)
  doorway.material.transparent = true
  doorway.material.depthWrite = false

  const leaf = new Shape()
  leaf.moveTo(0,0); leaf.quadraticCurveTo(.18,.34,.56,.32)
  leaf.quadraticCurveTo(.42,-.035,0,0)
  const branch = cutout(leaf,'#b6a566',.72,.055)
  branch.position.set(1.08,-.47,.72)
  const smallLeaf = cutout(leaf,'#c5af71',.75,.04)
  smallLeaf.scale.setScalar(.64)
  smallLeaf.position.set(1.2,-.33,.75)
  smallLeaf.rotation.z = .78

  scene.add(new AmbientLight('#fff1dc',1.42))
  const daylight = new DirectionalLight('#fff2d7',2.25)
  daylight.position.set(-2,4,5)
  scene.add(daylight)

  const amount = intensity === 'low' ? .62 : 1
  const cameraPath = { x:-.48*amount, y:.36, light:.15, separation:0, leaf:-.1 }
  const story = gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
    .to(cameraPath,{x:-.22*amount,y:.41,light:.26,separation:.12,leaf:.03,duration:.25})
    .to(cameraPath,{x:.35*amount,y:.29,light:1.04,separation:.57*amount,leaf:.26,duration:.4})
    .to(cameraPath,{x:0,y:.32,light:.7,separation:.22*amount,leaf:.11,duration:.35})

  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
  renderer.domElement.setAttribute('aria-hidden','true')
  host.appendChild(renderer.domElement)
  let disposed = false
  let visible = true
  let progress = 0
  function draw() {
    if (disposed || document.hidden || !visible) return
    story.progress(progress)
    hills.forEach((hill,i)=>{hill.position.z = -1.3+i*.44-(3-i)*cameraPath.separation*.34})
    branch.rotation.z = cameraPath.leaf
    smallLeaf.rotation.z = .78 + cameraPath.leaf
    doorway.material.opacity = .13 + .29 * cameraPath.light
    doorway.material.emissiveIntensity = cameraPath.light
    camera.position.set(cameraPath.x,cameraPath.y,8)
    camera.lookAt(0,-.04,0)
    renderer.render(scene,camera)
  }
  function resize() {
    const {clientWidth:width,clientHeight:height} = host
    if (!width || !height) return
    camera.left = -2.1*width/height
    camera.right = -camera.left
    camera.updateProjectionMatrix()
    renderer.setSize(width,height,false)
    draw()
  }
  const scroll = ScrollTrigger.create({
    trigger:chapter,start:'top 90%',end:'bottom 35%',
    onUpdate:state=>{progress=state.progress;draw()},
    onRefresh:state=>{progress=state.progress;draw()},
  })
  const size = new ResizeObserver(resize)
  size.observe(host)
  const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;draw()})
  observer.observe(host)
  const lost = (event:Event)=>{event.preventDefault();cleanup();onReady(false)}
  function cleanup() {
    if (disposed) return
    disposed = true
    scroll.kill()
    story.kill()
    observer.disconnect()
    size.disconnect()
    document.removeEventListener('visibilitychange',draw)
    renderer.domElement.removeEventListener('webglcontextlost',lost)
    resources.forEach(resource=>resource.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
  document.addEventListener('visibilitychange',draw)
  renderer.domElement.addEventListener('webglcontextlost',lost)
  progress = scroll.progress
  resize()
  onReady(true)
  return cleanup
}
