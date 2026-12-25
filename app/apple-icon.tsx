import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** iPhone / Android home-screen icon, same mark as app/icon.svg */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #3D6BFF, #1B2BA8)' }}>
        <svg width="140" height="140" viewBox="0 0 64 64">
          <rect x="13" y="15" width="38" height="26" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M8 46.5h48l-3.5 4.5h-41z" fill="#FFFFFF" />
          <path d="M23.5 28.5l5.5 5.5 11.5-11.5" fill="none" stroke="#6EF2B4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size
  )
}
