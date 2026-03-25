import Image from 'next/image';

type Place = {
  name: string;
  description: string;
  history: string;
  bestTimeToVisit: string;
  travelTips: string;
  location: string;
  images: string[];
};

export default function PlaceCard({ place }: { place: Place }) {
  const cover = place.images?.[0];
  return (
    <article className="card overflow-hidden">
      {cover ? (
        <div className="relative h-48">
          <Image src={cover} alt={place.name} fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized className="object-cover" />
        </div>
      ) : (
        <div className="h-48 bg-gradient-to-br from-forest-200 to-sky-200" />
      )}
      <div className="p-6 grid gap-3">
        <h3 className="text-xl font-semibold text-forest-700">{place.name}</h3>
        <p className="text-sm text-slate-600">{place.description}</p>
        <div className="text-xs text-slate-500 grid gap-1">
          <p><strong>History:</strong> {place.history}</p>
          <p><strong>Best time:</strong> {place.bestTimeToVisit}</p>
          <p><strong>Tips:</strong> {place.travelTips}</p>
          <p><strong>Location:</strong> {place.location}</p>
        </div>
      </div>
    </article>
  );
}
