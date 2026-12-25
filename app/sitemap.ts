import type { MetadataRoute } from 'next'
import { getLaptops, getPosts, SITE_URL } from '@/lib/data'
import { SEO_PAGES } from '@/lib/seo-pages'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [laptops, posts] = await Promise.all([getLaptops().catch(() => []), getPosts().catch(() => [])])
  const newest = laptops.reduce((m, l) => Math.max(m, new Date(l.last_updated).getTime() || 0), 0)
  const dataDate = newest ? new Date(newest) : new Date()

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: dataDate, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/find-my-laptop`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/laptops`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/christmas-laptop-for-students`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/laptop-prices-india`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/understanding`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
  ]
  pages.push({ url: `${SITE_URL}/best`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.9 })
  for (const p of SEO_PAGES) pages.push({ url: `${SITE_URL}/best/${p.slug}`, lastModified: dataDate, changeFrequency: 'weekly', priority: 0.85 })
  for (const l of laptops) {
    pages.push({ url: `${SITE_URL}/laptops/${l.slug}`, lastModified: new Date(l.last_updated), changeFrequency: 'weekly', priority: 0.8 })
  }
  for (const p of posts) {
    pages.push({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updated_at), changeFrequency: 'monthly', priority: 0.8 })
  }
  return pages
}
