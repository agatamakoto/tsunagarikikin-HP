// src/pages/interviews.xml.ts
// インタビュー記事の更新情報（RSS）。Make がこれを見て、基金のSNSに載せる。
// 時刻は公開日の 23:59 にしてある。こうすると、その日の何時に公開しても、翌日 18:00 に1回だけ流れる
// （公開した日のうちなら、直しても間に合う）。
// 載るのは「公開中」で「公開日(date)」が書いてある記事だけ。限定公開・記入例・確認中は載らない。
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { publicInterviews } from '../lib/omatsu';

interface Item {
  title: string;
  company: string;
  path: string;
  date: string; // YYYY-MM-DD
  summary: string;
  image?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const oneLine = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();

export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;

  const supporters: Item[] = (await getCollection('supporters'))
    .filter((s) => s.data.published && s.data.article && s.data.date)
    .map((s) => ({
      title: oneLine(s.data.title ?? s.data.name),
      company: s.data.name,
      path: `/supporters/${s.id}/`,
      date: s.data.date!,
      summary: s.data.summary ?? '',
      image: s.data.sns_image ?? s.data.hero ?? s.data.thumbnail,
    }));

  const omatsu: Item[] = publicInterviews
    .filter((i) => i.date)
    .map((i) => ({
      title: oneLine(i.title),
      company: i.company,
      path: `/projects/Omatsu-RebootCAMP/interview/${i.slug}/`,
      date: i.date!,
      summary: i.summary ?? '',
      image: i.thumbnail,
    }));

  const items = [...supporters, ...omatsu].sort((a, b) => b.date.localeCompare(a.date));

  const body = items
    .map((i) => {
      const url = abs(i.path);
      return `    <item>
      <title>${esc(i.title)}</title>
      <link>${esc(url)}</link>
      <guid isPermaLink="true">${esc(url)}</guid>
      <pubDate>${new Date(`${i.date}T23:59:00+09:00`).toUTCString()}</pubDate>
      <author>${esc(i.company)}</author>
      <description>${esc(i.summary)}</description>${
        i.image ? `\n      <enclosure url="${esc(abs(i.image))}" type="image/jpeg" length="0" />` : ''
      }
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>えひめ西条つながり基金 インタビュー</title>
    <link>${esc(abs('/'))}</link>
    <description>まちを想う人たちのインタビュー</description>
    <language>ja</language>
${body}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
