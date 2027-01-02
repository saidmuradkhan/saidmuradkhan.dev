export default function SectionHead({ title, sub }) {
  return (
    <>
      <h2>{title}</h2>
      {sub && <p className="sec-sub">{sub}</p>}
    </>
  )
}
