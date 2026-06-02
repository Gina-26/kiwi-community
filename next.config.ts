import type { NextConfig } from 'next';

const securityHeaders = [
  // 关键：访客点外链/分享链接时，浏览器不发送 Referer，防止反追踪
  { key: 'Referrer-Policy', value: 'no-referrer' },
  // 禁止本站被嵌入 iframe（防止点击劫持）
  { key: 'X-Frame-Options', value: 'DENY' },
  // 禁止 MIME 嗅探
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // 禁用浏览器敏感 API（地理位置、摄像头等）
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // 强制 HTTPS
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  // 内容安全策略：只允许本站资源 + Supabase，阻止第三方追踪脚本
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://*.supabase.co",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      "font-src 'self' https://fonts.gstatic.com",
      "worker-src 'self'",
      "manifest-src 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

export default nextConfig;
