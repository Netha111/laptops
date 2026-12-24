import type { Metadata } from 'next'
import Link from 'next/link'
import { getLaptops, lastChecked } from '@/lib/data'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'How Laptick Picks Laptops: Our Scoring Method and Policies',
  description:
    'How Laptick scores every laptop from real specs (processor cores, GPU power at its real TGP, RAM, screen, battery, weight), who is behind it, how we make money and why brands cannot buy rankings.',
  alternates: { canonical: '/about' },
}

const FACTORS = [
  { t: 'Processor', d: 'Single-core speed (apps, coding, AutoCAD) and multi-core power (exports, compiling, simulations), with core counts and H vs U series explained.' },
  { t: 'Graphics', d: 'The graphics chip at the power it actually gets in that laptop (TGP in watts). The same chip name can be 40 to 65% slower at low watts, so we score the real wattage.' },
  { t: 'RAM', d: 'Amount, type, and whether you can upgrade it later or it is soldered.' },
  { t: 'Screen', d: 'Refresh rate (Hz) for smoothness, colour accuracy for editing, brightness (nits) for bright rooms.' },
  { t: 'Battery', d: 'Battery size adjusted for how efficient the processor and graphics are.' },
  { t: 'Weight', d: 'How easy it is to carry every day. Above 2 kg counts against a laptop for daily carry.' },
]

const WEIGHTS: { use: string; parts: [string, number][] }[] = [
  { use: 'College & daily carry', parts: [['Battery', 28], ['Weight', 27], ['Single-core speed', 20], ['RAM', 15], ['Storage', 10]] },
  { use: 'Coding', parts: [['Single-core speed', 30], ['RAM', 25], ['Multi-core power', 20], ['Battery', 10], ['Weight', 10], ['Storage', 5]] },
  { use: 'Engineering / CAD', parts: [['Single-core speed', 30], ['RAM', 25], ['Graphics', 25], ['Multi-core power', 15], ['Storage', 5]] },
  { use: 'Gaming', parts: [['Graphics at real TGP', 55], ['Multi-core power', 15], ['Refresh rate', 15], ['RAM', 15]] },
  { use: 'Video editing', parts: [['Multi-core power', 30], ['Graphics', 25], ['RAM', 20], ['Colour accuracy', 15], ['Storage', 10]] },
  { use: 'Design & photos', parts: [['Colour accuracy', 35], ['Single-core speed', 15], ['Graphics', 15], ['RAM', 15], ['Brightness', 10], ['Weight', 10]] },
  { use: 'Office & business', parts: [['Battery', 30], ['Weight', 25], ['Single-core speed', 20], ['Brightness', 15], ['RAM', 10]] },
  { use: 'AI / ML', parts: [['Graphics', 40], ['RAM', 30], ['Multi-core power', 20], ['Storage', 10]] },
]

export default async function AboutPage() {
  const laptops = await getLaptops().catch(() => [])
  const checked = lastChecked(laptops)
  return (
    <div className="lt-container py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How Laptick picks laptops</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Laptick exists because most students buy a laptop knowing only &quot;8 GB RAM&quot; and a brand name, and end up with the wrong machine. We turn specs into plain answers.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Who is behind it</h2>
          <p className="mt-2 leading-relaxed">
            Laptick is run by Chandan, a Telugu tech creator followed by over 100,000 students on Instagram, where laptop questions are the most common thing people ask. Laptick is the long answer to those DMs.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">How the scoring works</h2>
          <p className="mt-2 leading-relaxed">
            Every laptop is scored on the same six things, using the same rules for every brand. Those scores are combined differently for each use: gaming leans on graphics, coding on single-core speed and RAM, college carry on battery and weight, CAD on fast cores plus RAM plus graphics.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {FACTORS.map((f) => (
              <div key={f.t} className="rounded-2xl border p-4">
                <p className="font-semibold">{f.t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 leading-relaxed">
            When you use <Link href="/find-my-laptop" className="font-semibold text-primary">Find my laptop</Link>, your answers (branch, software, budget, daily carry) set minimum specs and weights. For example, SolidWorks needs 16 GB RAM and a dedicated graphics card, so laptops without them are removed first. Every pick shows its reasons and one honest weakness.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Exactly how each use is calculated</h2>
          <p className="mt-2 leading-relaxed">Each spec first becomes a score from 0 to 100. Then each use combines them with these weights. Nothing is hidden and the same weights apply to every brand.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {WEIGHTS.map((w) => (
              <div key={w.use} className="rounded-2xl border p-4">
                <p className="font-semibold">{w.use}</p>
                <ul className="mt-3 space-y-2">
                  {w.parts.map(([k, v]) => (
                    <li key={k} className="text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="font-semibold tabular-nums">{v}%</span></div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${v}%` }} /></div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Laptops with only integrated graphics are capped at 3/10 for gaming, because heavy games simply do not run well on them.</li>
            <li>Graphics power is scored at the wattage (TGP) the laptop actually gives the chip, with diminishing returns at the top end.</li>
            <li>Battery scores are adjusted for efficiency: Apple and U-series chips get more from each watt-hour; gaming chips get less.</li>
            <li>In Find my laptop, carrying it daily adds a penalty for laptops above 2 kg, and your top priorities (battery, light, big screen, value and so on) shift the scores further.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">What the scores mean</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            {[['8 to 10', 'Excellent for this use'], ['6 to 8', 'Good, a safe choice'], ['4 to 6', 'Works, with compromises'], ['Below 4', 'Not meant for this']].map(([k, v]) => (
              <div key={k} className="rounded-xl border p-3 text-sm"><p className="font-bold">{k}</p><p className="text-muted-foreground">{v}</p></div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Spec ratings on laptop pages (Great, Good, Okay, Weak) compare a laptop with others at a similar price (within 25%), so a ₹50,000 laptop is judged against ₹50,000 laptops, not ₹2 lakh ones.</p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Where the data comes from, and its limits</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed">
            <li>Specs come from manufacturer spec sheets and official product listings in India.</li>
            <li>Processor and graphics scores are relative ratings built from public benchmark results. They rank laptops against each other; they are not exact benchmark numbers.</li>
            <li>We do not yet measure things like keyboard feel, speakers, webcam quality or fan noise. Read reviews or try one in a store if those matter a lot to you.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Prices and updates</h2>
          <p className="mt-2 leading-relaxed">
            We track {laptops.length} laptops sold in India.{checked ? ` Prices were last checked on ${checked}.` : ''} Prices change often, especially during sales, so always confirm the final price on the store before you buy.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">How we make money</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed">
            <li>Some store links are affiliate links. If you buy through them, the store may pay us a small commission. You pay the same price.</li>
            <li>Brands can sponsor content, such as a clearly labelled &quot;Sponsored&quot; spotlight or a video. Sponsored content is always marked.</li>
            <li><strong>Brands can never buy a ranking, a score or a place in Find my laptop.</strong> Scores come only from specs.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Spotted a mistake?</h2>
          <p className="mt-2 leading-relaxed">
            Specs and prices are checked by hand, but mistakes happen. Message Chandan on Instagram and we will fix it.
          </p>
        </section>
      </div>
    </div>
  )
}
