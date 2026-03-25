import CartClient from './CartClient';
import { getSiteValue } from '@/lib/data';
import { siteDefaults, type SiteSettings } from '@/lib/siteDefaults';

export default async function CartPage() {
  const site = await getSiteValue<SiteSettings>('site', siteDefaults);

  return <CartClient copy={site.cart} />;
}
