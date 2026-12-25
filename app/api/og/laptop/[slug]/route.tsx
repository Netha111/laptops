import { ImageResponse } from 'next/og'
import { getLaptop } from '@/lib/data'
import { analyse, CATEGORY_LABEL } from '@/lib/engine/score'

export const runtime = 'nodejs'

const inr = (n: number) => 'Rs ' + n.toLocaleString('en-IN')

/** 1200x630 share card (WhatsApp / Instagram / X previews) for a laptop page. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const laptop = await getLaptop(slug)
  if (!laptop) return new Response('Laptop not found', { status: 404 })
  const a = analyse(laptop)
  const best = a.bestCategory
  const specs = [
    a.cpu.label,
    a.gpu.dedicated ? `${a.gpu.label}${laptop.gpu_tgp_watts ? ` ${laptop.gpu_tgp_watts}W` : ''}` : 'Integrated graphics',
    `${laptop.ram_gb} GB RAM`,
    `${laptop.weight_kg} kg`,
  ]

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#ffffff', fontFamily: 'sans-serif' }}>
        <div style={{ width: 460, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
          {laptop.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={laptop.image_url} width={400} height={320} style={{ objectFit: 'contain' }} alt="" />
          ) : (
            <div style={{ display: 'flex', fontSize: 40, color: '#94a3b8' }}>{laptop.brand}</div>
          )}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px 56px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <svg width="52" height="52" viewBox="0 0 64 64">
              <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3D6BFF" /><stop offset="1" stopColor="#1B2BA8" /></linearGradient></defs>
              <rect width="64" height="64" rx="15" fill="url(#g)" />
              <rect x="13" y="15" width="38" height="26" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="4" />
              <path d="M8 46.5h48l-3.5 4.5h-41z" fill="#FFFFFF" />
              <path d="M23.5 28.5l5.5 5.5 11.5-11.5" fill="none" stroke="#6EF2B4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ display: 'flex', fontSize: 34, fontWeight: 800, color: '#0f172a' }}>
              Lap<span style={{ color: '#2453e6' }}>tick</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 46, fontWeight: 800, color: '#0f172a', lineHeight: 1.15 }}>{laptop.name.slice(0, 70)}</div>
            <div style={{ display: 'flex', marginTop: 18, fontSize: 56, fontWeight: 800, color: '#2453e6' }}>{inr(laptop.price_inr)}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
              {specs.map((s) => (
                <div key={s} style={{ display: 'flex', fontSize: 22, color: '#334155', background: '#f1f5f9', borderRadius: 999, padding: '8px 16px' }}>{s}</div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#475569' }}>
            Best for {CATEGORY_LABEL[best]}: {(a.fit[best] / 10).toFixed(1)}/10 · Specs explained on laptick.com
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
