import { notFound } from 'next/navigation';
import { getPublishedPageBySlug } from '@/lib/cms';

export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) return notFound();

  return (
    <section className="section-wrap py-12 grid gap-6">
      <h1 className="text-3xl font-display">{page.title}</h1>
      {page.summary ? <p className="text-slate-600">{page.summary}</p> : null}
      {page.heroImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={page.heroImage} alt={page.title} className="w-full rounded-2xl border border-slate-100" />
      ) : null}
      <div className="prose max-w-none whitespace-pre-wrap text-slate-800">
        {page.content}
      </div>
    </section>
  );
}
