import * as T from 'three'
import { ScrollTrigger } from '@/motion/gsap'
import { ridgeGeometry } from './ridges'

const profiles = [
  [8, 13, 8, 18, 10, 7, 10, 14, 10, 17, 9, 13, 8],
  [7, 11, 9, 14, 7, 5, 7, 11, 9, 12, 6],
  [8, 6, 12, 5, 4, 4, 4, 7, 10, 6, 8],
  [8, 7, 10, 4, 1.8, .6, 1.6, 3, 7, 5, 6],
]
const terrains = [
  { width: 135, z: -64, color: '#9f9b88' },
  { width: 100, z: -47, color: '#718675' },
  { width: 72, z: -34, color: '#536e5d' },
  { width: 55, z: -22, color: '#3a5742' },
]
const from = new T.Color('#a3b2a1')
const through = new T.Color('#e6c28d')

function woodGrain() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#ddd0b7'
  ink.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 60; i++) {
    const x = i * 19 % 128
    ink.strokeStyle = i % 4 ? '#7f5b4130' : '#fbf0db82'
    ink.beginPath()
    ink.moveTo(x, -5)
    ink.bezierCurveTo(x + 4, 34, x - 5, 74, x + 1, 133)
    ink.stroke()
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

function worldParts(scene: T.Scene) {
  const diffuse = (color: string) => new T.MeshLambertMaterial({ color, flatShading: true, side: T.DoubleSide })
  const timber = diffuse('#5f3a27')
  const edge = diffuse('#aa6e42')
  const soil = diffuse('#596748')
  const path = diffuse('#b39262')
  const grain = woodGrain()
  timber.map = edge.map = grain
  const box = new T.BoxGeometry()
  const foliage = new T.ConeGeometry(1, 1, 5)
  const mulch = new T.PlaneGeometry(170, 170)
  const block = (parent: T.Object3D, material: T.Material, x: number, y: number, z: number, width: number, height: number, depth: number) => {
    const item = new T.Mesh(box, material)
    item.position.set(x, y, z)
    item.scale.set(width, height, depth)
    parent.add(item)
    return item
  }

  const floor = new T.Mesh(mulch, soil)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -0.06, -26)
  scene.add(floor)

  const ridges = terrains.map(({width, z, color}, index) => {
    const mount = new T.Mesh(ridgeGeometry(profiles[index], width, -1), diffuse(color))
    mount.position.z = z
    scene.add(mount)
    return mount
  })
  const road = new T.BufferGeometry()
  const positions: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= 60; i++) {
    const z = 24 - i * 1.1
    const x = Math.sin(z * .074) * (z > 0 ? 2.2 : 4.2)
    const width = 1.07 + Math.cos(z * .13) * .21
    positions.push(x - width, 0, z, x + width, 0, z)
    if (i) indices.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1)
  }
  road.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  road.setIndex(indices)
  road.computeVertexNormals()
  scene.add(new T.Mesh(road, path))

  for (const x of [-1.55, 1.55]) {
    block(scene, timber, x, 1.93, 0, .26, 3.86, .54)
    block(scene, edge, x, 1.95, .294, .105, 3.66, .055)
    block(scene, timber, x, .12, 0, .45, .24, .7)
  }
  block(scene, timber, 0, 3.87, 0, 3.38, .25, .54)
  block(scene, edge, 0, 3.95, .27, 3.55, .08, .06)
  const roofLeft = block(scene, timber, -.93, 4.39, 0, 2.2, .22, 1.03)
  const roofRight = block(scene, timber, .93, 4.39, 0, 2.2, .22, 1.03)
  roofLeft.rotation.z = .42
  roofRight.rotation.z = -.42
  block(scene, edge, 0, 4.37, 0, .12, .72, .28)
  block(scene, edge, 0, .055, 0, 3.3, .14, .78)

  const hinge = new T.Group()
  hinge.position.set(-1.41, 0, .06)
  scene.add(hinge)
  const planks = ['#784b32', '#8b593b', '#966243'].map(diffuse)
  for (const plank of planks) plank.map = grain
  for (let i = 0; i < 9; i++) block(hinge, planks[i % 3], i * .31 + .15, 1.85, 0, .304, 3.58, .12)
  for (const height of [.53, 3.05]) block(hinge, timber, 1.39, height, .08, 2.75, .16, .075)
  const bar = block(hinge, edge, 1.4, 1.8, .075, 2.8, .09, .06)
  bar.rotation.z = -.65
  block(hinge, edge, 2.55, 1.8, .12, .14, .07, .12)

  const conifers = new T.InstancedMesh(foliage, diffuse('#284d38'), 52)
  const dummy = new T.Object3D()
  let tree = 0
  for (let i = 0; i < 26; i++) {
    const sign = i % 2 ? -1 : 1
    const x = sign * (2.7 + (i * 11 % 17) * .39)
    const z = 10 - i * 1.28
    const height = 1.45 + (i * 19 % 11) * .23
    for (const branch of [.7, 1]) {
      dummy.position.set(x, height * (branch - .26), z)
      dummy.scale.set(height * (.55 - branch * .21), height * .7, height * .25)
      dummy.rotation.y = i * .9
      dummy.updateMatrix()
      conifers.setMatrixAt(tree, dummy.matrix)
      conifers.setColorAt(tree++, new T.Color(i % 3 ? '#e4e7c2' : '#a9c6a2'))
    }
  }
  scene.add(conifers)

  const scrub = new T.InstancedMesh(foliage, diffuse('#667447'), 66)
  for (let i = 0; i < scrub.count; i++) {
    const z = 12 - i * .61
    const x = Math.sin(z * .074) * (z > 0 ? 2.2 : 4.2)
    const height = .15 + (i * 17 % 13) * .041
    dummy.position.set(x + (i % 2 ? -1 : 1) * (1.45 + (i * 23 % 13) * .11), height * .36, z)
    dummy.scale.set(height * 1.32, height, height * .92)
    dummy.rotation.y = i * .39
    dummy.updateMatrix()
    scrub.setMatrixAt(i, dummy.matrix)
    scrub.setColorAt(i, new T.Color(i % 3 ? '#d7d5b4' : '#9baa79'))
  }
  scene.add(scrub)
  block(scene, timber, -1.6, .38, -14.3, 1.88, .16, .57)
  for (const x of [-2.3, -.9]) block(scene, timber, x, .17, -14.3, .12, .35, .42)

  const sun = new T.Mesh(new T.CircleGeometry(3.7, 48), new T.MeshBasicMaterial({ color: '#ffe2a0', fog: false }))
  sun.position.set(8.3, 10.6, -62)
  scene.add(sun)
  return { hinge, ridges, grain }
}

