import { CATEGORY_HINT, CATEGORY_LABEL, type Category } from '@/lib/engine/score'
import { Bar, outOf10 } from './bits'

const ORDER: Category[] = ['student', 'coding', 'engineering', 'gaming', 'editing', 'design', 'office', 'ai']

/** "How good is it for..." grid: one bar per use, scores out of 10. */
export function FitGrid({ fit }: { fit: Record<Category, number> }) {
  const sorted = [...ORDER].sort((a, b) => fit[b] - fit[a])
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {sorted.map((c) => (
        <div key={c} className="rounded-2xl border bg-card p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-semibold">{CATEGORY_LABEL[c]}</span>
            <span className="text-lg font-bold tabular-nums">
              {outOf10(fit[c])}
              <span className="text-xs font-medium text-muted-foreground">/10</span>
            </span>
          </div>
          <div className="mt-2">
            <Bar value={fit[c]} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{CATEGORY_HINT[c]}</p>
        </div>
      ))}
    </div>
  )
}
