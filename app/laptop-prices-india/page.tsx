import type { Metadata } from 'next'
import Link from 'next/link'
import { getBuyableLaptops, getLaptops, SITE_URL } from '@/lib/data'
import { analyse, formatINR } from '@/lib/engine/score'
import verified from '@/data/laptops-verified.json'

export const revalidate = 3600

/** Same model, same configuration in June and December 2026 (fair comparison only). */
const SAME_MODEL = [
  'acer-aspire-lite-al15-41',
  'asus-vivobook-go-15',
  'lenovo-ideapad-slim-3',
  'hp-omnibook-5-ryzen-ai-350',
  'lenovo-yoga-slim-7-core-ultra',
  'hp-victus-15-rtx5060',
]

export async function generateMetadata(): Promise<Metadata> {
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  return {
    title: `Laptop Prices in India (${month}): Cheapest Laptops, 16 GB and RTX Price Index`,
    description: `Laptick's laptop price index for India, ${month}: the cheapest laptop, cheapest 16 GB RAM laptop, cheapest RTX gaming laptop and how much prices rose since June 2026, from verified Amazon.in prices.`,
    alternates: { canonical: '/laptop-prices-india' },
  }
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b)
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2)) : 0
}

export default async function PriceIndexPage() {
  const [buy, all] = await Promise.all([getBuyableLaptops(), getLaptops()])
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const a = buy.map(analyse)
  const cheapest = (f: (x: (typeof a)[number]) => boolean) => a.filter(f).sort((x, y) => x.laptop.price_inr - y.laptop.price_inr)[0]

  const facts = [
    { q: 'Cheapest laptop', r: cheapest(() => true) },
    { q: 'Cheapest laptop with 16 GB RAM', r: cheapest((x) => x.laptop.ram_gb >= 16) },
    { q: 'Cheapest laptop under 1.5 kg', r: cheapest((x) => x.laptop.weight_kg <= 1.5) },
    { q: 'Cheapest gaming laptop (dedicated RTX graphics)', r: cheapest((x) => x.gpu.dedicated) },
    { q: 'Cheapest RTX 4050 or better', r: cheapest((x) => x.gpu.dedicated && x.gpu.base >= 50) },
    { q: 'Cheapest MacBook', r: cheapest((x) => x.laptop.os_support === 'macOS') },
  ].filter((f) => f.r)

  const trend = SAME_MODEL.map((slug) => {
    const v = (verified as { slug: string; price_june_2026?: number }[]).find((x) => x.slug === slug)
    const l = all.find((x) => x.slug === slug)
    if (!v?.price_june_2026 || !l) return null
    return { l, june: v.price_june_2026, now: l.price_inr, pct: Math.round(((l.price_inr - v.price_june_2026) / v.price_june_2026) * 100) }
  }).filter((x): x is NonNullable<typeof x> => Boolean(x))
  const medRise = median(trend.map((t) => t.pct))

  const bands = [
    ['Under ₹40,000', 0, 40000],
    ['₹40,000 to ₹60,000', 40000, 60000],
    ['₹60,000 to ₹80,000', 60000, 80000],
    ['₹80,000 to ₹1 lakh', 80000, 100000],
    ['₹1 lakh to ₹1.5 lakh', 100000, 150000],
    ['Above ₹1.5 lakh', 150000, Infinity],
  ] as const
  const medPrice = median(buy.map((l) => l.price_inr))
  const pct16 = Math.round((buy.filter((l) => l.ram_gb >= 16).length / buy.length) * 100)

  const faqs = [
    {
      q: 'Why are laptop prices so high in India in 2026?',
      a: `Memory (RAM and SSD) costs rose sharply during 2026, and that pushed laptop prices up across brands. On Laptick's tracked laptops, the same model costs a median ${medRise}% more in ${month} than in June 2026, and gaming laptops roughly doubled.`,
    },
    facts[0] && { q: 'What is the cheapest good laptop in India right now?', a: `${facts[0].r!.laptop.name} at ${formatINR(facts[0].r!.laptop.price_inr)} on Amazon.in (${month}).` },
    facts.find((f) => f.q.startsWith('Cheapest gaming')) && {
      q: 'What is the cheapest gaming laptop in India?',
      a: (() => { const r = facts.find((f) => f.q.startsWith('Cheapest gaming'))!.r!; return `${r.laptop.name} at ${formatINR(r.laptop.price_inr)}, with ${r.gpu.label}${r.laptop.gpu_tgp_watts ? ` at ${r.laptop.gpu_tgp_watts}W` : ''} (${month}).` })(),
    },
    facts.find((f) => f.q.includes('16 GB')) && {
      q: 'What is the cheapest 16 GB RAM laptop in India?',
      a: (() => { const r = facts.find((f) => f.q.includes('16 GB'))!.r!; return `${r.laptop.name} at ${formatINR(r.laptop.price_inr)} (${month}).` })(),
    },
  ].filter(Boolean) as { q: string; a: string }[]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: `Laptick laptop price index, India, ${month}`,
      description: `Verified Amazon.in prices for ${buy.length} laptops sold in India, with price change versus June 2026 for identical models.`,
      creator: { '@type': 'Organization', name: 'Laptick', url: SITE_URL },
      dateModified: new Date().toISOString().slice(0, 10),
      spatialCoverage: 'India',
      url: `${SITE_URL}/laptop-prices-india`,
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ]

  return (
    <article className="lt-container py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-primary">Laptick price index · {month}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Laptop prices in India right now</h1>
        <div className="mt-5 rounded-2xl border-l-4 border-primary bg-accent/40 p-4 leading-relaxed">
          <strong>Quick answer:</strong> in {month}, the cheapest decent laptop in India costs {facts[0] ? formatINR(facts[0].r!.laptop.price_inr) : '-'}, the median laptop on Laptick costs {formatINR(medPrice)}, and identical models cost a median <strong>{medRise}% more than in June 2026</strong>. {pct16}% of the laptops we track have 16 GB RAM, and real RTX gaming laptops now start at about {facts.find((f) => f.q.startsWith('Cheapest gaming')) ? formatINR(facts.find((f) => f.q.startsWith('Cheapest gaming'))!.r!.laptop.price_inr) : '-'}.
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Based on {buy.length} laptops in stock on Amazon.in, prices checked by Laptick. Updated regularly.
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Cheapest laptops by type</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">Cheapest laptops in India by type, {month}</caption>
            <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-4 py-2">Type</th><th className="px-4 py-2">Laptop</th><th className="px-4 py-2">Price</th></tr>
            </thead>
            <tbody className="divide-y">
              {facts.map((f) => (
                <tr key={f.q}>
                  <td className="px-4 py-2.5 text-muted-foreground">{f.q}</td>
                  <td className="px-4 py-2.5 font-medium"><Link href={`/laptops/${f.r!.laptop.slug}`} className="hover:text-primary">{f.r!.laptop.name}</Link></td>
                  <td className="px-4 py-2.5 whitespace-nowrap font-semibold">{formatINR(f.r!.laptop.price_inr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {trend.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold">How much prices rose since June 2026</h2>
          <p className="mt-1 text-sm text-muted-foreground">Same model and configuration, June 2026 price in our database vs the verified price now.</p>
          <div className="mt-4 overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">Laptop price change in India, June 2026 to {month}</caption>
              <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
                <tr><th className="px-4 py-2">Laptop</th><th className="px-4 py-2">June 2026</th><th className="px-4 py-2">{month}</th><th className="px-4 py-2">Change</th></tr>
              </thead>
              <tbody className="divide-y">
                {trend.sort((x, y) => y.pct - x.pct).map((t) => (
                  <tr key={t.l.slug}>
                    <td className="px-4 py-2.5 font-medium"><Link href={`/laptops/${t.l.slug}`} className="hover:text-primary">{t.l.name}</Link></td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{formatINR(t.june)}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{formatINR(t.now)}</td>
                    <td className={`px-4 py-2.5 whitespace-nowrap font-semibold ${t.pct > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{t.pct > 0 ? '+' : ''}{t.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm">Median change: <strong>{medRise > 0 ? '+' : ''}{medRise}%</strong>. Gaming laptops rose the most.</p>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold">How many laptops at each budget</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {bands.map(([label, lo, hi]) => (
            <div key={label} className="rounded-2xl border p-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-extrabold">{buy.filter((l) => l.price_inr >= lo && l.price_inr < hi).length}</p>
              <p className="text-xs text-muted-foreground">laptops in stock</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold">Questions people ask</h2>
        <div className="mt-4 divide-y rounded-2xl border">
          {faqs.map((f) => (
            <div key={f.q} className="px-5 py-4">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-8 text-sm">
        Want the right laptop for your budget? <Link href="/find-my-laptop" className="font-semibold text-primary">Find my laptop</Link> or see the <Link href="/best" className="font-semibold text-primary">best laptops by budget</Link>.
      </p>
    </article>
  )
}
