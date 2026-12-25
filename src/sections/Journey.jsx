import Contributions from '../components/Contributions'
import { journey, profile } from '../data/profile'
import { External, Arrow } from '../components/Icons'

export default function Journey() {
  return (
    <section id="journey" className="journey">
      <div className="wrap chapter split">
        <div className="pinned">
          <p className="kicker mono" data-reveal="">02 / Experience &amp; education</p>
          <h2 data-reveal="">My journey<span>.</span></h2>
          <Contributions />
          <External className="inline" href={profile.github}>Explore my GitHub <Arrow /></External>
        </div>
        <div className="timeline">
          <div className="timeline-line" aria-hidden="true" />
          <ol>
            {journey.map(item => (
              <li key={item.date} data-reveal="">
                <p className="mono">{item.date}</p>
                <h3>{item.title}</h3>
                {item.company && <strong>{item.company}</strong>}
                <p>{item.story}</p>
                {item.repo && <External className="inline" href={profile.github + '/' + item.repo}>{item.link} <Arrow /></External>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
