import type { Metadata } from 'next'
import Link from 'next/link'
import { AlertTriangle, ArrowRight, Check, ChevronRight } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Laptop Specs Explained Simply: Processor, Graphics, RAM, Screen, Battery (India Guide)',
  description:
    'A plain-language guide to every laptop spec: cores and H vs U processors, graphics power (TGP), RAM and upgradability, SSD, refresh rate, nits, colour accuracy, battery and weight. What to buy for each use and the traps to avoid.',
  alternates: { canonical: '/understanding' },
}

const SECTIONS = [
  {
    id: 'processor',
    title: 'Processor (CPU)',
    oneLine: 'The brain. Decides how fast everything feels.',
    explain: [
      'Cores are workers. More performance cores finish big jobs (exports, compiling, simulations) faster. A fast single core makes everyday apps, coding and AutoCAD feel snappy.',
      'Intel and AMD letters matter more than "i5" or "i7". U-series (like i5-1335U) is built for battery and cool running. H and HX-series (like i7-13620H) are built for heavy work and gaming.',
      'Newer generations win. A recent i5 often beats an old i7. Look at the number after the dash: 13xxx and Core Ultra are newer than 11xxx and 12xxx.',
      'Apple M-series chips are very fast per core and extremely battery efficient, but some Windows-only engineering software will not run on them.',
    ],
    lookFor: [
      ['Classes, office, family use', 'Any recent i3/i5 U or Ryzen 5 U'],
      ['Coding, CSE', 'i5/i7 H, Ryzen 5/7 H, Core Ultra 5/7, Apple M'],
      ['CAD, engineering, editing', 'i7 H/HX or Ryzen 7 H/HX'],
    ],
  },
  {
    id: 'graphics',
    title: 'Graphics (GPU) and TGP',
    oneLine: 'Draws everything you see. Critical for games, 3D, editing and AI.',
    explain: [
      'Integrated graphics live inside the processor. Fine for classes, YouTube, coding and light photo edits. Not for heavy games or 3D.',
      'A dedicated graphics card (like NVIDIA RTX 4050, 4060, 5060) is a separate chip for games, video exports, CAD and AI work.',
      'TGP is the power, in watts, a laptop gives its graphics card. The SAME chip name can be 40 to 65% slower at low watts. An RTX 4060 at 115W beats an RTX 4060 at 60W by a lot. Always check the watts.',
      'Graphics memory (VRAM) matters for AI/ML and big video projects: 8 GB is a good minimum for AI students.',
    ],
    lookFor: [
      ['No games, no 3D', 'Integrated is enough'],
      ['Esports (Valorant, CS2), light CAD', 'RTX 3050/4050 or better'],
      ['GTA V, Cyberpunk, SolidWorks, Premiere', 'RTX 4060/5060 at 90W+'],
    ],
  },
  {
    id: 'ram',
    title: 'RAM (memory)',
    oneLine: 'Short-term memory for everything open right now.',
    explain: [
      'Run out of RAM and the laptop slows down badly, no matter how good the processor is.',
      '8 GB is the bare minimum today. 16 GB is the comfortable standard for students and professionals. 32 GB for heavy editing, big CAD assemblies and AI work.',
      'Soldered RAM (often LPDDR5 or LPDDR5X, and every MacBook) can never be upgraded. Buy the amount you need now. Laptops with slots (DDR4 or DDR5) can be upgraded later for a few thousand rupees.',
    ],
    lookFor: [
      ['Family use, office', '8 GB (16 GB if many tabs)'],
      ['Students, coding, calls', '16 GB'],
      ['Editing, CAD, AI', '16 GB minimum, 32 GB ideal'],
    ],
  },
  {
    id: 'storage',
    title: 'Storage (SSD)',
    oneLine: 'Where your files, apps and games live.',
    explain: [
      'Always choose an SSD (NVMe is fastest). A laptop with only a hard disk (HDD) will feel slow in 2026.',
      '512 GB is enough for most people. Games are 50 to 150 GB each, so gamers and video editors should get 1 TB or plan for an extra drive.',
    ],
    lookFor: [
      ['Most people', '512 GB NVMe SSD'],
      ['Gaming, video editing', '1 TB NVMe SSD'],
    ],
  },
  {
    id: 'screen',
    title: 'Screen: size, refresh rate, brightness, colours',
    oneLine: 'You look at it all day. It is worth getting right.',
    explain: [
      'Size: 14 inches is easy to carry; 15.6 to 16 inches is easier on the eyes for long hours.',
      'Refresh rate (Hz): 60 Hz is normal. 120 to 165 Hz makes scrolling and games look much smoother.',
      'Brightness (nits): 250 nits is dim and hard to see near windows. 300 is fine indoors. 400+ works in bright rooms.',
      'Colours: cheap screens (45% NTSC) look washed out. 100% sRGB is good. OLED or 95%+ DCI-P3 shows rich, accurate colours for design and editing.',
    ],
    lookFor: [
      ['Everyday, office', '300+ nits, 100% sRGB if you can'],
      ['Gaming', '144 Hz or higher'],
      ['Design, photo, video', 'OLED or 100% sRGB / 95% DCI-P3, 400+ nits'],
    ],
  },
  {
    id: 'battery',
    title: 'Battery and weight',
    oneLine: 'Decide whether you can actually use it away from a desk.',
    explain: [
      'Battery is measured in watt-hours (Wh). Bigger lasts longer, but the processor matters as much: efficient chips (U-series, Apple M) last far longer than gaming chips on the same battery.',
      'Gaming laptops usually last 3 to 5 hours of real use. Efficient thin laptops can last a full day.',
      'Under 1.5 kg feels light. Above 2 kg is heavy to carry daily, and gaming laptops add a big charger on top.',
    ],
    lookFor: [
      ['Carry every day', 'Under 1.6 kg, 55+ Wh, efficient chip'],
      ['Mostly on a desk', 'Weight does not matter much'],
    ],
  },
]

