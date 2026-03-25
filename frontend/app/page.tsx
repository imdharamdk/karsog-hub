import Link from 'next/link';
import SectionHeader from '@/components/SectionHeader';
import PlaceCard from '@/components/PlaceCard';
import VillageCard from '@/components/VillageCard';
import TempleCard from '@/components/TempleCard';
import ProductCard from '@/components/ProductCard';
import AdminEditLink from '@/components/AdminEditLink';
import { getPlaces, getProducts, getTemples, getVillages, getSiteValue } from '@/lib/data';
import { culture as cultureFallback } from '@/lib/sampleData';
import { siteDefaults, type SiteSettings } from '@/lib/siteDefaults';

export default async function HomePage() {
  const [places, villages, temples, products, culture, site] = await Promise.all([
    getPlaces(),
    getVillages(),
    getTemples(),
    getProducts(),
    getSiteValue('culture', cultureFallback),
    getSiteValue<SiteSettings>('site', siteDefaults)
  ]);

  return (
    <div>
      <section className="bg-gradient-to-br from-forest-900 via-forest-700 to-sky-800 text-white">
        <div className="section-wrap py-16 md:py-24 grid gap-6">
          <p className="uppercase tracking-[0.3em] text-xs text-forest-200">{site.homeHero.eyebrow}</p>
          <h1 className="text-4xl md:text-6xl font-display max-w-3xl">{site.homeHero.title}</h1>
          <p className="max-w-2xl text-slate-100">{site.homeHero.subtitle}</p>
          <div className="flex flex-wrap gap-4">
            <Link href={site.homeHero.primaryCtaHref} className="btn-primary">{site.homeHero.primaryCtaText}</Link>
            <Link href={site.homeHero.secondaryCtaHref} className="btn-outline">{site.homeHero.secondaryCtaText}</Link>
          </div>
        </div>
      </section>

      <section className="section-wrap py-12">
        <SectionHeader
          title="Featured Places"
          subtitle="Natural views, old temples, and local stories. These are must-visit spots around Karsog."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {places.slice(0, site.homeCounts.featuredPlaces).map((place: any) => (
            <AdminEditLink key={place._id?.toString() ?? place.name} section="places" id={place._id?.toString?.()}>
              <PlaceCard place={place} />
            </AdminEditLink>
          ))}
        </div>
        <div className="mt-6">
          <Link href="/places" className="btn-outline">See all places</Link>
        </div>
      </section>

      <section className="bg-white">
        <div className="section-wrap py-12">
          <SectionHeader
            title="Village Life"
            subtitle="Terraced farms, orchards, and community culture. Villages are the heart of Karsog."
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {villages.slice(0, site.homeCounts.featuredVillages).map((village: any) => (
              <AdminEditLink key={village._id?.toString() ?? village.name} section="villages" id={village._id?.toString?.()}>
                <VillageCard village={village} />
              </AdminEditLink>
            ))}
          </div>
        </div>
      </section>

      <section className="section-wrap py-12">
        <SectionHeader
          title="Temples & Spiritual Trails"
          subtitle="Karsog is known for its devta culture and peaceful hilltop shrines."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {temples.slice(0, site.homeCounts.featuredTemples).map((temple: any) => (
            <AdminEditLink key={temple._id?.toString() ?? temple.name} section="temples" id={temple._id?.toString?.()}>
              <TempleCard temple={temple} />
            </AdminEditLink>
          ))}
        </div>
        <div className="mt-6">
          <Link href="/temples" className="btn-outline">Explore temples</Link>
        </div>
      </section>

      <section className="bg-slate-900 text-slate-100">
        <div className="section-wrap py-12 grid gap-8 md:grid-cols-2">
          <div>
            <SectionHeader title="Culture & History" subtitle="Local history, traditions, and food culture." />
            <div className="text-sm text-slate-200 grid gap-4">
              <p><strong>History:</strong> {culture.history}</p>
              <p><strong>Traditions:</strong> {culture.traditions}</p>
              <p><strong>Festivals:</strong> {culture.festivals}</p>
              <p><strong>Food:</strong> {culture.food}</p>
            </div>
            <div className="mt-6">
              <Link href="/culture" className="btn-outline">Read full culture</Link>
            </div>
          </div>
          <div className="card p-6 text-slate-900 bg-white">
            <h3 className="text-xl font-semibold text-forest-700">Featured Local Products</h3>
            <div className="mt-4 grid gap-4">
              {products.slice(0, site.homeCounts.featuredProducts).map((product: any) => (
                <AdminEditLink key={product._id?.toString() ?? product.name} section="products" id={product._id?.toString?.()}>
                  <ProductCard product={{ ...product, _id: product._id?.toString?.() ?? product.name }} />
                </AdminEditLink>
              ))}
            </div>
            <div className="mt-6">
              <Link href="/shop" className="btn-primary">Go to shop</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
