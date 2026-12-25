import { studio } from './studio'

let view
let firstFrame = true

self.postMessage('loaded')

self.onmessage = ({ data }) => {
  if (data.surface) {
    data.surface.addEventListener('webglcontextlost', () => self.postMessage('lost'))
    view = studio(data.surface)
  } else if (data.pose) {
    view.draw(...data.pose)
    if (firstFrame) {
      firstFrame = false
      self.postMessage('ready')
    }
  } else {
    view.resize(data.width, data.dpr)
  }
}
