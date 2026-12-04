export function Caption({ overline, title, subtitle }: { overline: string; title: string; subtitle: string }) {
  return (
    <div className="caption">
      <div className="overline">{overline}</div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  )
}
