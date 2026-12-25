import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, Scale, Wallet } from 'lucide-react'
import { getLaptops, getPosts, lastChecked } from '@/lib/data'
import { analyse, formatINR, CATEGORY_LABEL, isLatestGen, type Category } from '@/lib/engine/score'
import { QuickPick, GuidedDoor, CheckLaptop } from '@/components/v2/HomeDoors'
import { LaptopImage, outOf10 } from '@/components/v2/bits'
import { SEO_PAGES } from '@/lib/seo-pages'

export const revalidate = 3600

export const metadata: Metadata = {
  title: { absolute: 'Laptick (Laptic): Find the Right Laptop in India for Your Budget' },
  description:
    'Answer 2 to 5 quick questions and get the 3 best laptops for your branch, work and budget, with every spec explained in plain words. Honest picks, Indian prices, no signup.',
  alternates: { canonical: '/' },
}

const SHELVES: { title: string; cat: Category; max: number; min?: number }[] = [
  { title: 'Best for college under ₹60K', cat: 'student', max: 60000 },
  { title: 'Best for coding under ₹80K', cat: 'coding', max: 80000 },
  { title: 'Best gaming under ₹1.2 lakh', cat: 'gaming', max: 120000 },
]

export default async function HomePage() {
  const [laptops, posts] = await Promise.all([getLaptops(), getPosts().catch(() => [])])
  const checked = lastChecked(laptops)
  const analysed = laptops.filter((l) => !l.availability || l.availability === 'available').map(analyse)
  const searchItems = laptops.map((l) => ({ slug: l.slug, name: l.name, price: l.price_inr }))

  return (
    <div>
      {/* Seasonal pick banner */}
      <Link href="/christmas-laptop-for-students" className="block bg-primary text-primary-foreground">
        <div className="lt-container flex items-center justify-center gap-2 py-2.5 text-center text-sm font-semibold">
          🎄 Christmas pick for students (₹70K to ₹80K): see the one laptop we recommend →
        </div>
      </Link>

      {/* Hero + 3 doors */}
      <section className="border-b bg-gradient-to-b from-accent/60 to-background">
        <div className="lt-container py-10 sm:py-14">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> Picked by Chandan · {analysed.length} laptops in stock, compared
            </p>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              The right laptop for <span className="text-primary">your</span> work and budget.
            </h1>
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              No spec confusion. Tell us what you do, we pick 3 laptops and explain every spec in plain words: cores, graphics power, RAM, weight, battery.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <QuickPick />
            <GuidedDoor />
            <CheckLaptop items={searchItems} />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            No signup · Free · {checked ? `Prices last checked ${checked}` : 'Prices update regularly'} · Final price on the store
          </p>
        </div>
      </section>

      {/* Latest 2026 laptops */}
      {(() => {
        const latest = analysed
          .filter((a) => isLatestGen(a.laptop))
          .sort((x, y) => x.laptop.price_inr - y.laptop.price_inr)
        // Spread across budgets: cheapest new-gen first, then step up in price
        const step = Math.max(1, Math.floor(latest.length / 6))
        latest.splice(0, latest.length, ...latest.filter((_, i) => i % step === 0).slice(0, 6))
        if (!latest.length) return null
        return (
          <section className="lt-container pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Latest 2026 laptops</h2>
                <p className="mt-1 text-sm text-muted-foreground">New-generation chips (RTX 50 series, Core Ultra 200, Ryzen AI, Apple M5/M6, Snapdragon X), in stock now.</p>
              </div>
              <Link href="/laptops" className="shrink-0 text-sm font-semibold text-primary">See all</Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {latest.map((a) => (
                <Link key={a.laptop.id} href={`/laptops/${a.laptop.slug}`} className="lt-card group flex flex-col overflow-hidden transition hover:border-primary">
                  <div className="relative h-24 bg-white p-2">
                    <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">NEW</span>
                    <LaptopImage laptop={a.laptop} />
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <p className="line-clamp-2 text-xs font-semibold leading-snug group-hover:text-primary">{a.laptop.name}</p>
                    <p className="mt-auto pt-2 text-sm font-extrabold">{formatINR(a.laptop.price_inr)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      })()}

      {/* Shelves */}
      <section className="lt-container py-10">
        <h2 className="text-2xl font-bold tracking-tight">Top picks right now</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {SHELVES.map((s) => {
            const picks = analysed
              .filter((a) => a.laptop.price_inr <= s.max)
              .sort((a, b) => b.fit[s.cat] - a.fit[s.cat])
              .slice(0, 3)
            return (
              <div key={s.title} className="lt-card p-5">
                <h3 className="font-bold">{s.title}</h3>
                <ol className="mt-3 space-y-3">
                  {picks.map((a, i) => (
                    <li key={a.laptop.id}>
                      <Link href={`/laptops/${a.laptop.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted">
                        <span className="text-sm font-bold text-muted-foreground">{i + 1}</span>
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                          <LaptopImage laptop={a.laptop} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{a.laptop.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatINR(a.laptop.price_inr)} · {CATEGORY_LABEL[s.cat]} {outOf10(a.fit[s.cat])}/10
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </div>
      </section>

      {/* Popular searches: internal links to landing pages */}
      <section className="lt-container py-4">
        <h2 className="text-lg font-bold">Popular searches</h2>
        <p className="mt-1 text-sm text-muted-foreground">New: <Link href="/laptop-prices-india" className="font-semibold text-primary">Laptop prices in India this month</Link>, the cheapest laptops by type and how much prices rose in 2026.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SEO_PAGES.map((p) => (
            <Link key={p.slug} href={`/best/${p.slug}`} className="rounded-full border px-3 py-1.5 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
              {p.h1.replace(/^Best /, '')}
            </Link>
          ))}
        </div>
      </section>

      {/* Why trust */}
      <section className="lt-container py-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Scale, t: 'Specs, not hype', d: 'We score real specs: processor cores, graphics power (TGP), RAM, screen, battery and weight. Same rules for every brand.' },
            { icon: BadgeCheck, t: 'One honest weakness', d: 'Every pick shows what it is bad at and who should skip it. No laptop is perfect.' },
            { icon: Wallet, t: 'Save money', d: 'We always show a cheaper option that still does the job, so you never overspend.' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl border p-5">
              <Icon className="h-5 w-5 text-primary" aria-hidden />
              <p className="mt-3 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Guides */}
      {posts.length > 0 && (
        <section className="lt-container py-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">Buying guides</h2>
            <Link href="/blog" className="text-sm font-semibold text-primary">All guides</Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 6).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="lt-card group p-5 transition hover:border-primary">
                <p className="font-semibold leading-snug group-hover:text-primary">{p.title}</p>
                {p.meta_description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.meta_description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="lt-container pb-6">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold">Still confused? It takes 40 seconds.</p>
            <p className="text-sm opacity-90">5 taps and you get 3 laptops that fit you, with reasons.</p>
          </div>
          <Link href="/find-my-laptop" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-primary">
            Find my laptop <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  )
}
