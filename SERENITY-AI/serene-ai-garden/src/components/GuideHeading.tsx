export default function GuideHeading({ label, title, description }: { label: string; title: string; description?: string }) {
  return <header className="guide-heading">
    <p className="guide-kicker">Serenity / {label}</p>
    <h1>{title}</h1>
    {description && <p className="guide-description">{description}</p>}
  </header>;
}
