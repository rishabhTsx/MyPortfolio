import { useLayoutEffect, useRef, useState } from 'react'
import { Grid } from './Icons'
import { photographs } from '../data/photographs'

const count = photographs.length

function FullFrame({ photo }) {
  const [loaded, setLoaded] = useState(false)
  const connection = navigator.connection
  const limited = connection?.saveData || /2g|3g/.test(connection?.effectiveType)
  const srcSet = limited ? undefined : photo.previewSet + ', ' + photo.full + ' ' + photo.width + 'w'

  return (
    <div className="full-frame">
      <img src={photo.thumb} alt="" draggable="false" />
      <img src={photo.preview} srcSet={srcSet} sizes={'min(94vw, ' + Math.ceil(86 * photo.width / photo.height) + 'vh)'}
        alt={photo.alt} fetchPriority="high" draggable="false" decoding="async"
        className={loaded ? 'loaded' : ''} onLoad={() => setLoaded(true)} />
    </div>
  )
}

export default function PhotoViewer({ start, onDismiss }) {
  const [index, setIndex] = useState(start)
  const modal = useRef(null)
  const close = useRef(null)
  const sheet = useRef(null)
  const lastFrame = useRef(null)
  const gesture = useRef(null)
  const browsing = index === 'all'

  useLayoutEffect(() => {
    modal.current.showModal()
  }, [])

  useLayoutEffect(() => {
    if (browsing && lastFrame.current !== null) {
      const selected = sheet.current.children[lastFrame.current]
      selected.focus({ preventScroll: true })
      selected.scrollIntoView({ block: 'center', behavior: 'instant' })
    } else if (!browsing) {
      // The thumbnail that previously held keyboard focus has been unmounted.
      if (!modal.current.contains(document.activeElement)) close.current.focus()
      lastFrame.current = index
    }
  }, [browsing, index])

  function step(direction) {
    setIndex(current => (current + count + direction) % count)
  }

  function keyDown(event) {
    if (browsing || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      step(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  function startSwipe(event) {
    if (!event.isPrimary || event.button !== 0) {
      gesture.current = null
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { x: event.clientX, y: event.clientY }
  }

  function endSwipe(event) {
    if (!gesture.current) return
    const dx = event.clientX - gesture.current.x
    const dy = event.clientY - gesture.current.y
    gesture.current = null
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) step(dx < 0 ? 1 : -1)
  }

  return (
    <dialog ref={modal} className="photo-viewer" aria-label="Photography" onClose={onDismiss} onKeyDown={keyDown}>
      <div className="viewer-bar">
        {browsing
          ? <h3>Photography <span className="mono">/ {count} photos</span></h3>
          : <button className="inline" onClick={() => setIndex('all')}><Grid /> All photos</button>}
        <button ref={close} className="viewer-control" aria-label="Close gallery" onClick={() => modal.current.close()}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="m4 4 12 12M4 16 16 4" />
          </svg>
        </button>
      </div>

      {browsing ? (
        <div className="contact-sheet" ref={sheet}>
          {photographs.map((photo, number) => (
            <button key={photo.id} aria-label={'View ' + photo.title} onClick={() => setIndex(number)}>
              <img src={photo.thumb} width={photo.width} height={photo.height} loading="lazy" decoding="async" alt={photo.alt} />
              <span className="mono">{String(number + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="viewer-stage" onPointerDown={startSwipe} onPointerUp={endSwipe}
            onPointerCancel={() => { gesture.current = null }}>
            <FullFrame key={index} photo={photographs[index]} />
          </div>
          <div className="viewer-footer">
            <p aria-live="polite" aria-atomic="true">
              <span className="mono">{String(index + 1).padStart(2, '0')} / {count}</span>
              {photographs[index].title}
            </p>
            {[-1, 1].map(direction => (
              <button key={direction} className="viewer-control" onClick={() => step(direction)}
                aria-label={direction < 0 ? 'Previous photo' : 'Next photo'}>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d={direction < 0 ? 'M21 12H3m8-8-8 8 8 8' : 'M3 12h18m-8-8 8 8-8 8'} />
                </svg>
              </button>
            ))}
          </div>
        </>
      )}
    </dialog>
  )
}
