'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Search, PenSquare, Flame, Home, Users } from 'lucide-react';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  }

  const navLinks = [
    { href: '/', label: '首页', icon: <Home size={15} /> },
    { href: '/hot', label: '热门', icon: <Flame size={15} /> },
    { href: '/find-friend', label: '找共友', icon: <Users size={15} /> },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: scrolled
          ? 'rgba(15,12,41,0.88)'
          : 'rgba(15,12,41,0.55)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: 'none',
        transition: 'background 0.3s',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 16px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}>
          <span style={{ fontSize: 24 }}>🥝</span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              background: 'linear-gradient(135deg, #a78bfa, #34d399)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.4px',
            }}
          >
            Kiwi瓜田
          </span>
        </Link>

        {/* Nav */}
        <nav style={{ display: 'flex', gap: 2 }} className="nav-desktop">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '6px 14px', borderRadius: 10, textDecoration: 'none',
                  fontSize: 14, fontWeight: active ? 600 : 400,
                  color: active ? '#a78bfa' : 'rgba(240,240,245,0.6)',
                  background: active ? 'rgba(167,139,250,0.12)' : 'transparent',
                  transition: 'all 0.2s',
                }}
              >
                {link.icon}{link.label}
              </Link>
            );
          })}
        </nav>

        {/* Search */}
        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 380, position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'rgba(240,240,245,0.35)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索帖子..."
            className="input-dark"
            style={{ width: '100%', padding: '8px 12px 8px 34px', fontSize: 13 }}
          />
        </form>

        {/* Post button */}
        <Link href="/new" className="btn-gradient"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 18px', textDecoration: 'none',
            fontSize: 13, whiteSpace: 'nowrap', flexShrink: 0,
          }}
        >
          <PenSquare size={14} />
          <span className="nav-desktop">发帖</span>
        </Link>
      </div>

      <style>{`
        @media (max-width: 640px) { .nav-desktop { display: none !important; } }
      `}</style>
    </header>
  );
}
