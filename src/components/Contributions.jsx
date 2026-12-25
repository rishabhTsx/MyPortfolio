import { useEffect, useMemo, useState } from 'react'
import CountUp from './CountUp'
import initial from '../data/github.json'

const dayMs = 86400000
const monthsUTC = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function dateLabel(timestamp) {
  const date = new Date(timestamp)
  return monthsUTC[date.getUTCMonth()] + ' ' + date.getUTCDate() + ', ' + date.getUTCFullYear()
}

function draw({ start, counts, levels }) {
  const first = Date.parse(start)
  const offset = new Date(first).getUTCDay()
  const weeks = Math.ceil((offset + counts.length) / 7)
  const paths = Array(5).fill('')
  const months = []
  counts.forEach((_, i) => {
    const x = Math.floor((i + offset) / 7)
    const y = (i + offset) % 7
    paths[levels[i]] += 'M' + x * 12 + ' ' + y * 12 + 'h10v10h-10Z'
    const date = new Date(first + i * dayMs)
    if (date.getUTCDate() === 1 && weeks - x >= 2) months.push({ label: monthsUTC[date.getUTCMonth()], x })
  })
  return { first, offset, weeks, paths, months, total: counts.reduce((a, b) => a + b, 0) }
}

export default function Contributions() {
  const [data, setData] = useState(initial)
  const [day, setDay] = useState(null)
  const { first, offset, weeks, paths, months, total } = useMemo(() => draw(data), [data])
  const last = data.counts.length - 1
  const active = day !== null && day >= 0 && day <= last

  useEffect(() => {
    const controller = new AbortController()
    async function refresh() {
      if (document.hidden) return
      try {
        const response = await fetch('/api/contributions', { signal: controller.signal })
        if (!response.ok) return
        const next = await response.json()
        if (next.offline || !Array.isArray(next.counts) || next.counts.length !== next.levels.length ||
          !/^[0-4]{365,372}$/.test(next.levels) || !Number.isFinite(Date.parse(next.start))) return
        setData(next)
      } catch { /* Keep the last usable graph if GitHub is unavailable. */ }
    }
    refresh()
    const timer = setInterval(refresh, 15 * 60 * 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  function inspect(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.floor((event.clientX - rect.left) / rect.width * weeks)
    const y = Math.floor((event.clientY - rect.top) / rect.height * 7)
    setDay(x * 7 + y - offset)
  }
  function navigate(event) {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setDay(Math.max(0, Math.min(last, (day ?? last) + step)))
  }

  return (
    <figure className="contributions" data-reveal="">
      <figcaption><strong><CountUp value={total} /></strong> GitHub contributions</figcaption>
      <div className="months" aria-hidden="true">
        {months.map(({ label, x }) => <span key={x} style={{ left: x / weeks * 100 + '%' }}>{label}</span>)}
      </div>
      <svg viewBox={'0 0 ' + weeks * 12 + ' 84'} role="img" tabIndex="0"
        aria-label={'Daily GitHub contributions for rishabhTsx. Use arrow keys to inspect dates.'}
        onFocus={() => setDay(last)} onBlur={() => setDay(null)} onKeyDown={navigate}
        onPointerDown={inspect} onPointerMove={inspect} onPointerLeave={() => setDay(null)}>
        {paths.map((d, level) => <path key={level} d={d} className={'activity-' + level} />)}
        {active && <rect x={Math.floor((day + offset) / 7) * 12} y={(day + offset) % 7 * 12}
          width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />}
      </svg>
      <div className="calendar-meta">
        <span aria-live="polite">{active ?
          dateLabel(first + day * dayMs) + ' · ' + data.counts[day] + (data.counts[day] === 1 ? ' contribution' : ' contributions') :
          dateLabel(first) + ' – ' + dateLabel(first + last * dayMs)}</span>
        <span className="legend" aria-hidden="true">Less{paths.map((_, i) => <i className={'activity-' + i} key={i} />)}More</span>
      </div>
    </figure>
  )
}
