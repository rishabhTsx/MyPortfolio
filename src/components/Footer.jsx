import { profile } from '../data/profile'
import { Arrow, External } from './Icons'

export default function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-title">
      <canvas className="footer-trail" aria-hidden="true" />
      <div className="wrap">
        <div className="footer-main">
          <h2 id="contact-title">
            <span><span>Have a project</span></span>{' '}
            <span><span>in mind?</span></span>{' '}
            <span><span>Let’s talk<span className="period">.</span></span></span>
          </h2>
          <div className="contacts" data-reveal="">
            <div>
              <p className="availability mono">Contributing to open source</p>
              <p>Looking for a full-stack developer? Tell me a little about your team and what you’re building.</p>
            </div>
            <a className="email-link" href={'mailto:' + profile.email}>{profile.email} <Arrow /></a>
          </div>
        </div>
        <div className="footer-bar">
          <div className="footer-identity">
            <a href="#home" className="footer-logo" aria-label="Rishabh Tripathi home">
              <img src="/rt.svg" width="49" height="27" alt="" /> Rishabh Tripathi
            </a>
            <span className="mono">© {new Date().getFullYear()} Rishabh Tripathi</span>
          </div>
          <nav aria-label="Explore portfolio">
            <a href="#work">Work</a>
            <a href="#journey">Journey</a>
            <a href="#about">About</a>
            <a href="#photography">Photography</a>
            <a href="#fitness">Fitness</a>
            <a href="#certificates">Certificates</a>
          </nav>
          <div className="footer-links">
            <External href={profile.github}>GitHub <Arrow /></External>
            <External href={profile.linkedin}>LinkedIn <Arrow /></External>
            <External href={profile.resume}>Résumé <Arrow /></External>
            <a href={'tel:' + profile.phone.replaceAll(' ', '')}>{profile.phone} <Arrow /></a>
          </div>
          <a className="back-top" href="#home">Back to top <Arrow direction="up" /></a>
        </div>
      </div>
    </footer>
  )
}
