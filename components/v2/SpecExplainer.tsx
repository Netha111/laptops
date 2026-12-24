import { ChevronDown } from 'lucide-react'
import type { SpecRow } from '@/lib/engine/explain'
import { Bar, RatingPill } from './bits'

/**
 * Every spec with: value, rating vs similar-priced laptops, bar, and a
 * tap-to-open plain explanation. Uses <details>, so it works with zero JS.
 */
export function SpecExplainer({ rows, peersCount }: { rows: SpecRow[]; peersCount: number }) {
  const groups = ['Performance', 'Screen', 'Everyday'] as const
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Ratings compare this laptop with {peersCount} laptops at a similar price on Laptick. Tap any spec to see what it means for you.
      </p>
      {groups.map((g) => (
        <div key={g}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g}</h3>
          <div className="divide-y rounded-2xl border bg-card">
            {rows
              .filter((r) => r.group === g)
              .map((r) => (
                <details key={r.key} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-muted-foreground">{r.label}</span>
                        <RatingPill rating={r.rating} />
                      </div>
                      <div className="mt-0.5 truncate font-semibold">{r.value}</div>
                      <div className="mt-2">
                        <Bar value={r.score} rating={r.rating} />
                      </div>
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden />
                  </summary>
                  <div className="space-y-2 px-4 pb-4 text-sm leading-relaxed">
                    <p>
                      <span className="font-semibold">For this laptop: </span>
                      {r.verdict}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold text-foreground">What it means: </span>
                      {r.meaning}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold text-foreground">Who needs it: </span>
                      {r.whoNeeds}
                    </p>
                  </div>
                </details>
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}