const TRAPS = [
  { t: '"i7" that is slower than an i5', d: 'An old-generation or U-series i7 can be slower than a new H-series i5. Check the full model number, not just i5 or i7.' },
  { t: 'RTX graphics at very low power', d: 'Thin laptops often run RTX chips at 35 to 60W. Same name, much lower performance. Look for the TGP in watts.' },
  { t: '8 GB soldered RAM', d: 'Fine today, a problem in two years, and you can never upgrade it. Prefer 16 GB if it is soldered.' },
  { t: 'Dim 250-nit, 45% NTSC screens', d: 'Common in budget laptops. Hard to see near windows and colours look washed out.' },
  { t: 'Gaming laptop for a college student who walks', d: '2.3 kg plus a heavy charger, 3 hours of battery. Great at a desk, painful in a backpack.' },
  { t: 'Paying for specs you will not use', d: 'A ₹1.2 lakh gaming laptop for Excel and Zoom is wasted money. Match the laptop to your real work.' },
]

const CHECKLIST = [
  'Exact model and configuration match (processor, graphics, RAM, storage)',
  'Warranty: at least 1 year, and a service centre in your city',
  'Bank card offers and no-cost EMI on Amazon or Flipkart',
  'Return or replacement window if something is wrong',
  'Sale timing: Republic Day, Prime Day, Big Billion Days and Great Indian Festival often drop prices',
  'Seller: buy from the brand store or a well-rated seller',
]

export default function UnderstandingPage() {
  return (
    <div className="lt-container py-8 sm:py-12">
      <nav className="flex items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href="/blog" className="hover:text-foreground">Guides</Link>
      </nav>

      <div className="mt-4 grid gap-10 lg:grid-cols-[220px_1fr]">
        {/* Table of contents */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-1 text-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">On this page</p>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="block rounded-lg px-2 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">{s.title}</a>
            ))}
            <a href="#traps" className="block rounded-lg px-2 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">Traps to avoid</a>
            <a href="#checklist" className="block rounded-lg px-2 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">Before you pay</a>
          </div>
        </aside>

        <div className="min-w-0 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Laptop specs, explained simply</h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Most people buy a laptop knowing only &quot;8 GB RAM&quot; and the brand. This guide explains every spec in plain words, what to look for at your use, and the traps sellers do not mention.
          </p>

          {/* Mobile jump links */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium">{s.title.split(' (')[0].split(':')[0]}</a>
            ))}
          </div>

          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="mt-12 scroll-mt-20">
              <h2 className="text-2xl font-bold tracking-tight">{s.title}</h2>
              <p className="mt-1 font-medium text-primary">{s.oneLine}</p>
              <div className="mt-4 space-y-3 leading-relaxed">
                {s.explain.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="mt-5 overflow-hidden rounded-2xl border">
                <div className="bg-muted px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">What to look for</div>
                <dl className="divide-y">
                  {s.lookFor.map(([k, v]) => (
                    <div key={k} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[1fr_1.3fr] sm:gap-4">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          ))}

          <section id="traps" className="mt-14 scroll-mt-20">
            <h2 className="text-2xl font-bold tracking-tight">Traps to avoid</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {TRAPS.map((t) => (
                <div key={t.t} className="rounded-2xl border p-4">
                  <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />{t.t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t.d}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="checklist" className="mt-14 scroll-mt-20">
            <h2 className="text-2xl font-bold tracking-tight">Checklist before you pay</h2>
            <ul className="mt-4 space-y-2">
              {CHECKLIST.map((c) => (
                <li key={c} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{c}</li>
              ))}
            </ul>
          </section>

          <div className="mt-14 flex flex-col items-start gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-bold">Now let us do the matching for you.</p>
              <p className="text-sm opacity-90">Tell us what you do and your budget. 3 picks with reasons in 40 seconds.</p>
            </div>
            <Link href="/find-my-laptop" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-primary">
              Find my laptop <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
