import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Concept } from './Elements'

gsap.registerPlugin(ScrollTrigger)

const palettes = {
  threshold: { sky: 0xdeb98a, haze: 0xd8c0a0, hills: [0x9fa49a, 0x7d8c82, 0x647971, 0x455f54, 0x344b3d], ground: 0x58634a, wood: 0x583f30, end: 0xe9bb7c },
  courtyard: { sky: 0xe8c693, haze: 0xe8cca5, hills: [0xb3ada0, 0xa3a08d, 0x8a927a, 0x6d7c60, 0x546647], ground: 0x787b55, wood: 0x784c33, end: 0xf3d2a2 },
}

function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function mountShelter(host: HTMLElement, chapter: HTMLElement, concept: Concept, onFailure: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' })
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45))
  const palette = palettes[concept]
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(44, 1, .1, 135)
  const sky = new T.Color(palette.sky)
  const warmSky = new T.Color(palette.end)
  const fog = new T.FogExp2(palette.haze, .023)
  scene.fog = fog

  const materials: T.Material[] = []
  const geometry: T.BufferGeometry[] = []
  const random = randomSource(315)
  const up = new T.Vector3(0, 1, 0)
  const target = new T.Vector3()
  const progressBar = chapter.querySelector<HTMLElement>('[data-shelter-progress]')
  const grain = () => random() - .5
  const makeMat = (color: number, sides?: T.Side) => {
    const material = new T.MeshLambertMaterial({ color, side: sides, flatShading: true })
    materials.push(material)
    return material
  }
  function shape(g: T.BufferGeometry) {
    geometry.push(g)
    return g
  }
  function mesh(g: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number, parent: T.Object3D = scene) {
    const object = new T.Mesh(g, mat)
    object.position.set(x, y, z)
    parent.add(object)
    return object
  }
  const box = shape(new T.BoxGeometry(1, 1, 1))
  function timber(x: number, y: number, z: number, w: number, h: number, d: number, mat: T.Material, parent?: T.Object3D) {
    const object = mesh(box, mat, x, y, z, parent)
    object.scale.set(w, h, d)
    return object
  }

  const skylight = new T.HemisphereLight(0xffe7ca, 0x505d51, 2.05)
  const sunlight = new T.DirectionalLight(0xffdfae, 2.1)
  sunlight.position.set(-8, 11, 6)
  scene.add(skylight, sunlight)
  const backdrop = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: {
      horizon: { value: new T.Color(0xf5d8ad) },
      zenith: { value: new T.Color(concept === 'threshold' ? 0x888f85 : 0xac9e7b) },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 direction;
      uniform vec3 horizon;
      uniform vec3 zenith;
      void main() {
        float altitude = smoothstep(-0.04, 0.61, normalize(direction).y);
        float paper = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898,78.233))) * 43758.5453);
        gl_FragColor = vec4(mix(horizon, zenith, altitude) + (paper - 0.5) * .012, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  materials.push(backdrop)
  const vault = mesh(shape(new T.SphereGeometry(85, 24, 12)), backdrop, 0, 0, 0)
  const disc = new T.MeshBasicMaterial({ color: 0xffe9b8, fog: false })
  materials.push(disc)
  mesh(shape(new T.CircleGeometry(2.65, 48)), disc, 11, 10.4, -53)

  const earth = mesh(shape(new T.PlaneGeometry(92, 96)), makeMat(palette.ground), 0, -.1, -23)
  earth.rotation.x = -Math.PI / 2
  for (const [index, color] of palette.hills.entries()) {
    const vertices: number[] = []
    const colors: number[] = []
    const indices: number[] = []
    const ridge = -46 + index * 6.8
    const crest = new T.Color(color)
    const base = crest.clone().multiplyScalar(.56)

    for (let point = 0; point <= 84; point++) {
      const x = point - 42
      const wave = Math.cos(x * .127 + index * 1.17) * 1.15 + Math.sin(x * .35 + index * 1.4) * .42
      const y = 4.75 - index * .44 + wave + Math.abs(x) * .1 + grain() * .25
      const z = ridge + Math.sin(x * .17 + index) * 2.15
      vertices.push(x, y, z, x, -1.1, z + 4)
      colors.push(crest.r, crest.g, crest.b, base.r, base.g, base.b)
      if (point > 0) {
        const k = point * 2
        indices.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    }
    const ridgeMesh = new T.BufferGeometry()
    ridgeMesh.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    ridgeMesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    ridgeMesh.setIndex(indices)
    const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
    materials.push(material)
    mesh(shape(ridgeMesh), material, 0, 0, 0)
  }

  const routeX = (z: number) => Math.sin(z * .21) * (z < 0 ? 1.9 : 2.8)
  const pathMat = makeMat(0xc4a882, T.DoubleSide)
  const path = new T.BufferGeometry()
  const pathVertices: number[] = []
  const pathFaces: number[] = []
  for (let row = 0; row <= 40; row++) {
    const z = 19 - row * 1.06
    const center = routeX(z)
    pathVertices.push(center - 1.15 + grain() * .55, -.075, z, center + 1.16 + grain() * .55, -.075, z)
    if (row > 0) {
      const j = row * 2
      pathFaces.push(j - 2, j, j - 1, j, j + 1, j - 1)
    }
  }
  path.setAttribute('position', new T.Float32BufferAttribute(pathVertices, 3))
  path.setIndex(pathFaces)
  path.computeVertexNormals()
  mesh(shape(path), pathMat, 0, 0, 0)

  const cedar = makeMat(palette.wood)
  const grainMat = makeMat(0x6e4b32)
  const paleWood = makeMat(0xaf8056)
  const roof = makeMat(0x54463c)
  const stone = makeMat(0x867c69)
  const stoneLight = makeMat(0xb79e7e)

  for (const side of [-1, 1]) {
    timber(side * 1.62, .18, .06, .63, .49, .82, stone)
    timber(side * 1.62, 1.97, 0, .34, 3.56, .47, cedar)
    timber(side * 1.62, 2.02, .25, .16, 3.27, .041, paleWood)
    const brace = timber(side * 1.36, 3.29, -.02, .15, .86, .22, cedar)
    brace.rotation.z = -side * .65
    const beam = timber(side * 1.04, 4.27, -.05, 2.36, .18, 1.24, roof)
    beam.rotation.z = -side * .43
    for (let course = 0; course < 4; course++) {
      for (let block = 0; block < 6 - course; block++) {
        const x = side * (2.03 + block * .55 + (course % 2) * .26)
        const boulder = timber(x, .07 + course * .23, grain() * .13, .53 + grain() * .12, .23, .69, (block + course) % 3 === 0 ? stoneLight : stone)
        boulder.rotation.y = grain() * .13
      }
    }
  }
  timber(0, 3.64, 0, 3.76, .25, .52, cedar)
  timber(0, 3.77, .265, 3.98, .085, .07, paleWood)
  timber(0, 3.95, .03, 2.64, .095, .14, grainMat)
  timber(0, 4.28, .03, .11, .63, .16, cedar)
  timber(0, -.018, .08, 3.4, .13, .87, stoneLight)

  const door = new T.Group()
  door.position.set(1.43, .04, -.27)
  door.rotation.y = -1.35
  scene.add(door)
  for (let plank = 0; plank < 8; plank++) {
    timber(-.09 - plank * .18, 1.67, 0, .174, 3.03, .1, plank % 3 ? cedar : grainMat, door)
  }
  for (const height of [.4, 1.58, 2.92]) timber(-.73, height, .075, 1.44, .09, .06, paleWood, door)
  timber(-1.32, 1.48, .13, .11, .28, .11, roof, door)

  const dummy = new T.Object3D()
  const foliage = shape(new T.IcosahedronGeometry(1, 1))
  const shrubMat = makeMat(0xffffff)
  const shrubs = new T.InstancedMesh(foliage, shrubMat, 174)
  const leafColors = [0x4c6249, 0x718056, 0x75845e, 0x536b52, 0x949361, 0x5c7059]
  for (let instance = 0; instance < shrubs.count; instance++) {
    const z = -24 + random() * 41
    const side = instance % 2 === 0 ? -1 : 1
    const x = routeX(z) + side * (1.8 + random() * 15)
    const size = .10 + random() ** 2 * .64
    dummy.position.set(x, size * .22, z)
    dummy.scale.set(size * 1.45, size * .84, size)
    dummy.rotation.set(0, random() * Math.PI, 0)
    dummy.updateMatrix()
    shrubs.setMatrixAt(instance, dummy.matrix)
    shrubs.setColorAt(instance, new T.Color(leafColors[instance % leafColors.length]))
  }
  scene.add(shrubs)

  const grassShape = new T.BufferGeometry()
  grassShape.setAttribute('position', new T.Float32BufferAttribute([
    -.17, 0, 0, -.08, 0, 0, -.22, .36, .02,
    -.08, 0, 0, .01, 0, 0, .07, .53, -.04,
    .01, 0, 0, .09, 0, 0, .23, .31, .06,
  ], 3))
  grassShape.computeVertexNormals()
  const grasses = new T.InstancedMesh(shape(grassShape), makeMat(0xffffff, T.DoubleSide), 540)
  const grassColors = [0x657551, 0x83906a, 0x374e3d, 0xa79c61, 0x718469].map(color => new T.Color(color))
  for (let index = 0; index < grasses.count; index++) {
    const z = -17 + random() * 32
    const x = routeX(z) + (index % 2 ? -1 : 1) * (1.33 + random() ** 1.7 * 9.5)
    const size = .24 + random() * .59
    dummy.position.set(x, -.08, z)
    dummy.scale.set(size, size, size)
    dummy.rotation.set(0, random() * Math.PI, 0)
    dummy.updateMatrix()
    grasses.setMatrixAt(index, dummy.matrix)
    grasses.setColorAt(index, grassColors[index % grassColors.length])
  }
  scene.add(grasses)

  const trunks = shape(new T.CylinderGeometry(.055, .12, 1, 6))
  const trees = [[-8, -6, 5.4], [7, 2, 6.1], [3.7, -10, 4.7], [-6.2, -14, 4.9], [10, -18, 6.6]]
  const shade = document.createElement('canvas')
  shade.width = shade.height = 64
  const brush = shade.getContext('2d')
  if (brush) {
    const gradient = brush.createRadialGradient(32, 32, 2, 32, 32, 31)
    gradient.addColorStop(0, 'rgba(43,38,28,.54)')
    gradient.addColorStop(.47, 'rgba(43,38,28,.27)')
    gradient.addColorStop(1, 'rgba(43,38,28,0)')
    brush.fillStyle = gradient
    brush.fillRect(0, 0, 64, 64)
  }
  const shadowTexture = new T.CanvasTexture(shade)
  shadowTexture.colorSpace = T.SRGBColorSpace
  const shadowMat = new T.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
  materials.push(shadowMat)
  const shadowShape = shape(new T.PlaneGeometry(1, 1))
  function shadow(x: number, z: number, width: number, length: number) {
    const patch = mesh(shadowShape, shadowMat, x, -.061, z)
    patch.rotation.x = -Math.PI / 2
    patch.scale.set(width, length, 1)
  }
  shadow(.9, -.75, 7, 4)
  for (const [index, [x, z, h]] of trees.entries()) {
    shadow(x + .75, z - .6, 3.9, 3.05)
    const trunk = mesh(trunks, cedar, x, h * .44, z)
    trunk.scale.y = h * .89
    for (let branch = 0; branch < 4; branch++) {
      const dx = Math.cos(branch * 2.4) * .86
      const dz = Math.sin(branch * 2.4) * .6
      const from = new T.Vector3(x, h * .46, z)
      const to = new T.Vector3(x + dx, h * (.78 + random() * .12), z + dz)
      const delta = to.clone().sub(from)
      const mid = from.clone().lerp(to, .5)
      const stem = mesh(trunks, cedar, mid.x, mid.y, mid.z)
      stem.scale.set(.63, delta.length(), .63)
      stem.quaternion.setFromUnitVectors(up, delta.normalize())
      const crown = mesh(foliage, makeMat(leafColors[(index + branch) % leafColors.length]), to.x, to.y, to.z)
      crown.scale.set(1.32, .94, 1.08)
    }
  }
  function bench(x: number, z: number, angle: number) {
    shadow(x + .28, z - .22, 2.9, 1.55)
    const frame = new T.Group()
    frame.position.set(x, -.065, z)
    frame.rotation.y = angle
    scene.add(frame)
    for (let plank = 0; plank < 3; plank++) {
      timber(0, .45, plank * .16, 1.9, .09, .15, paleWood, frame)
      timber(0, .69 + plank * .14, -.09, 1.9, .105, .06, paleWood, frame)
    }
    for (const end of [-.72, .72]) {
      timber(end, .23, .35, .13, .46, .15, cedar, frame)
      timber(end, .47, -.13, .13, .94, .12, cedar, frame)
    }
  }
  bench(3.3, -8.8, .56)
  bench(-3.9, -11, -.54)

  // Batch the stationary architecture using the shared material boundaries.
  scene.updateMatrixWorld(true)
  for (const material of [cedar, roof, paleWood, grainMat, stone, stoneLight]) {
    const pieces: T.Mesh[] = []
    scene.traverse(object => {
      if (object instanceof T.Mesh && object.material === material && object.parent !== door) pieces.push(object)
    })
    if (pieces.length < 2) continue
    const baked = pieces.map(piece => piece.geometry.clone().applyMatrix4(piece.matrixWorld))
    const combined = mergeGeometries(baked)
    baked.forEach(part => part.dispose())
    if (combined) {
      pieces.forEach(piece => piece.removeFromParent())
      mesh(shape(combined), material, 0, 0, 0)
    }
  }

  host.append(renderer.domElement)
  const journey = { progress: 0, x: -3.5, y: 2.3, z: 13.6, look: 0, aim: 2.15, depth: -6 }
  const view = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .to(journey, { progress: .33, x: -.63, y: 2.07, z: 5.6, look: .15, aim: 2.06, depth: -6, duration: .33 })
    .to(journey, { progress: .64, x: .08, y: 1.84, z: -.75, look: .5, aim: 1.95, depth: -10, duration: .31 })
    .to(journey, { progress: 1, x: -.48, y: 1.69, z: -5.2, look: 2.1, aim: 2.02, depth: -14, duration: .36 })
  let frame = 0
  let disposed = false
  let visible = true
  let slow = 0
  let activeAct = ''

  function draw() {
    frame = 0
    if (disposed || !visible || document.hidden) return
    const begin = performance.now()
    const p = journey.progress
    camera.position.set(journey.x, journey.y, journey.z)
    camera.lookAt(target.set(journey.look, journey.aim, journey.depth))
    vault.position.copy(camera.position)
    door.rotation.y = -1.35 - p * .35
    backdrop.uniforms.horizon.value.lerpColors(warmSky, sky, .26 * (1 - p))
    sunlight.intensity = 2.1 + p * .5
    renderer.render(scene, camera)
    const act = p < .32 ? '1' : p < .65 ? '2' : '3'
    if (activeAct !== act) {
      activeAct = act
      chapter.dataset.act = act
    }
    if (progressBar) progressBar.style.transform = `scaleX(${p})`
    slow = performance.now() - begin > 45 ? slow + 1 : Math.max(0, slow - 1)
    if (slow >= 10) fail()
  }
  function requestDraw() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height || disposed) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    requestDraw()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
    if (visible) requestDraw()
  })
  visibility.observe(host)
  document.addEventListener('visibilitychange', requestDraw)
  const scroll = ScrollTrigger.create({
    trigger: chapter,
    start: 'top 12px',
    end: 'bottom bottom',
    onUpdate: ({ progress }) => {
      view.progress(progress)
      requestDraw()
    },
  })
  const chapterResize = new ResizeObserver(() => scroll.refresh())
  chapterResize.observe(chapter)
  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    scroll.kill()
    view.kill()
    resizeObserver.disconnect()
    chapterResize.disconnect()
    visibility.disconnect()
    document.removeEventListener('visibilitychange', requestDraw)
    renderer.domElement.removeEventListener('webglcontextlost', fail)
    for (const g of geometry) g.dispose()
    for (const material of materials) material.dispose()
    shrubs.dispose()
    grasses.dispose()
    shadowTexture.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
  function fail() {
    dispose()
    onFailure()
  }
  renderer.domElement.addEventListener('webglcontextlost', fail)
  resize()
  requestAnimationFrame(() => {
    if (!disposed) scroll.refresh()
  })
  return dispose
}