export function thresholdSequence(section: HTMLElement) {
  const host = section.querySelector<HTMLDivElement>('[data-world-canvas]')
  if (!host) return
  const memory = (navigator as Navigator & {deviceMemory?: number}).deviceMemory
  if ((memory !== undefined && memory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4)) {
    section.dataset.view = 'still'
    return
  }
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' })
  if (!context) {
    section.dataset.view = 'still'
    return
  }

  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true })
  const scene = new T.Scene()
  const sky = from.clone()
  scene.background = sky
  const fog = new T.FogExp2(from.clone(), .021)
  scene.fog = fog
  const camera = new T.PerspectiveCamera(51, 1, .12, 190)
  const key = new T.DirectionalLight('#ffe4b7', 2.2)
  key.position.set(-8, 12, 11)
  scene.add(key, new T.HemisphereLight('#d8e5ce', '#403f30', 1.67))
  const { hinge, ridges, grain } = worldParts(scene)

  const positions = new T.CatmullRomCurve3([
    [-2.5, 2.65, 16.8], [-1.6, 2.46, 13.1], [.3, 2.21, 9.4],
    [.22, 2.04, 5.2], [.06, 1.78, .75], [-.54, 1.69, -4.6], [-1.85, 1.92, -10.15],
  ].map(([x,y,z]) => new T.Vector3(x,y,z)))
  const focus = new T.Vector3()
  host.append(canvas)
  section.dataset.story = 'active'
  section.dataset.view = 'spatial'

  let progress = 0
  let frame = 0
  let visible = false
  let disposed = false
  function render() {
    frame = 0
    if (disposed || !visible || document.hidden) return
    positions.getPoint(progress, camera.position)
    const beyond = T.MathUtils.smoothstep(progress, .55, .97)
    camera.lookAt(focus.set(3.2 * beyond, 1.95 + beyond * .93, -5 - beyond * 23))
    hinge.rotation.y = -1.98 * T.MathUtils.smoothstep(progress, .34, .65)
    for (let i = 0; i < ridges.length; i++) ridges[i].position.z = terrains[i].z - beyond * i * 1.45
    sky.copy(from).lerp(through, beyond)
    fog.color.copy(sky)
    key.intensity = 2.2 + beyond * .32
    renderer.render(scene, camera)
    section.dataset.progress = progress.toFixed(3)
    section.dataset.beat = progress < .31 ? 'approach' : progress < .67 ? 'door' : 'beyond'
  }
  function schedule() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(render)
  }

  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting)
    schedule()
  })
  observer.observe(host)
  const resize = new ResizeObserver(() => {
    const {clientWidth: width, clientHeight: height} = host
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25, Math.sqrt(1800000 / (width * height))))
    renderer.setSize(width, height, false)
    schedule()
  })
  resize.observe(host)
  const driver = ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    onUpdate: state => { progress = state.progress; schedule() },
    onRefresh: state => { progress = state.progress; schedule() },
  })
  const refresh = requestAnimationFrame(() => ScrollTrigger.refresh())
  function lost(event: Event) {
    event.preventDefault()
    clean()
    section.dataset.view = 'still'
    ScrollTrigger.refresh()
  }
  function clean() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(refresh)
    cancelAnimationFrame(frame)
    driver.kill()
    observer.disconnect()
    resize.disconnect()
    document.removeEventListener('visibilitychange', schedule)
    canvas.removeEventListener('webglcontextlost', lost)
    const resources = new Set<T.BufferGeometry | T.Material>()
    scene.traverse(object => {
      if (!(object instanceof T.Mesh)) return
      resources.add(object.geometry)
      for (const material of [object.material].flat()) resources.add(material)
      if (object instanceof T.InstancedMesh) object.dispose()
    })
    resources.forEach(resource => resource.dispose())
    grain.dispose()
    renderer.dispose()
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
    canvas.remove()
    delete section.dataset.story
    delete section.dataset.view
    delete section.dataset.progress
    delete section.dataset.beat
  }
  document.addEventListener('visibilitychange', schedule)
  canvas.addEventListener('webglcontextlost', lost)
  return () => {
    clean()
    ScrollTrigger.refresh()
  }
}
