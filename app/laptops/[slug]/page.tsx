import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, ThumbsDown, ThumbsUp } from 'lucide-react'
import { getLaptop, getLaptops, lastChecked, SITE_URL } from '@/lib/data'
import { analyse, formatINR, CATEGORY_LABEL, type Analysis, type Category } from '@/lib/engine/score'
import { explainSpecs } from '@/lib/engine/explain'
import { FitGrid } from '@/components/v2/FitGrid'
import { SpecExplainer } from '@/components/v2/SpecExplainer'
import { BuyButton } from '@/components/v2/BuyButton'
import { withAffiliate } from '@/lib/affiliate'
import { LaptopImage, outOf10 } from '@/components/v2/bits'

export const revalidate = 3600

export async function generateStaticParams() {
  const all = await getLaptops().catch(() => [])
  return all.map((l) => ({ slug: l.slug }))
}

function topCategories(a: Analysis, n = 2): Category[] {
  const rest = (Object.keys(a.fit) as Category[]).filter((c) => c !== a.bestCategory).sort((x, y) => a.fit[y] - a.fit[x])
  return [a.bestCategory, ...rest].slice(0, n)
}

function shortVerdict(a: Analysis): string {
  const [c1, c2] = topCategories(a)
  const l = a.laptop
  const heavy = l.weight_kg > 2.1 ? ' It is heavy, so it suits a desk more than a daily backpack.' : ''
  const light = l.weight_kg <= 1.5 ? ' Light enough to carry every day.' : ''
  return `Best for ${CATEGORY_LABEL[c1]} (${outOf10(a.fit[c1])}/10) and ${CATEGORY_LABEL[c2]} (${outOf10(a.fit[c2])}/10).${heavy}${light}`
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const l = await getLaptop(slug)
  if (!l) return {}
  const a = analyse(l)
  const gpuBit = a.gpu.dedicated && l.gpu_tgp_watts > 0 ? `, ${l.gpu_tgp_watts}W TGP` : ''
  const title = `${l.name}: Price in India${gpuBit} & Is It Worth It?`
  const description = `${l.name} at ${formatINR(l.price_inr)}. ${shortVerdict(a)} Every spec explained in plain words: ${a.cpu.cores} cores, ${l.ram_gb} GB RAM, ${l.display_hz} Hz screen, ${l.weight_kg} kg.`
  return {
    title,
    description,
    alternates: { canonical: `/laptops/${l.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/laptops/${l.slug}`, images: [`${SITE_URL}/api/og/laptop/${l.slug}`] },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function LaptopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const all = await getLaptops()
  const l = all.find((x) => x.slug === slug)
  if (!l) notFound()

  const { analysis: a, rows, peersCount } = explainSpecs(l, all)
  const [c1] = topCategories(a)
  const checked = lastChecked([l])
  const gone = l.availability === 'discontinued' || l.availability === 'not_found'
  const oos = l.availability === 'out_of_stock'
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const weakest = rows.slice().sort((x, y) => x.percentile - y.percentile)[0]
  const strongest = rows.slice().sort((x, y) => y.percentile - x.percentile)[0]

  // Door 3: better or cheaper options in the same price range for its best use
  const alternatives = all
    .filter((x) => x.id !== l.id && (!x.availability || x.availability === 'available') && x.price_inr >= l.price_inr * 0.8 && x.price_inr <= l.price_inr * 1.15)
    .map(analyse)
    .filter((x) => x.fit[c1] >= a.fit[c1] - 3)
    .sort((x, y) => y.fit[c1] - x.fit[c1] || x.laptop.price_inr - y.laptop.price_inr)
    .slice(0, 3)

  const verdictLabel =
    a.fit[c1] >= 75 ? 'Good buy' : a.fit[c1] >= 60 ? 'Decent buy' : 'Check alternatives'
  const betterExists = alternatives.some((x) => x.fit[c1] > a.fit[c1] + 3 && x.laptop.price_inr <= l.price_inr)

  const faqs = [
    {
      q: `Is the ${l.name} good for gaming?`,
      a: a.gpu.dedicated
        ? `Yes. It has a ${a.gpu.label}${l.gpu_tgp_watts ? ` running at ${l.gpu_tgp_watts}W` : ''}, so it scores ${outOf10(a.fit.gaming)}/10 for gaming on Laptick. ${l.display_hz >= 120 ? `The ${l.display_hz} Hz screen makes games look smooth.` : 'The screen is a normal 60 Hz panel.'}`
        : `Only light games. It has integrated graphics, so it scores ${outOf10(a.fit.gaming)}/10 for gaming. Valorant at low settings is fine; GTA V or Cyberpunk is not.`,
    },
    {
      q: `Is the ${l.name} good for students and coding?`,
      a: `It scores ${outOf10(a.fit.student)}/10 for college and daily carry and ${outOf10(a.fit.coding)}/10 for coding. It weighs ${l.weight_kg} kg with a ${l.battery_wh} Wh battery and ${l.ram_gb} GB RAM.`,
    },
    {
      q: `Can the ${l.name} run AutoCAD or SolidWorks?`,
      a: `It scores ${outOf10(a.fit.engineering)}/10 for engineering and CAD. ${a.gpu.dedicated ? 'The dedicated graphics card helps with 3D models.' : 'Without a dedicated graphics card, large 3D assemblies will feel slow.'} ${l.ram_gb >= 16 ? `${l.ram_gb} GB RAM is enough for most student projects.` : 'Get 16 GB RAM for CAD work.'}`,
    },
    {
      q: `Can I upgrade the RAM on the ${l.name}?`,
      a: a.ramSoldered
        ? `No. It uses ${l.ram_type} memory that is soldered to the board, so ${l.ram_gb} GB is what you will always have. Buy the amount you need now.`
        : `Yes, it uses ${l.ram_type} memory in slots, so you can add more later for a few thousand rupees.`,
    },
  ]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: l.name,
      brand: { '@type': 'Brand', name: l.brand },
      image: l.image_url || `${SITE_URL}/api/og/laptop/${l.slug}`,
      description: shortVerdict(a),
      review: {
        '@type': 'Review',
        author: { '@type': 'Person', name: 'Chandan', url: `${SITE_URL}/about` },
        publisher: { '@type': 'Organization', name: 'Laptick', url: SITE_URL },
        reviewRating: { '@type': 'Rating', ratingValue: outOf10(a.fit[c1]), bestRating: '10', worstRating: '0' },
        reviewBody: `${shortVerdict(a)} Weak spot: ${rows.slice().sort((x, y) => x.percentile - y.percentile)[0]?.label.toLowerCase()}.`,
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: l.price_inr,
        availability: gone ? 'https://schema.org/Discontinued' : oos ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        url: `${SITE_URL}/laptops/${l.slug}`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Laptops', item: `${SITE_URL}/laptops` },
        { '@type': 'ListItem', position: 3, name: l.name, item: `${SITE_URL}/laptops/${l.slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]

  return (
    <article className="lt-container py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/laptops" className="hover:text-foreground">Laptops</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <span className="truncate">{l.name}</span>
      </nav>

      {(l.availability === 'discontinued' || l.availability === 'not_found') && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <p className="font-semibold">This exact model is no longer sold in India.</p>
          {l.successor?.name && (
            <p className="mt-1">
              Closest current replacement: <strong>{l.successor.name}</strong>
              {l.successor.price_inr ? ` (around ${formatINR(l.successor.price_inr)})` : ''}.
            </p>
          )}
          <p className="mt-1">See the options below or <Link href="/find-my-laptop" className="font-semibold underline">find the right laptop for you</Link>.</p>
        </div>
      )}

      {oos && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <p className="font-semibold">Out of stock on Amazon right now.</p>
          <p className="mt-1">It may come back soon. Meanwhile, see the options below or <Link href="/find-my-laptop" className="font-semibold underline">find the right laptop for you</Link>.</p>
        </div>
      )}

      {/* Top: image + verdict */}
      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="lt-card aspect-[4/3] overflow-hidden bg-white p-6">
          <LaptopImage laptop={l} />
        </div>
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{l.brand}</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">{l.name}</h1>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-extrabold">{formatINR(l.price_inr)}</span>
            {gone ? <span className="text-xs text-muted-foreground">Last known price. No longer sold new.</span> : checked && <span className="text-xs text-muted-foreground">Price checked {checked}. Final price on the store.</span>}
          </div>

          <div className="mt-5 rounded-2xl border-2 border-primary/30 bg-accent/50 p-4">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${gone ? 'bg-slate-500 text-white' : betterExists ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'}`}>
                {gone ? 'No longer sold' : oos ? 'Out of stock' : betterExists ? 'Good, but see better options below' : verdictLabel}
              </span>
              <span className="text-xs font-medium text-muted-foreground">Laptick verdict</span>
            </div>
            <p className="mt-2 font-medium">{shortVerdict(a)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {gone ? `Last known price ${formatINR(l.price_inr)}.` : `Costs ${formatINR(l.price_inr)} (${month}).`} Strongest point: {strongest.label.toLowerCase()} ({strongest.value}). Weakest point: {weakest.label.toLowerCase()} ({weakest.value}).
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {l.availability === 'discontinued' || l.availability === 'not_found' ? (
              l.successor?.url ? (
                <a href={withAffiliate(l.successor.url)} target="_blank" rel="noopener noreferrer sponsored" className="inline-flex w-full items-center justify-center rounded-xl border-2 border-primary px-4 py-3 text-sm font-bold text-primary">
                  See the replacement: {l.successor.name}
                </a>
              ) : null
            ) : oos ? null : (
              <BuyButton url={l.affiliate_amazon_in} slug={l.slug} price={l.price_inr} placement="laptop_top" />
            )}
            <Link href="/find-my-laptop" className="block rounded-xl border px-4 py-2.5 text-center text-sm font-semibold hover:border-primary">
              Not sure? Check if it fits you (40 sec)
            </Link>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            {a.cpu.label} · {a.cpu.cores} cores · {a.gpu.dedicated ? `${a.gpu.label}${l.gpu_tgp_watts ? ` ${l.gpu_tgp_watts}W` : ''}` : 'Integrated graphics'} · {l.ram_gb} GB {l.ram_type} · {l.display_size}&quot; {l.display_hz} Hz · {l.battery_wh} Wh · {l.weight_kg} kg
          </p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Key specs at a glance</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{l.name} key specifications</caption>
            <tbody className="divide-y">
              {[
                ['Price', gone ? `${formatINR(l.price_inr)} (last known)` : `${formatINR(l.price_inr)} (${month})`],
                ['Processor', `${a.cpu.label}, ${a.cpu.cores} cores${a.cpu.pCores ? ` (${a.cpu.pCores} performance)` : ''}, ${a.cpu.threads} threads`],
                ['Graphics', a.gpu.dedicated ? `${a.gpu.label}${l.gpu_tgp_watts ? ` at ${l.gpu_tgp_watts}W TGP` : ''}${a.gpu.vramGb ? `, ${a.gpu.vramGb} GB VRAM` : ''}` : a.gpu.label],
                ['RAM', `${l.ram_gb} GB ${l.ram_type}${a.ramSoldered ? ' (soldered, not upgradable)' : ' (upgradable)'}`],
                ['Storage', `${l.storage_gb >= 1000 ? `${l.storage_gb / 1000} TB` : `${l.storage_gb} GB`} ${l.storage_type} SSD`],
                ['Display', `${l.display_size}" ${l.display_type}, ${(l.assumed ?? []).includes('display_hz') ? 'refresh not listed' : `${l.display_hz} Hz`}, ${(l.assumed ?? []).includes('display_nits') ? 'brightness not listed' : `${l.display_nits} nits`}`],
                ['Battery', (l.assumed ?? []).includes('battery_wh') ? 'Not listed by the brand' : `${l.battery_wh} Wh`],
                ['Weight', `${l.weight_kg} kg`],
                ['Operating system', l.os_support === 'macOS' ? 'macOS' : 'Windows'],
              ].map(([k, v]) => (
                <tr key={k}>
                  <th scope="row" className="w-36 bg-muted/50 px-4 py-2.5 font-medium text-muted-foreground">{k}</th>
                  <td className="px-4 py-2.5">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pros / cons from the editorial data */}
      {(l.pros || l.cons) && (
        <section className="mt-10 grid gap-4 md:grid-cols-2">
          {l.pros && (
            <div className="rounded-2xl border p-5">
              <h2 className="flex items-center gap-2 font-bold"><ThumbsUp className="h-4 w-4 text-emerald-600" aria-hidden /> Why it is good</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.pros}</p>
            </div>
          )}
          {l.cons && (
            <div className="rounded-2xl border p-5">
              <h2 className="flex items-center gap-2 font-bold"><ThumbsDown className="h-4 w-4 text-rose-500" aria-hidden /> Where it falls short</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.cons}</p>
            </div>
          )}
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">How good is it for you?</h2>
        <p className="mt-1 text-sm text-muted-foreground">Scored from real specs with the same rules for every laptop.</p>
        <div className="mt-4">
          <FitGrid fit={a.fit} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Every spec, explained</h2>
        <div className="mt-4">
          <SpecExplainer rows={rows} peersCount={peersCount} />
        </div>
      </section>

      {alternatives.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Also consider at this price</h2>
          <p className="mt-1 text-sm text-muted-foreground">Laptops near {formatINR(l.price_inr)} that are as good or better for {CATEGORY_LABEL[c1].toLowerCase()}.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {alternatives.map((x) => (
              <Link key={x.laptop.id} href={`/laptops/${x.laptop.slug}`} className="lt-card group block overflow-hidden transition hover:border-primary">
                <div className="h-32 bg-white p-3"><LaptopImage laptop={x.laptop} /></div>
                <div className="p-4">
                  <p className="font-semibold leading-snug group-hover:text-primary">{x.laptop.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatINR(x.laptop.price_inr)} · {CATEGORY_LABEL[c1]} {outOf10(x.fit[c1])}/10
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {x.laptop.price_inr < l.price_inr ? `${formatINR(l.price_inr - x.laptop.price_inr)} cheaper` : `${formatINR(x.laptop.price_inr - l.price_inr)} more`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Questions people ask</h2>
        <div className="mt-4 divide-y rounded-2xl border">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-8 text-xs text-muted-foreground">
        Store links may be affiliate links. We may earn a small commission at no extra cost to you; it never changes our verdicts. <Link href="/about" className="underline">How we score laptops</Link>
      </p>
    </article>
  )
}
