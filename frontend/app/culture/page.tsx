import Image from 'next/image';
import SectionHeader from '@/components/SectionHeader';
import { culture as cultureFallback } from '@/lib/sampleData';
import { getSiteValue } from '@/lib/data';
import { getWikipediaSummary } from '@/lib/wiki';

export default async function CulturePage() {
  const [culture, wiki] = await Promise.all([
    getSiteValue('culture', cultureFallback),
    getWikipediaSummary('Karsog')
  ]);

  return (
    <section className="section-wrap py-12">
      <SectionHeader
        title="Culture & History of Karsog"
        subtitle="A simple, local-first view of traditions, festivals, and food."
      />
      <div className="grid gap-6 text-slate-700">
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-forest-700">History</h3>
          <p className="mt-2 text-sm leading-relaxed">{culture.history}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-forest-700">Traditions</h3>
          <p className="mt-2 text-sm leading-relaxed">{culture.traditions}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-forest-700">Festivals</h3>
          <p className="mt-2 text-sm leading-relaxed">{culture.festivals}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-xl font-semibold text-forest-700">Food Culture</h3>
          <p className="mt-2 text-sm leading-relaxed">{culture.food}</p>
        </div>

        {wiki?.extract ? (
          <div className="card p-6">
            <div className="flex items-start gap-4">
              {wiki.thumbnail?.source ? (
                <div className="relative w-28 h-28 shrink-0 rounded-xl overflow-hidden bg-slate-100">
                  <Image
                    src={wiki.thumbnail.source}
                    alt={wiki.title}
                    fill
                    sizes="112px"
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : null}
              <div className="grid gap-2">
                <h3 className="text-xl font-semibold text-forest-700">{wiki.title} (Wikipedia)</h3>
                {wiki.description ? <p className="text-xs text-slate-500">{wiki.description}</p> : null}
                <p className="text-sm leading-relaxed">{wiki.extract}</p>
                {wiki.content_urls?.desktop?.page ? (
                  <a
                    className="text-sm font-semibold text-sky-700 hover:underline"
                    href={wiki.content_urls.desktop.page}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read on Wikipedia
                  </a>
                ) : null}
                <p className="text-xs text-slate-400">Source: Wikipedia</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
