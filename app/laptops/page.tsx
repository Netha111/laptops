import type { Metadata } from 'next'
import { getBuyableLaptops as getLaptops, lastChecked } from '@/lib/data'
import { LaptopList } from '@/components/v2/LaptopList'
import type { Category } from '@/lib/engine/score'

export const metadata: Metadata = {
  title: 'All Laptops in India: Compare by Budget and Use',
  description:
    'Every laptop on Laptick scored for college, coding, engineering, gaming, editing and office use, with Indian prices and specs explained in plain words.',
  alternates: { canonical: '/laptops' },
}

// Old URLs (?best_for=..., ?budget=...) still work and land on the right filter.
const USE_MAP: Record<string, Category> = {
  students: 'student', general: 'student', programming: 'coding', gaming: 'gaming',
  'video-editing': 'editing', content: 'editing', 'ai-ml': 'ai', design: 'design', business: 'office',
}
const BUDGET_MAP: Record<string, number> = {
  'budget-30k': 50000, 'budget-50k': 50000, 'budget-50k-1l': 100000, 'budget-1l-2l': 150000, 'budget-2l-plus': 0,
}

export default async function LaptopsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams
  const laptops = await getLaptops()
  const checked = lastChecked(laptops)
  return (
    <div className="lt-container py-8 sm:py-10">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">All laptops</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {laptops.length} laptops scored for each use. Pick a budget and what you need it for.{checked ? ` Prices last checked ${checked}.` : ''}
      </p>
      <div className="mt-6">
        <LaptopList laptops={laptops} initialUse={sp.best_for ? USE_MAP[sp.best_for] : undefined} initialBudget={sp.budget ? BUDGET_MAP[sp.budget] : undefined} />
      </div>
    </div>
  )
}
