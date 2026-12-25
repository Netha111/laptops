import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, ChevronRight, ThumbsDown } from 'lucide-react'
import { getLaptops, SITE_URL } from '@/lib/data'
import { analyse, formatINR } from '@/lib/engine/score'
import { BuyButton } from '@/components/v2/BuyButton'
import { LaptopImage } from '@/components/v2/bits'

export const revalidate = 3600

const MAIN = 'acer-swift-pro-14-sfp14-55-core-ultra-5-125h-16gb-512gb'
const ALT_BATTERY = 'acer-swift-go-14-ai'
const ALT_ENGINEERING = 'lenovo-thinkpad-e14-gen-7-amd-ryzen-5-220-16gb-512gb'

export const metadata: Metadata = {
  title: { absolute: 'Best Laptop for Students This Christmas (₹70,000 to ₹80,000): Laptick Pick 2026' },
  description:
    'Laptick’s pick for college students this Christmas in the ₹70,000 to ₹80,000 budget: Acer Swift Pro 14 (Core Ultra 5 125H, 16 GB, 1.2 kg), plus two alternatives, with honest weaknesses and who should skip it.',
  alternates: { canonical: '/christmas-laptop-for-students' },
  openGraph: { images: [`${SITE_URL}/api/og/laptop/${MAIN}`], url: `${SITE_URL}/christmas-laptop-for-students` },
}

const WHY = [
  'Runs everything engineering students use: AutoCAD, MATLAB, SolidWorks, the Android Studio emulator, Valorant and BlueStacks, because it is a normal Intel laptop (no compatibility surprises).',
  '14-core Intel Core Ultra 5 125H with 16 GB RAM: plenty for coding, many browser tabs, projects and online classes.',
  'Only 1.2 kg with a metal body, easy to carry to college every day.',
  'All the ports a student needs: 2x USB-C, 3x USB-A, full HDMI, plus a fingerprint reader and Full HD webcam.',
  'Positive expert reviews and no widespread defect reports.',
]

const WEAK = [
  'The ₹79,990 version has a basic 300-nit screen with average colours (fine indoors, not for photo or video editing).',
  'The 52 Wh battery lasts about a working day of light use, not two days.',
  'RAM is soldered, so 16 GB is all it will ever have.',
  'Still few Amazon ratings, as it is a newer listing.',
]

export default async function ChristmasPick() {
  const all = await getLaptops()
  const pick = (slug: string) => all.find((l) => l.slug === slug)
  const main = pick(MAIN)
  const alt1 = pick(ALT_BATTERY)
  const alt2 = pick(ALT_ENGINEERING)
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Best laptop for students this Christmas (₹70,000 to ₹80,000)',
    author: { '@type': 'Person', name: 'Chandan', url: `${SITE_URL}/about` },
    publisher: { '@type': 'Organization', name: 'Laptick', url: SITE_URL },
    dateModified: new Date().toISOString().slice(0, 10),
    mainEntityOfPage: `${SITE_URL}/christmas-laptop-for-students`,
  }

  return (
    <article className="lt-container py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="flex items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/best" className="hover:text-foreground">Best laptops</Link>
      </nav>

      <div className="mt-4 max-w-3xl">
        <p className="text-sm font-semibold text-primary">🎄 Laptick Christmas pick · {month}</p>
        <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">The one laptop we recommend to students this Christmas</h1>
        <p className="mt-3 text-lg text-muted-foreground">Budget ₹70,000 to ₹80,000. For college, coding and engineering software. Picked by Chandan after comparing every laptop in this range on Laptick.</p>
      </div>

      {main && (
        <section className="lt-card mt-8 overflow-hidden">
          <div className="grid gap-0 md:grid-cols-[1fr_1.3fr]">
            <div className="relative h-64 bg-white p-6 md:h-full">
              <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Our pick</span>
              <LaptopImage laptop={main} />
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-extrabold leading-snug">{main.name}</h2>
              <p className="mt-2 text-3xl font-extrabold">{formatINR(main.price_inr)}</p>
              <p className="text-xs text-muted-foreground">Price checked {month}. Prices move during holiday sales; check the final price and bank offers on Amazon.</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Why it is the pick</p>
              <ul className="mt-2 space-y-2 text-sm">
                {WHY.map((w) => (
                  <li key={w} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{w}</li>
                ))}
              </ul>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <BuyButton url={main.affiliate_amazon_in} slug={main.slug} price={main.price_inr} placement="christmas_main" />
                <Link href={`/laptops/${main.slug}`} className="inline-flex h-fit items-center justify-center rounded-xl border px-4 py-3 text-sm font-semibold hover:border-primary">Full spec breakdown</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border p-5">
          <h2 className="flex items-center gap-2 font-bold"><ThumbsDown className="h-4 w-4 text-rose-500" aria-hidden /> Honest weaknesses</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            {WEAK.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border p-5">
          <h2 className="font-bold">Skip it if…</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>You want a bright, colourful screen or 12+ hours of battery: get the <strong>Acer Swift Go 14 AI</strong> below.</li>
            <li>You may need more than 16 GB RAM later: get the <strong>ThinkPad E14 Gen 7</strong> below (RAM is upgradable).</li>
            <li>You need heavy 3D, CAD assemblies, video editing or AAA games: you need a laptop with an RTX graphics card. See <Link href="/best/gaming-laptop-under-1-lakh" className="font-semibold text-primary">gaming laptops under ₹1 lakh</Link>.</li>
          </ul>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold tracking-tight">Two alternatives</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {[
            { l: alt1, tag: 'Best screen and battery', note: 'Much better screen and very long battery life. But it uses a Snapdragon (ARM) chip: Valorant, the Android Studio emulator and some engineering software (SolidWorks, Keil, ANSYS) may not run. Great for CSE theory, office work and web development; not for CAD-heavy branches.' },
            { l: alt2, tag: 'Built to last, upgradable', note: 'Tough ThinkPad build, great keyboard, Ethernet and USB4, and RAM you can upgrade later. The screen is dim and colours are weak, and it costs a little above ₹80,000.' },
          ].map(({ l, tag, note }) =>
            l ? (
              <div key={l.slug} className="lt-card flex flex-col overflow-hidden">
                <div className="relative h-40 bg-white p-4">
                  <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">{tag}</span>
                  <LaptopImage laptop={l} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-bold leading-snug"><Link href={`/laptops/${l.slug}`} className="hover:text-primary">{l.name}</Link></h3>
                  <p className="mt-1 text-xl font-extrabold">{formatINR(l.price_inr)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{analyse(l).cpu.label} · {l.ram_gb} GB RAM · {l.weight_kg} kg</p>
                  <p className="mt-3 text-sm text-muted-foreground">{note}</p>
                  <div className="mt-auto pt-4">
                    <BuyButton url={l.affiliate_amazon_in} slug={l.slug} price={l.price_inr} placement="christmas_alt" variant="outline" />
                  </div>
                </div>
              </div>
            ) : null
          )}
        </div>
      </section>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-bold">Different budget or branch?</p>
          <p className="text-sm opacity-90">Answer 5 quick questions and get your own top 3 in 40 seconds.</p>
        </div>
        <Link href="/find-my-laptop" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-primary">Find my laptop</Link>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">Store links are affiliate links. Research notes and sources: compared on specs, expert reviews and app compatibility for students.</p>
    </article>
  )
}
