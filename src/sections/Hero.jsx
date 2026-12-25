import { profile } from '../data/profile'
import { Arrow, GitHub, LinkedIn, File, External } from '../components/Icons'
import Computer from '../components/Computer'

export default function Hero({ active }) {
  return (
    <section className="hero wrap" id="intro" aria-labelledby="name">
      <div className="intro">
        <p className="availability mono">Contributing to open source</p>
        <h1 id="name"><span>Rishabh</span>{' '}<span>Tripathi<span className="period">.</span></span></h1>
        <p className="summary">
          <strong>Software developer</strong> based in Delhi, India.{' '}<br />
          I build full-stack apps with React and Node.js.
        </p>
        <div className="actions">
          <a href="#work" className="pill primary">View my work <Arrow direction="down-right" /></a>
          <div className="socials">
            <External href={profile.github} aria-label="GitHub" title="GitHub"><GitHub /></External>
            <External href={profile.linkedin} aria-label="LinkedIn" title="LinkedIn"><LinkedIn /></External>
            <External href={profile.resume} aria-label="View résumé" title="View résumé"><File /></External>
          </div>
        </div>
      </div>
      <Computer active={active} />
    </section>
  )
}
