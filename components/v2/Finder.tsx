'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, RotateCcw, Share2, ThumbsDown } from 'lucide-react'
import type { Laptop } from '@/types/laptop'
import {
  rankForUser,
  SOFTWARE,
  PRIORITIES,
  type Priority,
  formatINR,
  type Branch,
  type CarryAnswer,
  type FinderInput,
  type OsAnswer,
  type Ranked,
  type UseAnswer,
} from '@/lib/engine/score'
import { track } from '@/lib/analytics'
import { BuyButton } from './BuyButton'
import { LaptopImage } from './bits'
import { BUDGETS } from './HomeDoors'

const USES: { v: UseAnswer; label: string; sub: string }[] = [
  { v: 'college', label: 'College / studies', sub: 'Pick your branch next' },
  { v: 'office', label: 'Office work / job', sub: 'Excel, Teams calls, emails, travel' },
  { v: 'family', label: 'Home & family', sub: 'Kids classes, movies, browsing, video calls' },
  { v: 'business', label: 'Running a business', sub: 'Tally, billing, accounts, meetings' },
  { v: 'coding', label: 'Coding / development', sub: 'Web, apps, DSA' },
  { v: 'gaming', label: 'Gaming', sub: 'Valorant to GTA V' },
  { v: 'editing', label: 'Video editing', sub: 'Reels, YouTube, Premiere' },
  { v: 'design', label: 'Design / photos', sub: 'Photoshop, Figma' },
  { v: 'everyday', label: 'Everyday personal use', sub: 'Browsing, movies, shopping, calls' },
]

const BRANCHES: { v: Branch; label: string }[] = [
  { v: 'cse', label: 'CSE / IT' },
  { v: 'aiml', label: 'AI / ML / Data Science' },
  { v: 'ece', label: 'ECE / EEE' },
  { v: 'mech', label: 'Mechanical' },
  { v: 'civil', label: 'Civil' },
  { v: 'arch', label: 'Architecture / Design' },
  { v: 'commerce', label: 'BBA / B.Com / MBA' },
  { v: 'medical', label: 'Medical / Pharmacy' },
  { v: 'other', label: 'Other / not sure' },
]

const CARRY: { v: CarryAnswer; label: string; sub: string }[] = [
  { v: 'daily', label: 'Yes, every day', sub: 'Light + long battery matters a lot' },
  { v: 'sometimes', label: 'Sometimes', sub: 'A few times a week' },
  { v: 'desk', label: 'Mostly on a desk', sub: 'Weight does not matter' },
]

const OS: { v: OsAnswer; label: string }[] = [
  { v: 'any', label: 'No preference' },
  { v: 'windows', label: 'Windows' },
  { v: 'mac', label: 'Mac' },
]

type Step = 'use' | 'branch' | 'software' | 'budget' | 'carry' | 'priorities' | 'os' | 'results'

function suggestedSoftware(use?: UseAnswer, branch?: Branch): string[] {
  if (use === 'gaming') return ['valorant', 'gta', 'bgmi']
  if (use === 'editing') return ['premiere', 'photoshop', 'blender']
  if (use === 'design') return ['photoshop', 'premiere', 'blender']
  if (use === 'coding') return ['vscode', 'android', 'python-ml']
  if (use === 'office' || use === 'business') return ['office', 'calls', 'movies']
  if (use === 'family' || use === 'everyday') return ['kids', 'movies', 'calls', 'office']
  if (use === 'college') {
    if (branch === 'mech' || branch === 'civil') return ['autocad', 'solidworks', 'ansys', 'matlab']
    if (branch === 'ece') return ['matlab', 'vscode', 'autocad']
    if (branch === 'arch') return ['autocad', 'photoshop', 'blender']
    if (branch === 'aiml') return ['python-ml', 'vscode', 'android']
    if (branch === 'cse') return ['vscode', 'android', 'python-ml']
  }
  return ['office', 'calls', 'vscode', 'photoshop']
}

