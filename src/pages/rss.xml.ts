import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { siteSettings } from '../utils/site';
import { withBase, SITE_URL } from '../utils/urls';

export async function GET() {
  const posts = (await getCollection('posts'))
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());

  return rss({
    title: siteSettings.siteTitle,
    description: siteSettings.bio,
    site: new URL(withBase('/'), SITE_URL).toString(),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.publishedAt,
      link: withBase(`/posts/${post.id}/`),
    })),
    customData: '<language>en-in</language>',
  });
}
