export default function KeyTakeaways({ heading, items }: { heading: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <aside className="key-takeaways" aria-label={heading}>
      <p className="key-takeaways-title">{heading}</p>
      <ul>
        {items.map((t, i) => <li key={i}>{t}</li>)}
      </ul>
    </aside>
  )
}
