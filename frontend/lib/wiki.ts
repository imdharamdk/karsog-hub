export type WikipediaSummary = {
  title: string;
  description?: string;
  extract?: string;
  content_urls?: { desktop?: { page?: string } };
  thumbnail?: { source: string; width: number; height: number };
};

export async function getWikipediaSummary(title: string): Promise<WikipediaSummary | null> {
  const safeTitle = String(title || '').trim();
  if (!safeTitle) return null;

  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(safeTitle)}`;

  try {
    const res = await fetch(url, {
      // Wikipedia summaries do not change often; cache for a day.
      next: { revalidate: 60 * 60 * 24 },
      headers: {
        'accept': 'application/json'
      }
    });

    if (!res.ok) return null;

    const data: any = await res.json().catch(() => null);
    if (!data || typeof data !== 'object') return null;

    return {
      title: String(data.title || safeTitle),
      description: data.description ? String(data.description) : undefined,
      extract: data.extract ? String(data.extract) : undefined,
      content_urls: data.content_urls,
      thumbnail: data.thumbnail
        ? {
            source: String(data.thumbnail.source),
            width: Number(data.thumbnail.width) || 0,
            height: Number(data.thumbnail.height) || 0
          }
        : undefined
    };
  } catch {
    return null;
  }
}
