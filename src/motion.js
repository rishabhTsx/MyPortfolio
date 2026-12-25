import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { footerTrail } from './footerTrail'
import { createCursor } from './cursor'

gsap.registerPlugin(ScrollTrigger)

function interactiveCovers() {
  const hover = gsap.matchMedia()
  hover.add('(hover: hover) and (pointer: fine)', () => {
    const listeners = new AbortController()
    gsap.utils.toArray('.cover').forEach(cover => {
      let tiltX, tiltY
      const options = { ease: 'power3.out', duration: .55 }
      cover.addEventListener('pointerenter', () => {
        gsap.set(cover, { transformPerspective: 900 })
        tiltX = gsap.quickTo(cover, 'rotationX', options)
        tiltY = gsap.quickTo(cover, 'rotationY', options)
      }, { once: true, signal: listeners.signal })
      cover.addEventListener('pointermove', e => {
        if (!tiltX) return
        const box = cover.getBoundingClientRect()
        tiltX(7 * (.5 - (e.clientY - box.top) / box.height))
        tiltY(9 * ((e.clientX - box.left) / box.width - .5))
      }, { signal: listeners.signal })
      cover.addEventListener('pointerleave', () => {
        tiltX?.(0)
        tiltY?.(0)
      }, { signal: listeners.signal })
    })
    return () => {
      listeners.abort()
      gsap.killTweensOf('.cover')
      gsap.set('.cover', { clearProps: 'transform' })
    }
  })
  return hover
}

// The empty track stays in flow. Only the artwork mounts and unmounts,
// so reversing through either edge never changes the scroll distance.
function photographyIntro(signal, setCameraVisible) {
  const section = document.querySelector('.photography')
  const track = section.querySelector('.capture')
  const camera = track.querySelector('.snapshot')
  const flash = track.querySelector('.flash')
  const chapter = section.querySelector('.chapter')
  const header = document.querySelector('.site-header')

  // On 3G, waiting for proximity can leave the entire first pass blank.
  // Retain decoded images across camera mounts to avoid cache revalidation.
  const slow = /2g|3g/.test(navigator.connection?.effectiveType)
  const layers = []
  let preload
  function loadCamera() {
    preload?.disconnect()
    for (const layer of ['body', 'lens', 'iris', 'reflection']) {
      const image = new Image()
      if (slow) image.fetchPriority = 'high'
      image.src = '/camera/' + layer + '.webp'
      layers.push(image)
    }
    Promise.all(layers.map(image => image.decode())).then(() => {
      if (!signal.aborted) track.classList.add('decoded')
    }).catch(() => { /* Skip the flash if the camera cannot load. */ })
  }
  if (slow) {
    loadCamera()
  } else {
    preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadCamera()
    }, { rootMargin: '220% 0px' })
    preload.observe(track)
  }

  let mounted = false
  const sequence = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: track, start: 'top 38%', end: () => 'bottom ' + header.offsetHeight,
      scrub: .16, toggleClass: 'in-frame',
    },
    onUpdate() {
      const p = this.progress()
      const visible = p > 0 && p < .82
      if (visible === mounted) return
      mounted = visible
      setCameraVisible(visible)
    },
  })
  // Pause at the midpoint while the aperture closes and the flash fills
  // the viewport. All phases share one reversible scroll position.
  sequence.fromTo(camera,
    { x: '50vw', xPercent: 56, rotate: 12, scale: .9, '--focus': '-48deg' },
    { x: '0vw', xPercent: 0, rotate: 0, scale: 1, '--focus': '0deg', duration: .35, ease: 'power1.out' }, .01)
    .fromTo(camera, { '--aperture': 1, '--glow': 0 },
      { '--aperture': .38, '--glow': 1, duration: .035, repeat: 1, yoyo: true }, .36)
    .fromTo(flash, { opacity: 0, '--radius': '0vmax' },
      { opacity: 1, '--radius': '110vmax', duration: .065, ease: 'power2.out' }, .37)
    .to(flash, { opacity: 0, duration: .075, ease: 'power1.inOut' }, .45)
    .to(camera, { x: '-50vw', xPercent: -56, rotate: -12, scale: .9, '--focus': '40deg',
      duration: .35, ease: 'power1.in' }, .46)
    .fromTo(chapter, { opacity: 0, y: 42 }, { opacity: 1, y: 0, duration: .18, ease: 'power2.out' }, .82)
    // Focus the whole spread after the camera leaves. Keep the filter off
    // the fixed camera and release the blur layer once the gallery is clear.
    .fromTo(chapter, { filter: 'blur(12px)' },
      { filter: 'blur(0px)', duration: .18, ease: 'power1.inOut', clearProps: 'filter' }, .82)

  // Tab navigation must never land on an invisible gallery control.
  chapter.addEventListener('focusin', () => {
    if (sequence.progress() < .82) chapter.scrollIntoView({ behavior: 'instant' })
  }, { signal })
  signal.addEventListener('abort', () => {
    preload?.disconnect()
    layers.length = 0
    track.classList.remove('in-frame', 'decoded')
    setCameraVisible(false)
  }, { once: true })
}

