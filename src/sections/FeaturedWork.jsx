import { useEffect, useRef } from 'react'
import { projects } from '../data/projects'
import { profile } from '../data/profile'
import { Arrow, External, GitHub, Npm } from '../components/Icons'

function VideoCover({ video, active }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active) return
    const player = ref.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        // A browser that blocks autoplay keeps the poster and case study link.
        player.muted = true
        player.play().catch(() => {})
      } else {
        player.pause()
      }
    })
    observer.observe(player)
    return () => {
      observer.disconnect()
      player.pause()
    }
  }, [active])

  return <video ref={ref} src={video.src} poster={video.poster} preload="none"
    muted loop playsInline aria-hidden="true" />
}

function Artwork({ project, active }) {
  if (project.video) return <VideoCover video={project.video} active={active} />
  if (project.banner) {
    const base = '/projects/' + project.banner
    return (
      <picture>
        <source media="(max-width: 480px)" srcSet={base + '-640.webp'} />
        <img loading="lazy" decoding="async" width="1280" height="720" alt={project.alt}
          src={base + '-640.webp'} srcSet={base + '-640.webp 640w, ' + base + '-1280.webp 1280w'}
          sizes="(max-width: 767px) min(89vw, 560px), (min-width: 1600px) 670px, 43vw" />
      </picture>
    )
  }
  return <img loading="lazy" decoding="async" src={'/images/' + project.image + '.webp'}
    alt={project.alt} width="1365" height="597" />
}

function Project({ project, active }) {
  return (
    <article className="project" data-reveal="">
      <a href={'/projects/' + project.slug} className={project.banner || project.video ? 'cover banner' : 'cover'} aria-label={project.name + ' case study'}>
        <div className="artwork-depth"><Artwork project={project} active={active} /></div>
      </a>
      <div className="project-heading">
        <h3><a href={'/projects/' + project.slug}>{project.name}</a></h3>
        <div className="project-links">
          {project.npm && <External href={project.npm} aria-label={project.name + ' package on npm'} title="Package on npm"><Npm /></External>}
          {project.repo && <External href={profile.github + '/' + project.repo} aria-label={project.name + ' source on GitHub'} title="Source on GitHub"><GitHub /></External>}
          <External href={project.live} aria-label={project.name + ' live demo'}>Live <Arrow /></External>
        </div>
      </div>
      <p>{project.description}</p>
      <ul>{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
    </article>
  )
}

export default function FeaturedWork({ active }) {
  return (
    <section id="work" className="wrap chapter">
      <p className="kicker mono" data-reveal="">01 / Projects</p>
      <h2 data-reveal="">Selected work<span>.</span></h2>
      <div className="projects">
        {projects.slice(0, 4).map(project => <Project key={project.name} project={project} active={active} />)}
      </div>
      <details className="more">
        <summary><span className="closed">Show {projects.length - 4} more projects</span><span className="open">Show fewer projects</span><i /></summary>
        <div className="projects">
          {projects.slice(4).map(project => <Project key={project.name} project={project} active={active} />)}
        </div>
      </details>
    </section>
  )
}
