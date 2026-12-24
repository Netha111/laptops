import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'
import type { Laptop } from '@/types/laptop'

/**
 * Public, read-only data access for site pages.
 * Uses the anon key (safe for public reads), never the service role key.
 * Results are cached and refreshed every hour, so a visit costs no DB call.
 */
function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY')
  return createClient(url, key, { auth: { persistSession: false } })
}

export const SITE_URL = 'https://laptick.com'

export const getLaptops = unstable_cache(
  async (): Promise<Laptop[]> => {
    const { data, error } = await client().from('laptops').select('*').eq('is_active', true).order('price_inr')
    if (error) throw error
    return (data ?? []) as unknown as Laptop[]
  },
  ['laptops-v2'],
  { revalidate: 3600, tags: ['laptops'] }
)

export async function getLaptop(slug: string): Promise<Laptop | null> {
  const all = await getLaptops()
  return all.find((l) => l.slug === slug) ?? null
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  meta_description: string | null
  content_html: string
  target_keyword: string | null
  featured_laptop_ids: string[] | null
  published: boolean
  created_at: string
  updated_at: string
}

export const getPosts = unstable_cache(
  async (): Promise<BlogPost[]> => {
    const { data, error } = await client().from('blog_posts').select('*').eq('published', true).order('updated_at', { ascending: false })
    if (error) throw error
    return (data ?? []) as unknown as BlogPost[]
  },
  ['posts-v2'],
  { revalidate: 3600, tags: ['posts'] }
)

export async function getPost(slug: string): Promise<BlogPost | null> {
  const all = await getPosts()
  return all.find((p) => p.slug === slug) ?? null
}

/** Date the data was last touched, for "Prices checked on" trust labels. */
export function lastChecked(laptops: Laptop[]): string {
  const t = laptops.reduce((m, l) => Math.max(m, new Date(l.last_updated).getTime() || 0), 0)
  return t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
}
