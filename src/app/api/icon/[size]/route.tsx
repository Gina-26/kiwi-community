import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size: sizeStr } = await params
  const size = Math.min(Math.max(parseInt(sizeStr) || 192, 16), 512)
  const radius = Math.round(size * 0.22)
  const fontSize = Math.round(size * 0.58)

  return new ImageResponse(
    <div
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius,
        fontSize,
      }}
    >
      🥝
    </div>,
    { width: size, height: size }
  )
}