export function Finder({ laptops }: { laptops: Laptop[] }) {
  const params = useSearchParams()
  const [step, setStep] = useState<Step>('use')
  const [use, setUse] = useState<UseAnswer | undefined>()
  const [branch, setBranch] = useState<Branch | undefined>()
  const [software, setSoftware] = useState<string[]>([])
  const [budget, setBudget] = useState<number | undefined>()
  const [stretch, setStretch] = useState(true)
  const [carry, setCarry] = useState<CarryAnswer | undefined>()
  const [os, setOs] = useState<OsAnswer>('any')
  const [priorities, setPriorities] = useState<Priority[]>([])

  // Door 1 ("Just tell me") lands here with ?quick=1&budget=&use=
  useEffect(() => {
    const b = Number(params.get('budget'))
    const u = params.get('use') as UseAnswer | null
    if (params.get('quick') && b && u) {
      setBudget(b >= 200000 ? 800000 : b)
      setUse(u)
      if (u === 'college') setBranch('other')
      setCarry('sometimes')
      setStep('results')
    }
  }, [params])

  const steps: Step[] = use === 'college' ? ['use', 'branch', 'software', 'budget', 'carry', 'priorities', 'os'] : ['use', 'software', 'budget', 'carry', 'priorities', 'os']
  const idx = steps.indexOf(step)
  const next = () => setStep(idx >= 0 && idx < steps.length - 1 ? steps[idx + 1] : 'results')
  const back = () => setStep(idx > 0 ? steps[idx - 1] : 'use')

  const input: FinderInput | null =
    use && budget && carry ? { use, branch, software, budget, stretch, carry, os, priorities } : null
  const result = useMemo(() => (input ? rankForUser(laptops, input) : null), [laptops, input?.use, input?.branch, input?.budget, input?.stretch, input?.carry, input?.os, software.join(','), priorities.join(',')]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (step === 'results' && input) {
      track('quiz_complete', { use: input.use, branch: input.branch ?? '', budget: input.budget, carry: input.carry, os: input.os, software: software.join('|'), priorities: priorities.join('|'), best: result?.best?.laptop.slug ?? 'none' })
    }
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  if (step === 'results' && input && result) {
    return <Results input={input} result={result} onEdit={(s) => setStep(s)} onRestart={() => { setStep('use'); setUse(undefined); setBranch(undefined); setSoftware([]); setBudget(undefined); setCarry(undefined); setPriorities([]) }} />
  }

  const progress = Math.round(((idx + 1) / steps.length) * 100)

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>Question {idx + 1} of {steps.length}</span>
          <span>No signup</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <span className="block h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div key={step} className="lt-fade-in">
        {step === 'use' && (
          <Question title="What will you mostly use it for?">
            <div className="grid gap-2">
              {USES.map((u) => (
                <Option key={u.v} on={use === u.v} title={u.label} sub={u.sub} onClick={() => { setUse(u.v); setSoftware([]); setStep(u.v === 'college' ? 'branch' : 'software') }} />
              ))}
            </div>
          </Question>
        )}

        {step === 'branch' && (
          <Question title="Which branch or course?" hint="Each branch needs different strengths. Mechanical needs CAD power, CSE needs coding speed and battery.">
            <div className="grid grid-cols-2 gap-2">
              {BRANCHES.map((b) => (
                <Option key={b.v} on={branch === b.v} title={b.label} onClick={() => { setBranch(b.v); setStep('software') }} compact />
              ))}
            </div>
          </Question>
        )}

        {step === 'software' && (
          <Question title="Any software or games you must run?" hint="Optional. Pick all that apply. We set the minimum specs for these.">
            <div className="flex flex-wrap gap-2">
              {[...suggestedSoftware(use, branch), ...SOFTWARE.map((s) => s.id).filter((id) => !suggestedSoftware(use, branch).includes(id))].map((id) => {
                const s = SOFTWARE.find((x) => x.id === id)!
                const on = software.includes(id)
                return (
                  <button key={id} type="button" className="lt-chip" data-on={on} onClick={() => setSoftware(on ? software.filter((x) => x !== id) : [...software, id])}>
                    {on && <Check className="h-3.5 w-3.5" aria-hidden />} {s.label}
                  </button>
                )
              })}
            </div>
            <NextRow onBack={back} onNext={next} nextLabel={software.length ? 'Next' : 'Skip, not sure'} />
          </Question>
        )}

        {step === 'budget' && (
          <Question title="What is your budget?">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {BUDGETS.map((b) => (
                <Option key={b.v} on={budget === b.v} title={b.v >= 200000 ? '₹2 lakh+' : `Up to ${b.label}`} onClick={() => { setBudget(b.v >= 200000 ? 800000 : b.v); setStep('carry') }} compact />
              ))}
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm">
              <input type="checkbox" checked={stretch} onChange={(e) => setStretch(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
              I can stretch about 10% if it is clearly better
            </label>
            <NextRow onBack={back} />
          </Question>
        )}

        {step === 'carry' && (
          <Question title="Will you carry it daily?" hint="Gaming laptops are 2.2 to 2.6 kg plus a big charger. That matters if you walk to college.">
            <div className="grid gap-2">
              {CARRY.map((c) => (
                <Option key={c.v} on={carry === c.v} title={c.label} sub={c.sub} onClick={() => { setCarry(c.v); setStep('priorities') }} />
              ))}
            </div>
            <NextRow onBack={back} />
          </Question>
        )}

        {step === 'priorities' && (
          <Question title="What matters most to you?" hint="Optional. Pick up to 2 and we will lean the picks that way.">
            <div className="grid grid-cols-2 gap-2">
              {PRIORITIES.map((p) => {
                const on = priorities.includes(p.id)
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriorities(on ? priorities.filter((x) => x !== p.id) : priorities.length >= 2 ? [priorities[1], p.id] : [...priorities, p.id])}
                    className={`rounded-xl border px-3 py-3 text-left transition hover:border-primary ${on ? 'border-primary bg-accent' : 'bg-card'}`}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">{on && <Check className="h-4 w-4 text-primary" aria-hidden />}{p.label}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{p.why}</span>
                  </button>
                )
              })}
            </div>
            <NextRow onBack={back} onNext={next} nextLabel={priorities.length ? 'Next' : 'Skip'} />
          </Question>
        )}

        {step === 'os' && (
          <Question title="Windows or Mac?">
            <div className="grid gap-2">
              {OS.map((o) => (
                <Option key={o.v} on={os === o.v} title={o.label} onClick={() => { setOs(o.v); setStep('results') }} />
              ))}
            </div>
            <NextRow onBack={back} />
          </Question>
        )}
      </div>
    </div>
  )
}

