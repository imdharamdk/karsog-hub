import SectionHeader from '@/components/SectionHeader';
import PlaceCard from '@/components/PlaceCard';
import AdminEditLink from '@/components/AdminEditLink';
import { getPlaces } from '@/lib/data';

export default async function PlacesPage() {
  const places = await getPlaces();

  return (
    <section className="section-wrap py-12">
      <SectionHeader
        title="Tourist Places in Karsog"
        subtitle="Real local spots - temples, viewpoints, and calm walking trails."
      />
      <div className="grid gap-6 md:grid-cols-2">
        {places.map((place: any) => (
          <AdminEditLink key={place._id?.toString() ?? place.name} section="places" id={place._id?.toString?.()}><PlaceCard place={place} /></AdminEditLink>
        ))}
      </div>
    </section>
  );
}
