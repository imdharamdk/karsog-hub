import Image from 'next/image';

type Village = {
  name: string;
  description: string;
  mainCrops: string[];
  lifestyle: string;
  nearbyAttractions: string[];
  image?: string;
};

export default function VillageCard({ village }: { village: Village }) {
  return (
    <article className="card overflow-hidden">
      {village.image ? (
        <div className="relative h-40">
          <Image src={village.image} alt={village.name} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" unoptimized className="object-cover" />
        </div>
      ) : (
        <div className="h-40 bg-gradient-to-br from-sky-200 to-forest-100" />
      )}
      <div className="p-5 grid gap-2">
        <h3 className="text-lg font-semibold text-forest-700">{village.name}</h3>
        <p className="text-sm text-slate-600">{village.description}</p>
        <p className="text-xs text-slate-500"><strong>Main crops:</strong> {village.mainCrops.join(', ')}</p>
        <p className="text-xs text-slate-500"><strong>Lifestyle:</strong> {village.lifestyle}</p>
        <p className="text-xs text-slate-500"><strong>Nearby:</strong> {village.nearbyAttractions.join(', ')}</p>
      </div>
    </article>
  );
}
