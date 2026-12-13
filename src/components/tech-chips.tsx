/** A project's technologies as small neutral chips. */
export function TechChips({ tech, title }: { tech: string[]; title: string }) {
  return (
    <ul aria-label={`Tech used in ${title}`} className="flex flex-wrap gap-2">
      {tech.map((t) => (
        <li key={t} className="text-sm px-3 py-1 rounded-lg font-medium bg-chip text-muted">
          {t}
        </li>
      ))}
    </ul>
  );
}
