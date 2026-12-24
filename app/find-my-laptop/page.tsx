import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getBuyableLaptops as getLaptops } from '@/lib/data'
import { Finder } from '@/components/v2/Finder'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Find My Laptop: 5 Questions, 3 Honest Picks',
  description:
    'Tell us your branch, software, budget and how much you carry it. Get the 3 best laptops for you in India with reasons, one honest weakness and prices. Free, no signup.',
  alternates: { canonical: '/find-my-laptop' },
}

export default async function FindMyLaptopPage() {
  const laptops = await getLaptops()
  return (
    <div className="lt-container py-8 sm:py-12">
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Finder laptops={laptops} />
      </Suspense>
    </div>
  )
}
