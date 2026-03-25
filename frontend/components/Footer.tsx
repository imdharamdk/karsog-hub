import { getSiteValue } from '@/lib/data';
import { siteDefaults, type SiteSettings } from '@/lib/siteDefaults';

export default async function Footer() {
  const site = await getSiteValue<SiteSettings>('site', siteDefaults);

  return (
    <footer className="bg-slate-900 text-slate-200">
      <div className="section-wrap py-10 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-display text-2xl">Karsog Hub</h3>
          <p className="mt-2 text-sm text-slate-300">
            Tourism, culture, and local goods from the heart of Karsog Valley.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-slate-100">Quick Links</p>
          <p>Places - Villages - Temples - Shop</p>
          <p>Culture - Admin - Login</p>
        </div>
      </div>
      <div className="border-t border-slate-800 text-center text-xs py-4">
        Built with free tools. Deployed on Vercel.
      </div>
    </footer>
  );
}