function countTotals(signal) {
  const formatter = new Intl.NumberFormat('en-US')
  const running = new Map()
  const header = document.querySelector('.site-header')
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const display = target.lastElementChild
      if (!isIntersecting) {
        running.get(display)?.kill()
        running.delete(display)
        display.textContent = '0'
        continue
      }
      const counter = { progress: 0 }
      display.textContent = '0'
      const tween = gsap.to(counter, {
        progress: 1, duration: 1.35, ease: 'power2.out',
        onUpdate() {
          const value = formatter.format(Math.round(counter.progress * Number(target.dataset.count)))
          if (display.textContent !== value) display.textContent = value
        },
        onComplete() {
          display.textContent = ''
          running.delete(display)
        },
      })
      running.set(display, tween)
    }
  }, { rootMargin: '-' + header.offsetHeight + 'px 0px 0px' })
  const totals = document.querySelectorAll('[data-count]')
  totals.forEach(el => observer.observe(el))
  signal.addEventListener('abort', () => {
    observer.disconnect()
    running.forEach(tween => tween.kill())
    totals.forEach(el => { el.lastElementChild.textContent = '' })
  }, { once: true })
}

export function animatePage(setCameraVisible) {
  const listeners = new AbortController()
  const stopCursor = createCursor()
  const covers = interactiveCovers()
  const stopTrail = footerTrail(document.querySelector('footer'))
  // Never hide a section while waiting for GSAP or an intersection event.
  const entrances = new Set()
  const observer = new IntersectionObserver(entries => {
    const targets = entries.filter(e => e.isIntersecting).map(e => e.target)
    targets.forEach((el, index) => {
      observer.unobserve(el)
      const y = el.matches('h2, .project') ? 54 : 26
      const x = el.matches('.timeline li, .credentials li') ? 34 : 0
      const animation = el.animate([
        { transform: 'translate(' + x + 'px,' + y + 'px)', opacity: .18 },
        { transform: 'none', opacity: 1 },
      ], {
        duration: 750, delay: Math.min(index, 4) * 55,
        easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards',
      })
      entrances.add(animation)
      animation.onfinish = () => entrances.delete(animation)
    })
  }, { rootMargin: '0px 0px 5% 0px' })

  const reveals = gsap.utils.toArray('[data-reveal]')
  // Let the compositor sample native scroll position, even while the main
  // thread is decoding images. Older browsers use the same GSAP keyframes.
  const linked = []
  function parallax(subject, element, from, to, scrub = .4) {
    const transform = ({ yPercent, scale }) => 'translateY(' + yPercent + '%) scale(' + scale + ')'
    if (window.ViewTimeline) {
      linked.push(element.animate([
        { transform: transform(from) }, { transform: transform(to) },
      ], { timeline: new ViewTimeline({ subject }), fill: 'both' }))
    } else {
      gsap.fromTo(element, from, {
        ...to, ease: 'none',
        scrollTrigger: { trigger: subject, start: 'top bottom', end: 'bottom top', scrub },
      })
    }
  }
  const context = gsap.context(() => {
    photographyIntro(listeners.signal, setCameraVisible)
    countTotals(listeners.signal)
    reveals.forEach(el => {
      if (!el.getClientRects().length || el.getBoundingClientRect().top >= innerHeight) observer.observe(el)
    })
    if (window.ScrollTimeline) {
      linked.push(document.querySelector('.progress').animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { timeline: new ScrollTimeline({ source: document.scrollingElement }), fill: 'both' },
      ))
    } else {
      gsap.fromTo('.progress', { scaleX: 0 }, {
        scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true },
      })
    }
    // Move the type and the desk at different rates while keeping native scrolling.
    const hero = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .4 },
    })
    hero.to('.intro', { yPercent: -12 }, 0)
      .to('.stage-motion', { yPercent: 22, rotation: -6, scale: .87 }, 0)
      .to('.stage .rays', { xPercent: -90, yPercent: -110, opacity: 0 }, 0)

    // Scrub only the artwork. The anchor and its hover tilt stay independent.
    gsap.utils.toArray('.artwork-depth').forEach((art, index) => {
      const banner = art.parentElement.classList.contains('banner')
      const offset = banner ? 1.5 : index % 2 ? 6 : 9
      parallax(art.closest('.project'), art, { yPercent: offset, scale: 1.045 },
        { yPercent: -offset, scale: banner ? 1.035 : .96 })
    })
    const portrait = document.querySelector('.portrait')
    parallax(portrait, portrait.firstElementChild, { yPercent: 7, scale: 1.15 }, { yPercent: -5, scale: 1.1 })

    // Give each print its own speed. The extra scale keeps the edges inside
    // the window throughout the pan, including on a rapid direction change.
    gsap.utils.toArray('.photo-window').forEach((frame, index) => {
      const depth = [4, 7, 5][index % 3]
      parallax(frame, frame.firstElementChild, { yPercent: -depth, scale: 1.17 },
        { yPercent: depth, scale: 1.02 + depth * .02 }, .35)
    })
    gsap.from('footer h2 > span > span', {
      yPercent: 100, stagger: .14, ease: 'power2.out',
      scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'top 34%', scrub: .35 },
    })
    gsap.from('.footer-bar > *', {
      y: 24, opacity: .25, duration: .65, stagger: .06, ease: 'power3.out',
      scrollTrigger: { trigger: '.footer-bar', start: 'top 98%', once: true },
    })
    gsap.fromTo('.timeline-line', { scaleY: 0 }, {
      scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 60%', end: 'bottom 60%', scrub: .3 },
    })
  })
  // The floating navigation does not change the document height. Refreshing
  // on its close would cancel the browser's in-progress fragment navigation.
  const refresh = event => {
    if (event.target.matches('main details')) ScrollTrigger.refresh()
  }
  document.addEventListener('toggle', refresh, true)
  return () => {
    observer.disconnect()
    listeners.abort()
    stopCursor?.()
    stopTrail()
    covers.revert()
    document.removeEventListener('toggle', refresh, true)
    context.revert()
    entrances.forEach(animation => animation.cancel())
    linked.forEach(animation => animation.cancel())
  }
}
