export default function CountUp({ value }) {
  return (
    <span className="count" data-count={value}>
      <span>{value.toLocaleString('en-US')}</span>
      <span aria-hidden="true" />
    </span>
  )
}
