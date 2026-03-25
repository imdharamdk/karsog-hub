import SectionHeader from '@/components/SectionHeader';
import VillageCard from '@/components/VillageCard';
import AdminEditLink from '@/components/AdminEditLink';
import { getVillages } from '@/lib/data';

export default async function VillagesPage() {
  const villages = await getVillages();

  return (
    <section className="section-wrap py-12">
      <SectionHeader
        title="Villages of Karsog"
        subtitle="Meet the valley's everyday life - farms, orchards, and close-knit communities."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {villages.map((village: any) => (
          <AdminEditLink key={village._id?.toString() ?? village.name} section="villages" id={village._id?.toString?.()}><VillageCard village={village} /></AdminEditLink>
        ))}
      </div>
    </section>
  );
}
