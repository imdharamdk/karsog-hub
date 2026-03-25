import SectionHeader from '@/components/SectionHeader';
import ProductCard from '@/components/ProductCard';
import AdminEditLink from '@/components/AdminEditLink';
import { getProducts, getSiteValue } from '@/lib/data';
import { siteDefaults, type SiteSettings } from '@/lib/siteDefaults';

export default async function ShopPage() {
  const [products, site] = await Promise.all([
    getProducts(),
    getSiteValue<SiteSettings>('site', siteDefaults)
  ]);

  return (
    <section className="section-wrap py-12">
      <SectionHeader title={site.shop.title} subtitle={site.shop.subtitle} />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product: any) => (
          <AdminEditLink key={product._id?.toString() ?? product.name} section="products" id={product._id?.toString?.()}>
            <ProductCard
              product={{
                ...product,
                _id: product._id?.toString?.() ?? product.name
              }}
            />
          </AdminEditLink>
        ))}
      </div>
    </section>
  );
}
