import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Check, ChevronRight, ThumbsDown } from 'lucide-react'
import { getBuyableLaptops as getLaptops, lastChecked, SITE_URL } from '@/lib/data'
import { rankForUser, formatINR, analyse } from '@/lib/engine/score'
import { SEO_PAGES, getSeoPage } from '@/lib/seo-pages'
import { BuyButton } from '@/components/v2/BuyButton'
import { LaptopImage } from '@/components/v2/bits'

export const revalidate = 3600

export function generateStaticParams() {
  return SEO_PAGES.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = getSeoPage(slug)
  if (!p) return {}
  return {
    title: { absolute: `${p.title} | Laptick` },
    description: p.description,
    alternates: { canonical: `/best/${p.slug}` },
    openGraph: { title: p.title, description: p.description, url: `${SITE_URL}/best/${p.slug}` },
  }
}

export default async function BestPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = getSeoPage(slug)
  if (!page) notFound()
  const laptops = await getLaptops()
  const checked = lastChecked(laptops)
  const result = rankForUser(laptops, page.input)
  const top = result.all.slice(0, 5)
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const label = page.h1.replace(/^Best /, '').toLowerCase()

  // "What to expect at this budget" facts, computed from live data
  const inBudget = laptops.filter((l) => l.price_inr <= page.input.budget)
  const pct = (n: number) => (inBudget.length ? Math.round((n / inBudget.length) * 100) : 0)
  const analysedBudget = inBudget.map(analyse)
  const facts = inBudget.length
    ? [
        `${inBudget.length} laptops on Laptick are within ${formatINR(page.input.budget)}.`,
        `${pct(inBudget.filter((l) => l.ram_gb >= 16).length)}% of them have 16 GB RAM or more.`,
        `${pct(analysedBudget.filter((a) => a.gpu.dedicated).length)}% have a dedicated graphics card.`,
        `${pct(inBudget.filter((l) => l.weight_kg <= 1.6).length)}% weigh 1.6 kg or less.`,
      ]
    : []

  const related = SEO_PAGES.filter((p) => p.slug !== page.slug && p.group === page.group).slice(0, 4)
  const others = SEO_PAGES.filter((p) => p.slug !== page.slug && p.group !== page.group).slice(0, 4)

  const faqs = [
    {
      q: `Which is the best ${page.h1.replace(/^Best /, '').toLowerCase()}?`,
      a: top[0]
        ? `Right now our top pick is the ${top[0].laptop.name} at ${formatINR(top[0].laptop.price_inr)}. ${top[0].reasons[0] ?? ''}`
        : 'We do not have a laptop that meets all the requirements at this budget yet.',
    },
    {
      q: 'How much RAM do I need?',
      a: '8 GB is the bare minimum today. 16 GB is the comfortable standard for students and professionals. Choose 32 GB for heavy video editing, large CAD assemblies or AI work. If the RAM is soldered, buy enough now because you cannot upgrade it later.',
    },
    {
      q: 'Is a gaming laptop a good idea for college?',
      a: 'Only if you need the graphics power for gaming, CAD or editing. Gaming laptops weigh 2.2 to 2.6 kg and last 3 to 5 hours on battery, which is tiring if you carry it daily.',
    },
    {
      q: 'When is the best time to buy a laptop in India?',
      a: 'Prices usually drop during the Republic Day sales in January, Prime Day in July, and the Big Billion Days and Great Indian Festival sales around October. Bank card offers can add 5 to 10% more off.',
    },
  ]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: page.h1,
      itemListElement: top.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/laptops/${r.laptop.slug}`, name: r.laptop.name })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Best laptops', item: `${SITE_URL}/best` },
        { '@type': 'ListItem', position: 3, name: page.h1, item: `${SITE_URL}/best/${page.slug}` },
      ],
    },
  ]

  return (
    <article className="lt-container py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="flex items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/best" className="hover:text-foreground">Best laptops</Link>
      </nav>

      <div className="mt-4 max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{page.h1}</h1>
        <p className="mt-2 text-sm text-muted-foreground">By Chandan, Laptick{checked ? ` · Prices checked ${checked}` : ''}</p>
        {top.length > 0 && (
          <div className="mt-5 rounded-2xl border-l-4 border-primary bg-accent/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Quick answer · updated {month}</p>
            <p className="mt-1 leading-relaxed">
              The best {label} right now is the <strong>{top[0].laptop.name}</strong> at <strong>{formatINR(top[0].laptop.price_inr)}</strong>.
              {top[1] && <> Also consider the {top[1].laptop.name} ({formatINR(top[1].laptop.price_inr)})</>}
              {top[2] && <> and the {top[2].laptop.name} ({formatINR(top[2].laptop.price_inr)})</>}.
              {' '}{top[0].reasons[0]}
            </p>
          </div>
        )}
        <p className="mt-4 text-lg leading-relaxed">{page.intro}</p>
      </div>

      {top.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">{page.h1}: comparison of top picks, {month}</caption>
            <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Laptop</th>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Processor</th>
                <th className="px-3 py-2">RAM</th>
                <th className="px-3 py-2">Graphics</th>
                <th className="px-3 py-2">Weight</th>
                <th className="px-3 py-2">Match</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {top.map((r, i) => (
                <tr key={r.laptop.id}>
                  <td className="px-3 py-2 font-bold">{i + 1}</td>
                  <td className="px-3 py-2 font-medium"><Link href={`/laptops/${r.laptop.slug}`} className="hover:text-primary">{r.laptop.name}</Link></td>
                  <td className="px-3 py-2 whitespace-nowrap font-semibold">{formatINR(r.laptop.price_inr)}</td>
                  <td className="px-3 py-2">{r.cpu.label} ({r.cpu.cores} cores)</td>
                  <td className="px-3 py-2 whitespace-nowrap">{r.laptop.ram_gb} GB</td>
                  <td className="px-3 py-2">{r.gpu.dedicated ? `${r.gpu.label.replace('NVIDIA ', '')}${r.laptop.gpu_tgp_watts ? ` ${r.laptop.gpu_tgp_watts}W` : ''}` : 'Integrated'}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{r.laptop.weight_kg} kg</td>
                  <td className="px-3 py-2 whitespace-nowrap">{r.matchPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border bg-accent/50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">Want picks for your exact needs? Answer 5 quick questions.</p>
        <Link href="/find-my-laptop" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
          Find my laptop <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      {page.guide && (
        <p className="mt-4 text-sm">
          Want the full breakdown? Read our detailed guide:{' '}
          <Link href={`/blog/${page.guide}`} className="font-semibold text-primary underline-offset-2 hover:underline">open the guide</Link>.
        </p>
      )}

      <ol className="mt-8 space-y-5">
        {top.map((r, i) => (
          <li key={r.laptop.id} className="lt-card overflow-hidden">
            <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
              <div className="relative h-44 bg-white p-4 sm:h-full">
                <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <LaptopImage laptop={r.laptop} />
              </div>
              <div className="p-5">
                <h2 className="text-lg font-bold leading-snug">
                  <Link href={`/laptops/${r.laptop.slug}`} className="hover:text-primary">{r.laptop.name}</Link>
                </h2>
                <p className="mt-1 text-xl font-extrabold">{formatINR(r.laptop.price_inr)} <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{r.matchPct}% match</span></p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.cpu.label} · {r.cpu.cores} cores · {r.gpu.dedicated ? `${r.gpu.label}${r.laptop.gpu_tgp_watts ? ` ${r.laptop.gpu_tgp_watts}W` : ''}` : 'Integrated graphics'} · {r.laptop.ram_gb} GB RAM · {r.laptop.weight_kg} kg
                </p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {r.reasons.map((t) => (
                    <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{t}</li>
                  ))}
                </ul>
                <p className="mt-2 flex gap-2 text-sm text-muted-foreground"><ThumbsDown className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden />{r.weakness}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <BuyButton url={r.laptop.affiliate_amazon_in} slug={r.laptop.slug} price={r.laptop.price_inr} placement={`best_${page.slug}_${i + 1}`} />
                  <Link href={`/laptops/${r.laptop.slug}`} className="inline-flex h-fit items-center justify-center rounded-xl border px-4 py-3 text-sm font-semibold hover:border-primary">Full spec breakdown</Link>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {top.length === 0 && <p className="mt-8 text-muted-foreground">No laptop in our list meets these requirements at this budget yet.</p>}

      {facts.length > 0 && (
        <section className="mt-12 max-w-3xl">
          <h2 className="text-xl font-bold">What to expect at this budget</h2>
          <ul className="mt-3 space-y-1.5">
            {facts.map((f) => (
              <li key={f} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />{f}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-3xl">
        <h2 className="text-xl font-bold">Questions people ask</h2>
        <div className="mt-4 divide-y rounded-2xl border">
          {faqs.map((f) => (
            <details key={f.q} className="px-5 py-4">
              <summary className="cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">People also search: {page.alsoSearched}.</p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Related</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...related, ...others].slice(0, 8).map((p) => (
            <Link key={p.slug} href={`/best/${p.slug}`} className="rounded-2xl border p-4 text-sm font-semibold leading-snug hover:border-primary hover:text-primary">{p.h1}</Link>
          ))}
        </div>
      </section>

      <p className="mt-10 text-xs text-muted-foreground">Rankings come only from specs and current prices. Store links may be affiliate links. <Link href="/about" className="underline">How we score</Link></p>
    </article>
  )
}
