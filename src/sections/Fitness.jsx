import CountUp from '../components/CountUp'

const records = [
  ['bench', 'Bench press', 100, 'kg'],
  ['leg', 'Leg press', 270, 'kg'],
  ['squat', 'Barbell squat', 150, 'kg'],
  ['deadlift', 'Deadlift', 180, 'kg'],
  ['pushup', 'Push-ups', 50, 'in a row'],
  ['air', 'Bodyweight squats', 80, 'in a row'],
  ['headstand', 'Shirshasana', 20, 'min'],
  ['plank', 'Forearm plank hold', 3, 'min'],
]

function Records({ items }) {
  return (
    <ul className="records">
      {items.map(([id, title, value, unit]) => (
        <li key={id} data-reveal="">
          <img src={'/fitness/' + id + '.webp'} alt={'Rishabh demonstrating ' + title.toLowerCase() + ' in a 3D illustration'} width="800" height="600" loading="lazy" decoding="async" />
          <div>
            <h3>{title}</h3>
            <p><CountUp value={value} /> <span>{unit}</span></p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Fitness() {
  return (
    <section className="wrap chapter fitness" id="fitness" aria-labelledby="fitness-title">
      <p className="kicker mono" data-reveal="">05 / Physical fitness</p>
      <h2 id="fitness-title" data-reveal="">Personal records<span>.</span></h2>
      <Records items={records.slice(0, 3)} />
      <details className="more">
        <summary>
          <span className="closed">View all {records.length} records</span>
          <span className="open">Show fewer records</span><i />
        </summary>
        <Records items={records.slice(3)} />
      </details>
    </section>
  )
}
