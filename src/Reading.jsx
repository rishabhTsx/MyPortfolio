import { pages, notes, index } from './data/writing'
import { profile } from './data/profile'
import { Arrow, Npm } from './components/Icons'
import NotFound, { NotFoundHead } from './NotFound'

function NoteLinks() {
  return (
    <ul className="note-list">
      {notes.map(note => (
        <li key={note.path}>
          <h2><a href={note.path}>{note.heading} <Arrow /></a></h2>
          <p>{note.sections[0][1]}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Reading({ path }) {
  const entry = pages.find(page => page.path === path)
  if (!entry) return <><NotFoundHead /><NotFound /></>
  const project = path.startsWith('/projects/') && entry.project
  return (
    <div className="reading">
      <header className="site-header">
        <nav className="wrap" aria-label="Primary navigation">
          <a className="logo" href="/" aria-label="Rishabh Tripathi home"><img src="/rt.svg" width="62" height="34" alt="" /></a>
          <a href="/#work">Work</a>
          <a href="/notes">Notes</a>
          <a className="pill contact-link" href="/#contact">Let’s talk <Arrow /></a>
        </nav>
      </header>
      <main className="wrap">
        <article>
          <p className="kicker mono">{project ? 'Project study' : 'Writing'} / Rishabh Tripathi</p>
          <h1>{entry.heading}{!entry.heading.endsWith('?') && <span className="period">.</span>}</h1>
          {project && <>
            <p className="lead">{project.description}</p>
            <p className="stack-copy">{project.stack.join(' · ')}</p>
            {project.video ? (
              <video className="reading-cover" controls playsInline preload="none" aria-label={project.alt}
                src={project.video.src} poster={project.video.poster} width="1280" height="720" />
            ) : (
              <img className="reading-cover" width={project.banner ? 1280 : 1365} height={project.banner ? 720 : 597}
                src={project.banner ? '/projects/' + project.banner + '-1280.webp' : '/images/' + project.image + '.webp'}
                alt={project.alt} />
            )}
            <nav aria-label="Project links">
              {project.npm && <a className="inline" href={project.npm}><Npm /> Package on npm <Arrow /></a>}
              <a className="inline" href={project.live}>Live project <Arrow /></a>
              <a className="inline" href={profile.github + '/' + project.repo}>Source on GitHub <Arrow /></a>
            </nav>
          </>}
          {entry === index ? <NoteLinks /> : entry.sections.map(([heading, ...paragraphs]) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {paragraphs.map(text => <p key={text}>{text}</p>)}
            </section>
          ))}
        </article>
        <nav className="related" aria-label="Continue reading">
          <a className="inline" href="/#work">All projects <Arrow /></a>
          {entry !== index && <a className="inline" href="/notes">Technical notes <Arrow /></a>}
          {entry.project && !project && <a className="inline" href={'/projects/' + entry.project}>Related project <Arrow /></a>}
        </nav>
      </main>
      <footer><nav className="wrap" aria-label="Author">
        <a href="/">Rishabh Tripathi</a>
        <a href={profile.github}>GitHub</a>
        <a href={profile.linkedin}>LinkedIn</a>
      </nav></footer>
    </div>
  )
}
