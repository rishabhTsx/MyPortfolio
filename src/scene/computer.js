import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Group,
  Mesh, MeshBasicMaterial, MeshPhongMaterial, PlaneGeometry, TubeGeometry, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { makeScreen, texture } from './screen'

// Connect rounded rectangular contours from back to front. The same profiles
// describe the outer shell, recessed bezel, and the curved edges of the glass.
function contours(rings) {
  const points = [], uv = [], faces = []
  const steps = 10
  const count = 4 * (steps + 1)
  rings.forEach(([width, height, radius, depth], layer) => {
    for (let corner = 0; corner < 4; corner++) {
      const cx = (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius)
      const cy = (corner < 2 ? 1 : -1) * (height / 2 - radius)
      for (let j = 0; j <= steps; j++) {
        const angle = (corner + j / steps) * Math.PI / 2
        const x = cx + radius * Math.cos(angle)
        const y = cy + radius * Math.sin(angle)
        const i = points.length / 3
        points.push(x, y, depth)
        uv.push(.5 + x / rings[0][0], .5 + y / rings[0][1])
        if (layer) {
          const next = (i + 1) % count === 0 ? i + 1 - count : i + 1
          faces.push(i - count, next - count, next, i - count, next, i)
        }
      }
    }
  })
  const start = (rings.length - 1) * count
  for (let i = 1; i < count - 1; i++) faces.push(start, start + i, start + i + 1)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

export function makeComputer() {
  const group = new Group()
  const solid = []
  const bone = '#e1e5e3', cream = '#f7faf9', grey = '#9ea6a4'
  const dark = '#322f2c', accent = '#189272'
  const screen = makeScreen()

  function part(geometry, color, x, y, z, rx = 0, ry = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    if (rx) g.rotateX(rx)
    if (ry) g.rotateY(ry)
    g.translate(x, y, z)
    const colors = new Float32Array(g.attributes.position.count * 3)
    const tint = new Color(color)
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i)
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    solid.push(g)
  }
  // Reuse the expensive rounded profiles for repeated keys and vents.
  const boxes = new Map()
  function box(w, h, d, r, ...props) {
    const key = [w, h, d, r].join(',')
    if (!boxes.has(key)) boxes.set(key, new RoundedBoxGeometry(w, h, d, r > .08 ? 4 : 1, r))
    part(new BufferGeometry().copy(boxes.get(key)), ...props)
  }
  function decal(geometry, map, x, y, z, rx = 0, ry = 0, transparent = false) {
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ map, transparent, depthWrite: !transparent }))
    mesh.position.set(x, y, z)
    mesh.rotation.set(rx, ry, 0)
    group.add(mesh)
  }

  // Rubber feet, plinth and the two halves of the plastic case.
  box(3.03, .16, 2.52, .07, '#37403f', 0, .09, 0)
  box(3.13, .27, 2.63, .08, '#b4bdbb', 0, .22, 0)
  box(3.36, 3.52, 2.49, .19, bone, 0, 2.07, -.245)
  box(3.28, 3.44, .19, .085, '#747e7b', 0, 2.07, .996)
  box(3.4, 3.56, .54, .15, '#eef2f0', 0, 2.07, 1.274)

  // The bezel is built up around a recessed dark display.
  part(contours([
    [3.16, 2.56, .32, 1.524], [3.14, 2.54, .32, 1.571],
    [3.09, 2.49, .31, 1.60], [2.99, 2.39, .29, 1.61],
    [2.94, 2.34, .28, 1.605], [2.90, 2.30, .28, 1.584],
    [2.76, 2.16, .27, 1.55],
  ]), bone, 0, 2.38, 0)
  part(contours([
    [2.84, 2.24, .275, 1.565], [2.76, 2.16, .265, 1.578],
    [2.66, 2.06, .26, 1.582], [2.6, 2, .25, 1.584],
  ]), '#171a18', 0, 2.38, 0)
  decal(contours([
    [2.666, 2.076, .28, 1.589], [2.56, 1.975, .29, 1.626],
    [2.32, 1.8, .3, 1.65], [1.8, 1.4, .32, 1.663],
  ]), screen.map, 0, 2.38, 0)

  // Floppy drive, power switch, status light and front name plate.
  box(1.47, .126, .04, .019, grey, .656, .814, 1.542)
  box(1.421, .075, .042, .017, '#1c2220', .656, .827, 1.549)
  box(.31, .14, .075, .028, '#818a89', 1.186, .596, 1.554)
  box(.267, .103, .095, .026, accent, 1.186, .61, 1.576)
  box(.106, .106, .055, .025, dark, -1.325, .705, 1.55)
  box(.064, .064, .055, .022, '#4cffb1', -1.325, .705, 1.561)
  decal(new PlaneGeometry(.99, .26), texture(380, 100, c => {
    c.fillStyle = '#2c3834'
    c.font = 'bold 68px monospace'
    c.fillText('RT-01', 2, 73)
    c.transform(1, 0, -.35, 1, 0, 0)
    ;['#37b68f', '#107c5c', '#233933'].forEach((color, i) => {
      c.fillStyle = color
      c.fillRect(263 + i * 32, 23, 25, 48)
    })
  }), -.705, .708, 1.548, 0, 0, true)
  for (let i = 0; i < 11; i++) {
    const z = -.99 + i * .142
    box(.03, .58, .079, .014, '#f2f8f6', 1.674, 3.174, z)
    box(.026, .56, .066, .012, '#3e4946', 1.68, 3.19, z)
    box(.43, .026, .066, .012, '#6f7775', 1.18, 3.83, z)
    box(.43, .026, .066, .012, '#6f7775', -1.18, 3.83, z)
  }
  for (let i = 0; i < 7; i++) {
    box(.026, .058, 1.58, .012, '#56635f', 1.68, .642 + i * .107, -.258)
  }

  // Mechanical keyboard with stepped rows, green escape and return keys.
  const tilt = .103, kz = 2.67, kx = -.18
  box(3.91, .14, 1.35, .062, '#64746f', kx, .091, kz)
  box(3.98, .208, 1.43, .094, bone, kx, .193, kz, tilt)
  box(3.75, .085, 1.222, .04, '#404a48', kx, .265, kz, tilt)
  const rows = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,2],
    [1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],
    [1.75,1,1,1,1,1,1,1,1,1,1,1,2.25],
    [2,1,1,1,1,1,1,1,1,1,1,2,1],
    [1.25,1.25,1.25,6.25,1,1,1,1,1],
  ]
  rows.forEach((row, r) => {
    let cursor = -7.5
    row.forEach((size, i) => {
      const x = kx + (cursor + size / 2) * .244
      const z = (r - 2) * .234
      const y = .366 - tilt * z
      const action = r === 0 && !i || r === 2 && i === row.length - 1
      const color = action ? accent : (size > 1 && size < 3 || r === 4 && size === 1) ? '#959f9b' : cream
      box(.244 * size - .008, .144, .229, .034, color, x, y, kz + z, tilt)
      if (!action && size < 3) box(.044, .006, .012, .002, '#707e79', x - .037, y + .076, kz + z - .03, tilt)
      cursor += size
    })
  })

  // Two-button mouse with a looping cable.
  const mx = 2.506, mz = 2.196
  box(.682, .23, 1.01, .113, '#56615e', mx, .148, mz)
  box(.704, .263, 1.037, .127, bone, mx, .192, mz)
  box(.665, .209, .68, .101, bone, mx, .252, mz + .135, .107)
  for (const side of [-1, 1]) box(.312, .099, .392, .048, cream, mx + side * .163, .309, mz - .262, -.118)

  function cable(points) {
    const path = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    part(new TubeGeometry(path, 90, .039, 8, false), '#27302d', 0, 0, 0)
    part(new TubeGeometry(path, 90, .046, 6, false), '#a2aeaa', 0, -.036, 0)
  }
  cable([[.9,.15,-1.35],[1.86,.05,-1.82],[2.6,.05,-1.48],[2.71,.05,-.91],
    [2.04,.05,-.12],[2.11,.05,.48],[2.66,.05,.87],[mx,.156,1.78]])
  cable([[-1.49,.16,-.91],[-2.05,.055,-.59],[-2.5,.05,.04],[-2.45,.05,.8],[-1.53,.05,1.44],[-1.49,.19,2.13]])

  // Bake static parts into a single draw call. Transparent contact shadows
  // are inexpensive, even on phones, and travel with the model when turned.
  const shell = new Mesh(mergeGeometries(solid), new MeshPhongMaterial({
    vertexColors: true, shininess: 24, specular: 0x252421,
  }))
  group.add(shell)
  function shadow(w, d, x, z, blur, alpha) {
    const map = texture(256, 256, c => {
      c.shadowColor = 'rgba(17, 35, 31, ' + alpha + ')'
      c.shadowBlur = blur
      c.shadowOffsetX = 300
      c.beginPath()
      c.roundRect(64 - 300, 64, 128, 128, 14)
      c.fill()
    })
    decal(new PlaneGeometry(w * 2, d * 2), map, x, .001, z, -Math.PI / 2, 0, true)
  }
  shadow(3.25, 2.89, .28, -.04, 40, .49)
  shadow(3.03, 2.56, .04, 0, 9, .79)
  shadow(4.02, 1.53, kx + .07, kz, 21, .4)
  shadow(3.84, 1.36, kx, kz, 6, .67)
  shadow(.79, 1.05, mx + .065, mz, 27, .5)
  shadow(.65, .98, mx, mz, 11, .57)

  return { group, screen }
}
