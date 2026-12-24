'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Search, Sparkles, Zap } from 'lucide-react'
import { track } from '@/lib/analytics'

export const BUDGETS = [
  { v: 40000, label: '₹40K' },
  { v: 50000, label: '₹50K' },
  { v: 60000, label: '₹60K' },
  { v: 80000, label: '₹80K' },
  { v: 100000, label: '₹1 lakh' },
  { v: 120000, label: '₹1.2 lakh' },
  { v: 150000, label: '₹1.5 lakh' },
  { v: 200000, label: '₹2 lakh+' },
]

const QUICK_USES = [
  { v: 'college', label: 'College' },
  { v: 'coding', label: 'Coding' },
  { v: 'gaming', label: 'Gaming' },
  { v: 'editing', label: 'Editing' },
  { v: 'office', label: 'Office' },
]

export function QuickPick() {
  const router = useRouter()
  const [budget, setBudget] = useState<number | null>(null)
  const [use, setUse] = useState<string | null>(null)
  const ready = budget !== null && use !== null
  return (
    <div className="lt-card p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Zap className="h-4 w-4" aria-hidden /> Just tell me
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Two taps. Top 3 laptops instantly.</p>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">My budget</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {BUDGETS.map((b) => (
          <button key={b.v} type="button" className="lt-chip" data-on={budget === b.v} onClick={() => setBudget(b.v)}>
            {b.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mostly for</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {QUICK_USES.map((u) => (
          <button key={u.v} type="button" className="lt-chip" data-on={use === u.v} onClick={() => setUse(u.v)}>
            {u.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={!ready}
        onClick={() => {
          track('quick_pick', { budget: budget ?? 0, use: use ?? '' })
          router.push(`/find-my-laptop?quick=1&budget=${budget}&use=${use}`)
        }}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground transition disabled:cursor-not-allowed disabled:opacity-40"
      >
        Show my top 3 <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}

export function GuidedDoor() {
  return (
    <Link href="/find-my-laptop" onClick={() => track('quiz_start', { from: 'home' })} className="lt-card group block p-5 transition hover:border-primary">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Sparkles className="h-4 w-4" aria-hidden /> Help me choose
      </div>
      <p className="mt-2 text-lg font-bold">5 quick taps. About 40 seconds.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Your branch, your software or games, your budget, how much you carry it. We match the specs that actually matter for you.
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
        Start <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  )
}

export function CheckLaptop({ items }: { items: { slug: string; name: string; price: number }[] }) {
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const words = s.split(/\s+/)
    return items.filter((i) => words.every((w) => i.name.toLowerCase().includes(w))).slice(0, 6)
  }, [q, items])
  return (
    <div className="lt-card p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Search className="h-4 w-4" aria-hidden /> Is this laptop good?
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Already have one in mind? Get an honest verdict and better options at the same price.</p>
      <label className="sr-only" htmlFor="check-laptop">Search a laptop model</label>
      <input
        id="check-laptop"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Try: Victus, LOQ, MacBook Air"
        className="mt-4 w-full rounded-xl border bg-background px-4 py-3 text-base outline-none focus:border-primary"
        autoComplete="off"
      />
      {results.length > 0 && (
        <ul className="mt-2 divide-y rounded-xl border">
          {results.map((r) => (
            <li key={r.slug}>
              <Link
                href={`/laptops/${r.slug}`}
                onClick={() => track('check_laptop', { slug: r.slug, query: q })}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-muted"
              >
                <span className="font-medium">{r.name}</span>
                <span className="shrink-0 text-muted-foreground">₹{r.price.toLocaleString('en-IN')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {q.trim().length >= 2 && results.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          Not in our list yet. <Link href="/find-my-laptop" className="font-semibold text-primary">Find the best match for your budget</Link> instead.
        </p>
      )}
    </div>
  )
}
