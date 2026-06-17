export function PageHeader({
  title,
  description,
  right
}: {
  title: string;
  description?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="mb-3 h-1 w-12 rounded-full bg-gradient-to-r from-pharos-accent to-pharos-accent2" />
        <h1 className="text-3xl font-semibold text-pharos-ink dark:text-teal-50">{title}</h1>
        {description ? <p className="mt-3 max-w-3xl text-base leading-7 text-pharos-muted dark:text-teal-50/65">{description}</p> : null}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}
