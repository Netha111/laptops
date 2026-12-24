import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'
import type { Laptop } from '@/types/laptop'
import verified from '@/data/laptops-verified.json'
import added from '@/data/laptops-added.json'
import linkFixes from '@/data/link-fixes.json'

type Override = Partial<Laptop> & { slug: string }
const OVERRIDES = new Map<string, Override>((verified as Override[]).map((o) => [o.slug, o]))
// Cache key changes whenever the verified/added data files change, so stale lists are never served.
const FIXES = new Map<string, Override>((linkFixes as Override[]).map((o) => [o.slug, o]))
const DATA_VERSION = String(JSON.stringify(verified).length + JSON.stringify(added).length * 7 + JSON.stringify(linkFixes).length * 13)

/** Latest Amazon link check (data/link-fixes.json) wins over everything else. */
function applyFix(l: Laptop): Laptop {
  const o = FIXES.get(l.slug)
  if (!o) return l
  const out = { ...l } as Record<string, unknown>
  for (const [k, v] of Object.entries(o)) if (v !== null && v !== undefined) out[k] = v
  return out as unknown as Laptop
}

/** Apply verified prices, links, images and spec fixes on top of the DB row. */
function applyOverride(l: Laptop): Laptop {
  const o = OVERRIDES.get(l.slug)
  if (!o) return l
  const out = { ...l } as Record<string, unknown>
  for (const [k, v] of Object.entries(o)) if (v !== null && v !== undefined) out[k] = v
  return out as unknown as Laptop
}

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

const BRAND_NAME: Record<string, string> = { asus: 'ASUS', hp: 'HP', msi: 'MSI', dell: 'Dell', lenovo: 'Lenovo', acer: 'Acer', apple: 'Apple', samsung: 'Samsung', razer: 'Razer', gigabyte: 'Gigabyte' }

export const SITE_URL = 'https://www.laptick.com'

export const getLaptops = unstable_cache(
  async (): Promise<Laptop[]> => {
    const { data, error } = await client().from('laptops').select('*').eq('is_active', true).order('price_inr')
    if (error) throw error
    const rows = ((data ?? []) as unknown as Laptop[]).map(applyOverride)
    // Newly verified laptops not yet in the database (data/laptops-added.json)
    const have = new Set(rows.map((r) => r.slug))
    for (const a of added as unknown as Laptop[]) {
      if (have.has(a.slug)) continue
      rows.push({ ...a, id: a.id ?? `add-${a.slug}`, is_active: true, last_updated: a.verified_at ?? '2026-12-24', created_at: a.verified_at ?? '2026-12-24' })
    }
    for (const r of rows) r.brand = BRAND_NAME[String(r.brand).toLowerCase()] ?? r.brand
    return rows.map(applyFix).sort((a, b) => a.price_inr - b.price_inr)
  },
  ['laptops-v3', DATA_VERSION],
  { revalidate: 3600, tags: ['laptops'] }
)

/** Laptops that can be recommended right now (excludes discontinued). */
export async function getBuyableLaptops(): Promise<Laptop[]> {
  return (await getLaptops()).filter((l) => l.availability !== 'discontinued' && l.availability !== 'not_found' && l.availability !== 'out_of_stock')
}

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
  const t = laptops.reduce((m, l) => Math.max(m, new Date(l.verified_at ?? l.last_updated).getTime() || 0), 0)
  return t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
}
