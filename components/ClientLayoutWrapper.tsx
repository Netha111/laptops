'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AiAssistant } from '@/components/AiAssistant'

const NAV = [
  { href: '/find-my-laptop', label: 'Find my laptop' },
  { href: '/best', label: 'Best laptops' },
  { href: '/laptops', label: 'All laptops' },
  { href: '/blog', label: 'Buying guides' },
  { href: '/about', label: 'How we pick' },
]

function SiteHeader() {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="lt-container flex h-14 items-center gap-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight" aria-label="Laptick home">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-sm font-black text-primary-foreground">L</span>
          Laptick
        </Link>
        <nav className="ml-auto hidden items-center gap-1 sm:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-muted ${pathname?.startsWith(n.href) ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/find-my-laptop" className="ml-auto rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground sm:hidden">
          Find my laptop
        </Link>
      </div>
      {/* Mobile: simple scrollable link row, no menu JS */}
      <nav className="lt-container flex gap-1 overflow-x-auto pb-2 sm:hidden" aria-label="Sections">
        {NAV.slice(1).map((n) => (
          <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted/40">
      <div className="lt-container grid gap-8 py-10 text-sm sm:grid-cols-3">
        <div className="space-y-2">
          <p className="text-base font-extrabold">Laptick</p>
          <p className="text-muted-foreground">The right laptop at the right price, explained in plain words. Built for Indian students and buyers.</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold">Explore</p>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link href="/find-my-laptop" className="hover:text-foreground">Find my laptop</Link></li>
            <li><Link href="/best" className="hover:text-foreground">Best laptops by budget</Link></li>
            <li><Link href="/laptops" className="hover:text-foreground">All laptops</Link></li>
            <li><Link href="/laptop-prices-india" className="hover:text-foreground">Laptop prices in India</Link></li>
            <li><Link href="/blog" className="hover:text-foreground">Buying guides</Link></li>
            <li><Link href="/understanding" className="hover:text-foreground">Specs explained</Link></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold">Trust</p>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">How we pick laptops</Link></li>
            <li><Link href="/understanding" className="hover:text-foreground">Specs explained simply</Link></li>
          </ul>
        </div>
      </div>
      <div className="lt-container border-t py-5 text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} Laptick. Some links are affiliate links: if you buy through them we may earn a small commission, at no extra cost to you. It never changes our picks. Prices change often, so check the final price on the store.
        </p>
      </div>
    </footer>
  )
}

export function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')
  const isChat = pathname === '/chat'
  if (isAdmin) return <>{children}</>
  const hideAssistant = pathname === '/' || pathname?.startsWith('/find-my-laptop')
  return (
    <div className="flex min-h-screen flex-col">
      {!isChat && <SiteHeader />}
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      {!isChat && <SiteFooter />}
      {!hideAssistant && <AiAssistant />}
    </div>
  )
}
