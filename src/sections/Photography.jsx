import { useEffect, useRef, useState } from 'react'
import Camera from '../components/Camera'
import PhotoViewer from '../components/PhotoViewer'
import { Arrow, Grid } from '../components/Icons'
import { photographs } from '../data/photographs'

function Print({ photo, wide }) {
  const image = useRef(null)
  const [ready, setReady] = useState(false)
  // Start with a small, usable frame. The browser keeps showing it as the
  // responsive source loads. A cached thumbnail can finish before hydration.
  useEffect(() => {
    if (image.current.complete) setReady(true)
  }, [])

  const connection = ready && navigator.connection
  const preview = ready && !connection?.saveData && !/2g|3g/.test(connection?.effectiveType)
  return (
    <img ref={image} src={photo.thumb} alt={photo.alt} width={photo.width} height={photo.height}
      loading="lazy" decoding="async" onLoad={() => setReady(true)}
      srcSet={preview ? photo.previewSet : undefined}
      sizes={wide ? '(max-width: 767px) 100vw, (min-width: 1600px) 780px, 51vw' : '(max-width: 767px) 51vw, (min-width: 1600px) 400px, 27vw'} />
  )
}

export default function Photography({ cameraRef, active }) {
  const [viewer, setViewer] = useState(null)

  function open(event, index) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setViewer(index)
  }

  return (
    <section id="photography" className="photography" aria-labelledby="photography-title">
      <Camera ref={cameraRef} active={active} />
      <div className="wrap chapter">
        <div className="photo-intro">
          <p className="kicker mono">04 / Behind the lens</p>
          <h2 id="photography-title">Photography<span>.</span></h2>
          <p className="photo-story">
            I like catching the city between moments. An empty platform at 11:09 pm,
            the last bit of sun at a traffic light, someone framed by an arch.
          </p>
          <div>
            <a href="#photo-index" className="pill browse" aria-haspopup="dialog" onClick={e => open(e, 'all')}>
              <Grid /> View all {photographs.length} photos
            </a>
          </div>
        </div>

        <div className="photo-grid">
          {photographs.slice(0, 6).map((photo, index) => {
            const wide = photo.width > photo.height
            return (
              <a className={wide ? 'wide' : ''} key={photo.id} href={photo.full} aria-haspopup="dialog"
                onClick={e => open(e, index)}>
                <span className="photo-window">
                  <Print photo={photo} wide={wide} />
                </span>
                <span className="photo-label">
                  <span className="mono">0{index + 1}</span> {photo.title} <Arrow />
                </span>
              </a>
            )
          })}
        </div>
        <a href="#photo-index" className="inline album-link" aria-haspopup="dialog" onClick={e => open(e, 'all')}>
          <Grid /> Browse the gallery
        </a>
        <noscript>
          <ol id="photo-index">
            {photographs.map(photo => <li key={photo.id}><a href={photo.full}>{photo.title}</a></li>)}
          </ol>
        </noscript>
        {viewer !== null && <PhotoViewer start={viewer} onDismiss={() => setViewer(null)} />}
      </div>
    </section>
  )
}
