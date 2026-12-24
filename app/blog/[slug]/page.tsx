import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { getLaptops, getPost, getPosts, SITE_URL } from '@/lib/data'
import { analyse, formatINR, CATEGORY_LABEL } from '@/lib/engine/score'
import { BuyButton } from '@/components/v2/BuyButton'
import { LaptopImage, outOf10 } from '@/components/v2/bits'

export const revalidate = 3600

/**
 * SEO overrides for posts Google already shows (Search Console, Sep to Dec 2026).
 * Titles match how Indian buyers type the search ("1 lakh 20 thousand", "CSE").
 */
const SEO: Record<string, { title: string; description: string }> = {
  'best-gaming-laptop-under-120000-india': {
    title: 'Best Gaming Laptop Under 1.2 Lakh (₹1,20,000) in India: Picks by Real GPU Power',
    description:
      'Best gaming laptops under ₹1.2 lakh (1 lakh 20 thousand) in India, ranked by real graphics power (TGP), cooling and screen. Prices, honest weaknesses and who should skip each one.',
  },
  'best-laptop-for-students-under-60k-india-2026': {
    title: 'Best Laptop for Students Under ₹60,000 in India: Picks by Branch',
    description:
      'Best laptops under ₹60,000 (60 thousand) for college students in India: CSE, ECE, mechanical and commerce. Battery, weight and RAM explained simply, with prices.',
  },
  'best-laptop-for-programming-india': {
    title: 'Best Laptop for Programming in India: For CSE Students and Developers',
    description:
      'The best laptops for coding in India for CSE students and developers: what processor, RAM and battery you really need, with picks at every budget and Indian prices.',
  },
}

export async function generateStaticParams() {
  const posts = await getPosts().catch(() => [])
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return { title: 'Guide not found', robots: { index: false } }
  const seo = SEO[slug]
  const title = seo?.title ?? post.title
  const description = seo?.description ?? post.meta_description ?? undefined
  return {
    title: { absolute: `${title} | Laptick` },
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { title, description, type: 'article', url: `${SITE_URL}/blog/${slug}`, publishedTime: post.created_at, modifiedTime: post.updated_at },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [post, posts, laptops] = await Promise.all([getPost(slug), getPosts().catch(() => []), getLaptops()])
  if (!post) notFound()

  const featured = (post.featured_laptop_ids ?? [])
    .map((id) => laptops.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .map(analyse)
  const related = posts.filter((p) => p.slug !== slug).slice(0, 3)
  const title = SEO[slug]?.title ?? post.title
  const updated = new Date(post.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: SEO[slug]?.description ?? post.meta_description,
    datePublished: post.created_at,
    dateModified: post.updated_at,
    author: { '@type': 'Person', name: 'Chandan', url: `${SITE_URL}/about` },
    publisher: { '@type': 'Organization', name: 'Laptick', url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
  }

  return (
    <article className="lt-container py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="flex items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/blog" className="hover:text-foreground">Guides</Link>
      </nav>

      <div className="mx-auto mt-4 max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">By Chandan, Laptick · Updated {updated}</p>

        {/* Quick tool block near the top: most readers want a direct answer */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border bg-accent/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium">Want picks for your exact branch, software and budget?</p>
          <Link href="/find-my-laptop" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
            Find my laptop in 40 sec <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="lt-prose mt-8" dangerouslySetInnerHTML={{ __html: post.content_html }} />

        {featured.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold">Laptops in this guide</h2>
            <div className="mt-4 space-y-3">
              {featured.map((a) => {
                const best = (Object.keys(a.fit) as (keyof typeof a.fit)[]).sort((x, y) => a.fit[y] - a.fit[x])[0]
                return (
                  <div key={a.laptop.id} className="flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
                    <Link href={`/laptops/${a.laptop.slug}`} className="flex flex-1 items-center gap-4">
                      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-white"><LaptopImage laptop={a.laptop} /></div>
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug hover:text-primary">{a.laptop.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatINR(a.laptop.price_inr)} · Best for {CATEGORY_LABEL[best].toLowerCase()} {outOf10(a.fit[best])}/10
                        </p>
                      </div>
                    </Link>
                    <div className="sm:w-56">
                      <BuyButton url={a.laptop.affiliate_amazon_in} slug={a.laptop.slug} price={a.laptop.price_inr} placement={`blog_${slug}`} variant="outline" />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold">More guides</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-2xl border p-4 text-sm font-semibold leading-snug hover:border-primary hover:text-primary">
                  {SEO[p.slug]?.title ?? p.title}
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="mt-10 text-xs text-muted-foreground">Some links are affiliate links. We may earn a small commission at no extra cost to you; it never changes our picks.</p>
      </div>
    </article>
  )
}
