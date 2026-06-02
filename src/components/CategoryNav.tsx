'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CATEGORIES } from '@/types';
import { getCatAccent } from '@/lib/category-colors';

interface CategoryNavProps {
  currentCategory?: string;
  showAll?: boolean;
}

export default function CategoryNav({ currentCategory, showAll = true }: CategoryNavProps) {
  const pathname = usePathname();

  return (
    <div style={{ overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none', paddingBottom: 4 }}>
      <style>{`div::-webkit-scrollbar { display: none; }`}</style>
      <div style={{ display: 'flex', gap: 7, minWidth: 'max-content', padding: '4px 0' }}>
        {showAll && (() => {
          const active = pathname === '/' && !currentCategory;
          return (
            <Link href="/" style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 16px', borderRadius: 20,
              textDecoration: 'none', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', transition: 'all 0.2s',
              background: active ? 'rgba(167,139,250,0.25)' : 'rgba(255,255,255,0.06)',
              color: active ? '#a78bfa' : 'rgba(240,240,245,0.65)',
              border: active ? '1px solid rgba(167,139,250,0.4)' : '1px solid rgba(255,255,255,0.1)',
            }}>🌏 全部</Link>
          );
        })()}

        {CATEGORIES.map((cat) => {
          const isActive = currentCategory === cat.id || pathname === `/category/${cat.id}`;
          const accent = getCatAccent(cat.id);
          return (
            <Link key={cat.id} href={`/category/${cat.id}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 16px', borderRadius: 20,
              textDecoration: 'none', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', transition: 'all 0.2s',
              background: isActive ? `${accent}25` : 'rgba(255,255,255,0.06)',
              color: isActive ? accent : 'rgba(240,240,245,0.65)',
              border: isActive ? `1px solid ${accent}55` : '1px solid rgba(255,255,255,0.1)',
            }}>
              {cat.icon} {cat.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
