import { experiments, profile } from '../data/profile'
import { Arrow, External } from '../components/Icons'

export default function About() {
  return (
    <section id="about" className="wrap chapter split about">
      <div data-reveal="">
        <p className="kicker mono">03 / About me</p>
        <h2>Beyond work<span>.</span></h2>
        <div className="portrait"><img loading="lazy" src={profile.portrait} alt={profile.name} width="1024" height="1024" /></div>
      </div>
      <div className="bio">
        <p data-reveal="">I’m Rishabh, a full-stack developer in Delhi, India. I build reusable React components in TypeScript and the REST APIs behind them with Node.js, Express and MongoDB.</p>
        <p data-reveal="">I’ve worked on authentication, state management and payments. In my projects and <a href="/notes">technical notes</a>, I explore computer vision, animation and how to connect language models to tools. Away from the keyboard, I’m often behind a camera.</p>
        {experiments.map(item => (
          <details key={item.name} data-reveal="">
            <summary>{item.name}<i /></summary>
            <p>{item.text}</p>
            <External className="inline" href={item.url}>{item.link} <Arrow /></External>
          </details>
        ))}
        <External className="pill outline" href={profile.resume}>View résumé <Arrow /></External>
      </div>
    </section>
  )
}
