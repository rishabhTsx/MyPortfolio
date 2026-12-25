import { certificates } from '../data/certificates'
import { Arrow, External } from '../components/Icons'

function Certificate({ item }) {
  const [name, issuer, date, link] = item
  return (
    <li data-reveal="">
      <External href={link}>
        <strong>{name}</strong>
        <span>{issuer}</span>
        <span className="mono">{date}</span>
        <Arrow />
      </External>
    </li>
  )
}

export default function Certificates() {
  const items = certificates.map(item => <Certificate item={item} key={item[3]} />)
  return (
    <section id="certificates" className="wrap chapter credentials">
      <p className="kicker mono" data-reveal="">06 / Learning</p>
      <h2 data-reveal="">Certificates<span>.</span></h2>
      <ul>{items.slice(0, 4)}</ul>
      <details className="more">
        <summary><span className="closed">View all {items.length} certificates</span><span className="open">Show fewer certificates</span><i /></summary>
        <ul>{items.slice(4)}</ul>
      </details>
    </section>
  )
}