function Question({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {hint && <p className="mt-2 text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-6">{children}</div>
    </div>
  )
}

function Option({ title, sub, on, onClick, compact }: { title: string; sub?: string; on?: boolean; onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border text-left transition hover:border-primary ${compact ? 'px-3 py-3' : 'px-4 py-3.5'} ${on ? 'border-primary bg-accent' : 'bg-card'}`}
    >
      <span>
        <span className="block font-semibold">{title}</span>
        {sub && <span className="block text-sm text-muted-foreground">{sub}</span>}
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </button>
  )
}

function NextRow({ onBack, onNext, nextLabel = 'Next' }: { onBack: () => void; onNext?: () => void; nextLabel?: string }) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back
      </button>
      {onNext && (
        <button type="button" onClick={onNext} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
          {nextLabel} <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  )
}

/* ------------------------------ Results ------------------------------ */

function Results({
  input,
  result,
  onEdit,
  onRestart,
}: {
  input: FinderInput
  result: ReturnType<typeof rankForUser>
  onEdit: (s: Step) => void
  onRestart: () => void
}) {
  const budgetLabel = input.budget >= 800000 ? '₹2 lakh+' : formatINR(input.budget)
  const useLabel = USES.find((u) => u.v === input.use)?.label ?? input.use
  const branchLabel = input.branch && input.branch !== 'other' ? BRANCHES.find((b) => b.v === input.branch)?.label : null
  const picks: { tag: string; tone: string; r: Ranked | null }[] = [
    { tag: 'Best for you', tone: 'bg-primary text-primary-foreground', r: result.best },
    { tag: 'Cheaper, still works', tone: 'bg-emerald-600 text-white', r: result.cheaper },
    { tag: 'Worth stretching for', tone: 'bg-amber-500 text-white', r: result.stretch },
  ]

  const share = () => {
    const lines = picks.filter((p) => p.r).map((p) => `${p.tag}: ${p.r!.laptop.name} (${formatINR(p.r!.laptop.price_inr)}) https://laptick.com/laptops/${p.r!.laptop.slug}`)
    const text = `My laptop picks from Laptick for ${useLabel}${branchLabel ? ` (${branchLabel})` : ''}, budget ${budgetLabel}:\n${lines.join('\n')}\nFind yours: https://laptick.com/find-my-laptop`
    track('share_whatsapp', { best: result.best?.laptop.slug ?? '' })
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }

  return (
    <div className="lt-fade-in">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-bold tracking-tight sm:text-3xl">Your top picks</h1>
        <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-semibold text-white">
          <Share2 className="h-4 w-4" aria-hidden /> Send on WhatsApp
        </button>
      </div>

      {/* Answer chips: tap to change one answer */}
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <button type="button" className="lt-chip" onClick={() => onEdit('use')}>{useLabel}{branchLabel ? ` · ${branchLabel}` : ''} ✎</button>
        <button type="button" className="lt-chip" onClick={() => onEdit('budget')}>Budget {budgetLabel}{input.stretch ? ' (+10%)' : ''} ✎</button>
        <button type="button" className="lt-chip" onClick={() => onEdit('carry')}>{CARRY.find((c) => c.v === input.carry)?.label} ✎</button>
        {(input.priorities?.length ?? 0) > 0 && (
          <button type="button" className="lt-chip" onClick={() => onEdit('priorities')}>{input.priorities!.map((p) => PRIORITIES.find((x) => x.id === p)?.label).join(', ')} ✎</button>
        )}
        {input.software.length > 0 && (
          <button type="button" className="lt-chip" onClick={() => onEdit('software')}>{input.software.map((s) => SOFTWARE.find((x) => x.id === s)?.label).join(', ')} ✎</button>
        )}
        <button type="button" className="lt-chip" onClick={onRestart}><RotateCcw className="h-3.5 w-3.5" aria-hidden /> Start over</button>
      </div>

      {!result.best ? (
        <div className="mt-8 rounded-2xl border p-6">
          <p className="font-semibold">No laptop in our list matches all of that yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your software needs may be above this budget. Try raising the budget a little or removing one software choice.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {picks.map((p, i) => (p.r ? <PickCard key={p.tag} tag={p.tag} tone={p.tone} r={p.r} position={i + 1} /> : null))}
        </div>
      )}

      {result.all.length > 3 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold">Other good matches</h2>
          <ul className="mt-3 divide-y rounded-2xl border">
            {result.all
              .filter((r) => ![result.best, result.cheaper, result.stretch].some((x) => x?.laptop.id === r.laptop.id))
              .slice(0, 6)
              .map((r) => (
                <li key={r.laptop.id}>
                  <Link href={`/laptops/${r.laptop.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted">
                    <div className="h-10 w-14 shrink-0 overflow-hidden rounded bg-white">
                      <LaptopImage laptop={r.laptop} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{r.laptop.name}</p>
                      <p className="text-xs text-muted-foreground">{formatINR(r.laptop.price_inr)} · {r.matchPct}% match</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}

      <details className="mt-8 rounded-2xl border p-4 text-sm">
        <summary className="cursor-pointer font-semibold">How we picked these for you</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>Started with all {result.stats.total} laptops on Laptick.</li>
          <li>Removed {result.stats.overBudget} above your budget{input.stretch ? ' (plus 10% stretch)' : ''}.</li>
          {result.stats.removed.map((r) => (
            <li key={r.reason}>Removed {r.count} because {r.reason}.</li>
          ))}
          <li>Scored the remaining {result.all.length} on processor, graphics power, RAM, screen, battery and weight, weighted for {useLabel.toLowerCase()}{input.carry === 'daily' ? ' and daily carrying' : ''}{(input.priorities?.length ?? 0) > 0 ? `, leaning towards ${input.priorities!.map((p) => PRIORITIES.find((x) => x.id === p)?.label.toLowerCase()).join(' and ')}` : ''}.</li>
          <li>Best = highest score. Cheaper = at least 12% cheaper and still close in score. Stretch = clearly better for up to 30% more.</li>
        </ul>
      </details>

      <p className="mt-4 text-xs text-muted-foreground">
        How we pick: every laptop gets scored on processor speed and cores, graphics power at its real wattage (TGP), RAM, screen, battery and weight, weighted for what you told us. Brands cannot pay for these results. <Link href="/about" className="underline">Full method</Link>
      </p>
    </div>
  )
}

function PickCard({ tag, tone, r, position }: { tag: string; tone: string; r: Ranked; position: number }) {
  const l = r.laptop
  const [disliked, setDisliked] = useState(false)
  return (
    <article className="lt-card flex flex-col overflow-hidden">
      <div className="relative h-40 bg-white p-4">
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{tag}</span>
        <LaptopImage laptop={l} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug">{l.name}</h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-extrabold">{formatINR(l.price_inr)}</span>
          <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{r.matchPct}% match</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {r.cpu.label} · {r.gpu.dedicated ? `${r.gpu.label}${l.gpu_tgp_watts ? ` ${l.gpu_tgp_watts}W` : ''}` : 'Integrated graphics'} · {l.ram_gb} GB RAM · {l.weight_kg} kg
        </p>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Why it fits you</p>
        <ul className="mt-2 space-y-2 text-sm">
          {r.reasons.map((t) => (
            <li key={t} className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2 rounded-xl bg-muted p-3 text-sm">
          <ThumbsDown className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden />
          <span><span className="font-semibold">Weakness: </span>{r.weakness}</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground"><span className="font-semibold">Skip if</span> {r.skipIf}</p>

        <div className="mt-auto space-y-2 pt-5">
          <BuyButton url={l.affiliate_amazon_in} slug={l.slug} price={l.price_inr} placement={`finder_${position}`} />
          <Link href={`/laptops/${l.slug}`} className="block rounded-xl border px-4 py-2.5 text-center text-sm font-semibold hover:border-primary">
            See full spec breakdown
          </Link>
          <button
            type="button"
            disabled={disliked}
            onClick={() => { setDisliked(true); track('compare_open', { action: 'not_right', slug: l.slug }) }}
            className="w-full text-center text-xs text-muted-foreground underline-offset-2 hover:underline disabled:no-underline"
          >
            {disliked ? 'Thanks, this helps us improve picks' : 'Not right for me?'}
          </button>
        </div>
      </div>
    </article>
  )
}
