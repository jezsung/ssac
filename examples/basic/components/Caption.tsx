export function Caption({ eyebrow, headline, subhead }: { eyebrow: string; headline: string; subhead: string }) {
  return (
    <div className="caption">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{headline}</h1>
      <p>{subhead}</p>
    </div>
  )
}
