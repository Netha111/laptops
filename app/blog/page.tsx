import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check, X } from 'lucide-react'
import { getPosts } from '@/lib/data'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Laptop Buying Guides for India: Budgets, Branches and Specs Explained',
  description:
    'What you really get at ₹50K, ₹80K, ₹1 lakh and ₹1.2 lakh, plus simple explanations of TGP, H vs U series, P-cores, nits and colour accuracy. Honest laptop buying guides for India.',
  alternates: { canonical: '/blog' },
}

const BUDGET_GUIDE = [
  {
    range: 'Under ₹50,000',
    reality: 'Basic everyday laptop. Fine for assignments, browsing, YouTube, Word and Excel. Not for gaming, video editing or heavy software.',
    expect: ['Intel Core i3 or AMD Ryzen 5 U-series', '8 GB RAM (tight but workable)', '60 Hz display', '5 to 6 hours real battery'],
    notExpect: 'Dedicated graphics, fast compiling, smooth gaming',
  },
  {
    range: '₹50,000 to ₹80,000',
    reality: 'Solid all-rounder. Good for students, coders and most office work. Some options have OLED screens here.',
    expect: ['AMD Ryzen 7 or Intel Core i5 (H or U)', '16 GB RAM in most good options', 'IPS or OLED screen in premium picks', '7 to 10 hours battery'],
    notExpect: 'Strong gaming graphics, fast 4K exports',
  },
  {
    range: '₹80,000 to ₹1,20,000',
    reality: 'The sweet spot. Entry gaming, comfortable coding, light video editing. The MacBook Air sits here with the best battery money can buy.',
    expect: ['Entry gaming graphics (RTX 4050 / 4060 / 5060)', 'MacBook Air (very long battery, silent)', 'OLED screen options', 'Fast NVMe SSD'],
    notExpect: 'Very high gaming FPS, heavy 3D rendering',
  },
  {
    range: '₹1,20,000 to ₹2,00,000',
    reality: 'Pro-level performance. Serious gaming, video editing and professional work. Graphics power really opens up here.',
    expect: ['RTX 4070 / 5060 class graphics at higher power', 'Core Ultra 7 / i9 or Ryzen 9 processors', '32 GB RAM options', 'High refresh OLED or 2K screens'],
    notExpect: 'Extreme graphics power (that needs ₹2 lakh+)',
  },
  {
    range: 'Above ₹2,00,000',
    reality: 'Workstation-class or desktop-replacement gaming, for 3D artists, AI work and competitive gamers.',
    expect: ['RTX 4080 / 4090 / 5070 Ti and above', '12 to 16 GB graphics memory for AI work', '32 to 64 GB RAM', 'QHD or 4K screens at 165 to 240 Hz'],
    notExpect: 'Good battery life (these put performance first)',
  },
]

const SPEC_EXPLAINED = [
  { term: 'GPU TGP (watts)', simple: 'The most important gaming spec nobody tells you about.', detail: 'The same graphics chip can perform very differently depending on how much power it gets. An RTX 4060 in a thin laptop at low watts can be 40% or more slower than the same RTX 4060 at full power in a proper gaming laptop. Always check the watts, not just the name.' },
  { term: 'H-series vs U-series processor', simple: 'H = powerful, runs warmer. U = efficient, cooler.', detail: 'H-series chips (like i7-13700H) are built for heavy work: compiling, CAD, gaming. U-series chips (like i5-1335U) are built for battery life and light work. For gaming, coding and engineering, prefer H-series.' },
  { term: 'P-cores vs E-cores', simple: 'Two kinds of cores working as a team.', detail: 'Performance cores (P) run your game, code or export at full speed. Efficiency cores (E) handle background apps like Chrome tabs, Spotify and WhatsApp quietly, saving battery.' },
  { term: 'CUDA cores', simple: 'More cores, faster graphics work.', detail: 'NVIDIA graphics chips have thousands of small CUDA cores that work in parallel. They render game scenes, speed up video exports and run AI models, which is why NVIDIA is the default for AI/ML students.' },
  { term: 'Display brightness (nits)', simple: 'How bright the screen gets.', detail: '250 nits is dim and struggles in bright rooms. 300 nits is fine indoors. 400+ nits stays readable near windows. 500+ nits is excellent for bright Indian offices and classrooms.' },
  { term: 'Colour accuracy (sRGB / DCI-P3)', simple: 'How true the colours look.', detail: 'A 45% NTSC screen looks washed out. 100% sRGB is good for most work. 95%+ DCI-P3 (often OLED) is professional grade, so your designs look the same on other screens.' },
]

export default async function BlogPage() {
  const posts = await getPosts().catch(() => [])
  return (
    <div className="lt-container py-8 sm:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Laptop buying guides</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Plain-language guides for buying a laptop in India. No jargon, no sponsored rankings.</p>

      {posts.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">In-depth guides</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="lt-card group flex flex-col p-5 transition hover:border-primary">
                <p className="font-semibold leading-snug group-hover:text-primary">{p.title}</p>
                {p.meta_description && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.meta_description}</p>}
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary">
                  Read guide <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-bold">What to expect at each budget</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {BUDGET_GUIDE.map((b) => (
            <div key={b.range} className="rounded-2xl border p-5">
              <p className="text-lg font-bold">{b.range}</p>
              <p className="mt-1 text-sm text-muted-foreground">{b.reality}</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {b.expect.map((e) => (
                  <li key={e} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{e}</li>
                ))}
                <li className="flex gap-2 text-muted-foreground"><X className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden />Don&apos;t expect: {b.notExpect}</li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Spec decoder</h2>
        <div className="mt-4 divide-y rounded-2xl border">
          {SPEC_EXPLAINED.map((s) => (
            <details key={s.term} className="px-5 py-4">
              <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="font-semibold">{s.term}</span>
                <span className="block text-sm text-muted-foreground">{s.simple}</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed">{s.detail}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-sm"><Link href="/understanding" className="font-semibold text-primary">More specs explained</Link></p>
      </section>
    </div>
  )
}
