import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kiwi瓜田',
    short_name: 'Kiwi瓜田',
    description: '新西兰华人留学生匿名社区 · 随便说说',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f0c29',
    theme_color: '#7c3aed',
    lang: 'zh-CN',
    icons: [
      {
        src: '/api/icon/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/api/icon/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    categories: ['social', 'lifestyle'],
    screenshots: [],
  }
}
