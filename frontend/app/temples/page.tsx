import SectionHeader from '@/components/SectionHeader';
import TempleCard from '@/components/TempleCard';
import AdminEditLink from '@/components/AdminEditLink';
import { getTemples } from '@/lib/data';

export default async function TemplesPage() {
  const temples = await getTemples();

  return (
    <section className="section-wrap py-12">
      <SectionHeader
        title="Temples & Devta Culture"
        subtitle="Spiritual trails, village deities, and peaceful hilltop shrines."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {temples.map((temple: any) => (
          <AdminEditLink key={temple._id?.toString() ?? temple.name} section="temples" id={temple._id?.toString?.()}><TempleCard temple={temple} /></AdminEditLink>
        ))}
      </div>
    </section>
  );
}
