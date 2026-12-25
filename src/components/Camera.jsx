import { useEffect, useImperativeHandle, useRef, useState } from 'react'

// Only the camera layers rerender when the scroll timeline crosses an edge.
export default function Camera({ ref, active }) {
  const [visible, setVisible] = useState(false)
  const track = useRef(null)
  useImperativeHandle(ref, () => setVisible, [])

  useEffect(() => {
    if (!active) return
    const element = track.current
    // On 3G start alongside the motion module, ahead of the 3D worker.
    // Keep all four layers decoded across scroll reversals.
    const slow = /2g|3g/.test(navigator.connection?.effectiveType)
    const layers = []
    let observer
    function load() {
      observer?.disconnect()
      for (const layer of ['body', 'lens', 'iris', 'reflection']) {
        const image = new Image()
        if (slow) image.fetchPriority = 'high'
        image.src = '/camera/' + layer + '.webp'
        layers.push(image)
      }
      Promise.all(layers.map(image => image.decode())).then(() => {
        if (layers.length) element.classList.add('decoded')
      }).catch(() => { /* Skip the flash if the camera cannot load. */ })
    }
    if (slow) load()
    else {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) load()
      }, { rootMargin: '220% 0px' })
      observer.observe(element)
    }
    return () => {
      observer?.disconnect()
      layers.length = 0
      element.classList.remove('decoded')
    }
  }, [active])
  return (
    <div ref={track} className="capture" aria-hidden="true">
      <div className="snapshot">
        {visible && (
          <div className="camera">
            <div className="lens" />
            <div className="iris" />
            <div className="reflection" />
            <i />
          </div>
        )}
      </div>
      <div className="flash" />
    </div>
  )
}
