import Image from 'next/image';

type Temple = {
  name: string;
  history: string;
  mythology: string;
  festivals: string;
  importance: string;
  image?: string;
};

export default function TempleCard({ temple }: { temple: Temple }) {
  return (
    <article className="card overflow-hidden">
      {temple.image ? (
        <div className="relative h-40">
          <Image src={temple.image} alt={temple.name} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" unoptimized className="object-cover" />
        </div>
      ) : (
        <div className="h-40 bg-gradient-to-br from-forest-100 to-sky-100" />
      )}
      <div className="p-5 grid gap-2">
        <h3 className="text-lg font-semibold text-forest-700">{temple.name}</h3>
        <p className="text-sm text-slate-600">{temple.history}</p>
        <p className="text-xs text-slate-500"><strong>Mythology:</strong> {temple.mythology}</p>
        <p className="text-xs text-slate-500"><strong>Festivals:</strong> {temple.festivals}</p>
        <p className="text-xs text-slate-500"><strong>Importance:</strong> {temple.importance}</p>
      </div>
    </article>
  );
}
