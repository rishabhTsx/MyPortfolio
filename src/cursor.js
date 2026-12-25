export function createCursor() {
  if (!matchMedia('(any-pointer: fine) and (any-hover: hover) and (forced-colors: none)').matches) return
  const root = document.documentElement
  const cursor = document.createElement('div')
  cursor.className = 'pointer'
  cursor.setAttribute('aria-hidden', 'true')
  cursor.innerHTML = `<svg viewBox="0 0 48 48" fill="white">
    <path class="pointer-tip" d="M24 24 44 35l-9 1-4 9Z" stroke="white" stroke-linejoin="round"/>
    <g class="pointer-link"><circle cx="24" cy="24" r="23"/>
      <path d="M16 32 32 16M17 16h15v15" fill="none" stroke="black" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  let bounce
  let previous

  function hide() {
    previous = null
    root.classList.remove('tracking')
    cursor.remove()
  }
  function move(event) {
    if (event.pointerType !== 'mouse') {
      if (previous) hide()
      return
    }
    if (previous !== event.target) {
      enter(event.target)
      previous = event.target
    }
    if (!cursor.isConnected) return
    cursor.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)'
  }
  function enter(target) {
    if (target.closest('.model, .stack-window, input, textarea, [contenteditable]')) {
      hide()
      return
    }
    // Modal dialogs live above every body stacking context.
    const layer = target.closest('dialog[open]') || document.body
    if (cursor.parentNode !== layer) layer.append(cursor)
    root.classList.add('tracking')
    cursor.classList.toggle('action', !!target.closest('a[href], button:enabled, summary, [role="button"]'))
  }
  function press(event) {
    if (!cursor.isConnected || event.button !== 0) return
    bounce?.cancel()
    bounce = cursor.firstChild.animate(
      [1, .7, 1.13, .96, 1].map(scale => ({ transform: 'scale(' + scale + ')', easing: 'ease-out' })),
      { duration: 420 },
    )
  }
  document.addEventListener('pointerover', move, options)
  document.addEventListener('pointermove', move, options)
  document.addEventListener('pointerdown', press, options)
  document.addEventListener('pointerleave', hide, options)
  window.addEventListener('blur', hide, options)
  return () => {
    controller.abort()
    hide()
  }
}
