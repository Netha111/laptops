'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { Laptop } from '@/types/laptop'
import { analyse, CATEGORY_LABEL, formatINR, type Category } from '@/lib/engine/score'
import { LaptopImage, outOf10, Bar } from './bits'

const BUDGET_FILTERS = [
  { v: 0, label: 'Any budget' },
  { v: 50000, label: 'Under ₹50K' },
  { v: 60000, label: 'Under ₹60K' },
  { v: 80000, label: 'Under ₹80K' },
  { v: 100000, label: 'Under ₹1 lakh' },
  { v: 120000, label: 'Under ₹1.2 lakh' },
  { v: 150000, label: 'Under ₹1.5 lakh' },
]

const CATS: Category[] = ['student', 'coding', 'engineering', 'gaming', 'editing', 'design', 'office', 'ai']

export function LaptopList({ laptops, initialUse, initialBudget }: { laptops: Laptop[]; initialUse?: Category; initialBudget?: number }) {
  const analysed = useMemo(() => laptops.map(analyse), [laptops])
  const brands = useMemo(() => Array.from(new Set(laptops.map((l) => l.brand))).sort(), [laptops])
  const [budget, setBudget] = useState(initialBudget ?? 0)
  const [use, setUse] = useState<Category>(initialUse ?? 'student')
  const [brand, setBrand] = useState('')
  const [sort, setSort] = useState<'match' | 'price'>('match')

  const list = analysed
    .filter((a) => (!budget || a.laptop.price_inr <= budget) && (!brand || a.laptop.brand === brand))
    .sort((x, y) => (sort === 'match' ? y.fit[use] - x.fit[use] : x.laptop.price_inr - y.laptop.price_inr))

  return (
    <div>
      <div className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {BUDGET_FILTERS.map((b) => (
            <button key={b.v} type="button" className="lt-chip whitespace-nowrap" data-on={budget === b.v} onClick={() => setBudget(b.v)}>
              {b.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATS.map((c) => (
            <button key={c} type="button" className="lt-chip whitespace-nowrap" data-on={use === c} onClick={() => setUse(c)}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-muted-foreground">Brand</span>
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className="rounded-lg border bg-background px-2 py-1.5">
              <option value="">All</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted-foreground">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as 'match' | 'price')} className="rounded-lg border bg-background px-2 py-1.5">
              <option value="match">Best for {CATEGORY_LABEL[use].toLowerCase()}</option>
              <option value="price">Price: low to high</option>
            </select>
          </label>
          <span className="ml-auto text-muted-foreground">{list.length} laptops</span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <Link key={a.laptop.id} href={`/laptops/${a.laptop.slug}`} className="lt-card group flex flex-col overflow-hidden transition hover:border-primary">
            <div className="h-36 bg-white p-3">
              <LaptopImage laptop={a.laptop} />
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="font-semibold leading-snug group-hover:text-primary">{a.laptop.name}</p>
              <p className="mt-1 text-lg font-extrabold">{formatINR(a.laptop.price_inr)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {a.cpu.label} · {a.gpu.dedicated ? a.gpu.label.replace('NVIDIA ', '') : 'Integrated'} · {a.laptop.ram_gb} GB · {a.laptop.weight_kg} kg
              </p>
              <div className="mt-auto pt-4">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-muted-foreground">{CATEGORY_LABEL[use]}</span>
                  <span className="font-bold tabular-nums">{outOf10(a.fit[use])}/10</span>
                </div>
                <div className="mt-1.5">
                  <Bar value={a.fit[use]} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
