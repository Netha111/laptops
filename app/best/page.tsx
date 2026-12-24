import type { Metadata } from 'next'
import Link from 'next/link'
import { SEO_PAGES } from '@/lib/seo-pages'

export const metadata: Metadata = {
  title: 'Best Laptops in India by Budget, Branch and Use',
  description: 'Best laptops in India under ₹40,000, ₹50,000, ₹60,000, ₹80,000, ₹1 lakh and more, plus picks for CSE, mechanical, civil, ECE, AI/ML, office work, home use and business.',
  alternates: { canonical: '/best' },
}

const GROUPS = [
  { key: 'Budget', title: 'By budget' },
  { key: 'Brand', title: 'By brand: HP, Dell, Lenovo' },
  { key: 'Students', title: 'For students, by branch' },
  { key: 'People', title: 'For work and home' },
  { key: 'Use', title: 'By use' },
] as const

export default function BestHub() {
  return (
    <div className="lt-container py-8 sm:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Best laptops in India</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Ranked from real specs with the same rules for every brand. Pick your budget, branch or use.</p>
      {GROUPS.map((g) => (
        <section key={g.key} className="mt-10">
          <h2 className="text-xl font-bold">{g.title}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SEO_PAGES.filter((p) => p.group === g.key).map((p) => (
              <Link key={p.slug} href={`/best/${p.slug}`} className="lt-card p-4 font-semibold leading-snug transition hover:border-primary hover:text-primary">
                {p.h1}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
