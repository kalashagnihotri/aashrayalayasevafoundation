import { BufferGeometry, Float32BufferAttribute } from 'three'

export function ridgeGeometry(profile: readonly number[], width: number, floor: number) {
  const points: number[] = []
  const faces: number[] = []
  const count = profile.length
  const peak = Math.max(...profile) - floor
  // Fold back each paper ridge in depth while keeping its silhouette intact.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < count; i++) {
      const height = profile[i] - floor
      const recess = .12 + .53 * (height / peak)
      const x = width * (i / (count - 1) - .5)
      const depth = row === 0 ? 0 : -recess * row / 2 + (row === 1 ? .035 * Math.sin(i * 1.618) : 0)
      points.push(x, floor + height * (1 - row / 2), depth)
      if (row === 2 || i === count - 1) continue
      const top = row * count + i
      const bottom = top + count
      if ((row + i) % 2 === 0) faces.push(top, bottom, bottom + 1, top, bottom + 1, top + 1)
      else faces.push(top, bottom, top + 1, bottom, bottom + 1, top + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}
