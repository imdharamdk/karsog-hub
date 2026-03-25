export default function SectionHeader({
  title,
  subtitle
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8">
      <h2 className="text-3xl md:text-4xl font-display text-slate-900">{title}</h2>
      {subtitle ? <p className="mt-2 text-slate-600 max-w-2xl">{subtitle}</p> : null}
    </div>
  );
}
