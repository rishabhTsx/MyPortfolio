import {
  DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer,
} from 'three'
import { makeComputer } from './computer'

export function studio(canvas) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL 2 is unavailable')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-3.68, 3.68, 3.22, -3.22, .1, 50)
  const homePitch = Math.atan2(4.8, 12)
  const distance = Math.hypot(4.8, 12)
  const { group, screen } = makeComputer()
  scene.add(group, new HemisphereLight(0xf7fbff, 0xe4eee9, 1.47))
  const key = new DirectionalLight(0xfffdf9, 2.14)
  key.position.set(-4, 7, 4)
  const rim = new DirectionalLight(0xfffcff, 1.32)
  rim.position.set(2, 4, -7)
  scene.add(key, rim)

  return {
    prepare() {
      return renderer.compileAsync(scene, camera)
    },
    draw(angle = 0, elevation = 0, blink = false, mode = 0) {
      screen.draw(blink, mode)
      const theta = .52 + angle
      const phi = homePitch + elevation
      // An explicit orbit keeps the horizon continuous even over the poles.
      camera.rotation.set(-phi, theta, 0, 'YXZ')
      camera.position.set(0, 1.74, .86)
      camera.translateZ(distance)
      // Allow for the keyboard and mouse swinging above or below the monitor.
      const vertical = Math.abs(Math.cos(phi)), depth = Math.abs(Math.sin(phi))
      const span = Math.max(1.74 * vertical + 3.45 * depth, 2.11 * vertical + 2.93 * depth)
      const zoom = Math.min(1, 3.12 / span)
      if (camera.zoom !== zoom) {
        camera.zoom = zoom
        camera.updateProjectionMatrix()
      }
      renderer.render(scene, camera)
    },
    resize(width, dpr) {
      const size = Math.min(Math.round(width * dpr), 1440)
      renderer.setSize(size, Math.round(size * 7 / 8), false)
    },
    dispose() {
      group.children.forEach(({ geometry, material }) => {
        geometry.dispose()
        material.map?.dispose()
        material.dispose()
      })
      renderer.dispose()
    }
  }
}
