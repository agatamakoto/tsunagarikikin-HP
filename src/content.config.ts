import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 法人サポーター（1社＝1つのMarkdownファイルで管理）
// ファイルは src/content/supporters/ に置く（例：holic.md）
const supporters = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/supporters' }),
  schema: z.object({
    name: z.string(),                    // 企業・団体名
    logo: z.string().optional(),         // ロゴ画像のパス（例：/images/supporters/holic/logo.png）。無いときは社名を文字で表示
    title: z.string().optional(),        // インタビューの見出し（改行したいときは |- で複数行に）
    thumbnail: z.string().optional(),    // 一覧カードの写真（3人の集合写真など）
    hero: z.string().optional(),         // 記事のいちばん上の写真。無いときは thumbnail を使う
    interviewees: z.string().optional(), // 語り手（例：杉原 淳一 × 深井 龍之介）
    url: z.string().optional(),          // 企業サイトのURL（任意）
    order: z.number().default(999),      // 表示順（小さいほど先）
    article: z.boolean().default(true),  // 記事があるか。false なら帯に社名（ロゴ）だけを出す
    published: z.boolean().default(true),// 公開する/しない
  }),
});

export const collections = { supporters };
