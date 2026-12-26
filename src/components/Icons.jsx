export function Grid() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="11" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="11" width="6" height="6" rx="1" />
      <rect x="11" y="11" width="6" height="6" rx="1" />
    </svg>
  )
}

export function Arrow({ direction = 'up-right' }) {
  return (
    <svg className={'arrow ' + direction} aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  )
}

export function Npm() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" color="#cb3837">
      <use href="/stack.svg#npm" width="24" height="24" />
    </svg>
  )
}

export function GitHub() {
  return (
    <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.02 1.75 2.68 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.56-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .96-.3 3.16 1.18a11.04 11.04 0 0 1 5.76 0c2.2-1.48 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.73.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.25 5.68.42.36.78 1.06.78 2.14v3.14c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"/>
    </svg>
  )
}

export function LinkedIn() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1.4 8.2h3.3v10.5H4.4zM6 4a1.9 1.9 0 1 0 0 3.8A1.9 1.9 0 0 0 6 4Zm4 5.2v10.5h3.3v-5.2c0-1.4.3-2.7 2-2.7s1.7 1.5 1.7 2.8v5.1h3.2V14c0-2.9-.6-5.1-4-5.1-1.6 0-2.7.9-3.1 1.7V9.2Z" />
    </svg>
  )
}

export function File() {
  return (
    <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM13 2v7h7M8 13h8m-8 4h5"/>
    </svg>
  )
}

export function Spark() {
  return (
    <svg aria-hidden="true" className="spark" viewBox="0 0 40 40" fill="currentColor">
      <path d="M20 0C22.5 14 26 17.5 40 20 26 22.5 22.5 26 20 40 17.5 26 14 22.5 0 20 14 17.5 17.5 14 20 0Z" />
    </svg>
  )
}

export function External({ href, children, ...props }) {
  return <a {...props} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}
