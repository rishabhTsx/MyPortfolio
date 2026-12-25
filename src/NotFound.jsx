import { Arrow } from './components/Icons'

export function NotFoundHead() {
  return (
    <>
      <title>404 · Page not found — Rishabh Tripathi</title>
      <meta name="robots" content="noindex" />
    </>
  )
}

export default function NotFound() {
  return (
    <div className="not-found">
      <header className="wrap">
        <a className="logo" href="/" aria-label="Rishabh Tripathi home">
          <img src="/rt.svg" width="62" height="34" alt="" />
        </a>
      </header>
      <main className="wrap">
        <div className="error-code" aria-hidden="true">
          4<img src="/computer.webp" width="1152" height="1008" alt="" />4
        </div>
        <h1><span>404 · </span>Page not found<span className="period">.</span></h1>
        <p>The page you’re looking for may have moved or the link may be incorrect.</p>
        <a className="pill primary" href="/"><Arrow /> Back to home</a>
      </main>
    </div>
  )
}
