import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { BarChart3, Globe } from 'lucide-react';
import AnalyticsCharts from './AnalyticsCharts';

// ── Data fetching ─────────────────────────────────────────────────────────────

async function getStats() {
  try {
    const supabase = createAdminSupabaseClient();

    // All-time total (lightweight count-only query)
    const { count: totalCount } = await supabase
      .from('page_views')
      .select('*', { count: 'exact', head: true });

    // Last 30 days detail
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
    const { data: views, error } = await supabase
      .from('page_views')
      .select('path, country, city, created_at')
      .gte('created_at', thirtyDaysAgo)
      .order('created_at', { ascending: true })
      .limit(20000);

    if (error) return null;
    if (!views || views.length === 0) {
      return { empty: true, totalViews: totalCount ?? 0 } as const;
    }

    const nowMs   = Date.now();
    const todayStr = new Date().toISOString().slice(0, 10);

    const todayViews = views.filter(v => v.created_at.slice(0, 10) === todayStr).length;

    // 7-day daily breakdown
    const days7 = Array.from({ length: 7 }, (_, i) => {
      const d  = new Date(nowMs - (6 - i) * 24 * 3600 * 1000);
      const ds = d.toISOString().slice(0, 10);
      return {
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        value: views.filter(v => v.created_at.slice(0, 10) === ds).length,
      };
    });

    // Top pages
    const pathMap: Record<string, number> = {};
    views.forEach(v => { pathMap[v.path] = (pathMap[v.path] ?? 0) + 1; });
    const topPages = Object.entries(pathMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([path, count]) => ({ path, count }));

    // Top countries
    const countryMap: Record<string, number> = {};
    views.forEach(v => { if (v.country) countryMap[v.country] = (countryMap[v.country] ?? 0) + 1; });
    const topCountries = Object.entries(countryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([country, count]) => ({ country, count }));

    return {
      empty: false,
      totalViews: totalCount ?? views.length,
      todayViews,
      days7,
      topPages,
      topCountries,
    };
  } catch {
    return null;
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function flagEmoji(code: string): string {
  if (code.length !== 2) return '🌍';
  const base = 0x1F1E6 - 65;
  return String.fromCodePoint(
    base + code.toUpperCase().charCodeAt(0),
    base + code.toUpperCase().charCodeAt(1),
  );
}

function friendlyPath(p: string): string {
  if (p === '/')               return '首页';
  if (p === '/hot')            return '热门';
  if (p === '/find-friend')    return '找共友';
  if (p === '/find-friend/new') return '发共友帖';
  if (p === '/new')            return '发帖';
  if (p === '/search')         return '搜索';
  if (p.startsWith('/post/'))     return `帖子/${p.slice(6, 14)}`;
  if (p.startsWith('/category/')) return `分类/${p.slice(10)}`;
  return p.slice(0, 20);
}

function HBar({ label, count, maxCount }: { label: string; count: number; maxCount: number }) {
  const pct = Math.max((count / maxCount) * 100, 2);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
      <span style={{ fontSize: 12, color: 'rgba(240,240,245,0.7)', width: 110, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#7c3aed,#06b6d4)', borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.45)', width: 28, textAlign: 'right', flexShrink: 0 }}>
        {count}
      </span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default async function AnalyticsSection() {
  const stats = await getStats();

  const errorCard = (children: React.ReactNode) => (
    <div className="glass-card" style={{ padding: '18px 20px' }}>{children}</div>
  );

  if (!stats) {
    return errorCard(
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(240,240,245,0.4)', fontSize: 13 }}>
        <BarChart3 size={16} />
        <span>访客统计暂不可用，请先创建 page_views 数据表</span>
      </div>
    );
  }

  if (stats.empty) {
    return errorCard(
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <p style={{ fontSize: 26, margin: '0 0 8px' }}>📊</p>
        <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.4)', margin: 0 }}>暂无访问数据，等待第一批访客</p>
      </div>
    );
  }

  const { todayViews, totalViews, days7, topPages, topCountries } = stats;
  const topPage    = topPages[0];
  const maxCountry = topCountries[0]?.count ?? 1;

  // Stat card definitions
  const statCards = [
    { label: '今日访客', value: todayViews,  sub: null,                       icon: '👁️', color: '#34d399', numeric: true  },
    { label: '总访客',   value: totalViews,  sub: null,                       icon: '📊', color: '#a78bfa', numeric: true  },
    {
      label: '最热门页面',
      value: topPage ? friendlyPath(topPage.path) : '—',
      sub:   topPage ? `${topPage.count} 次访问` : null,
      icon: '🔥', color: '#06b6d4', numeric: false,
    },
  ] as const;

  // Pie data with friendly labels
  const piePages = topPages.slice(0, 8).map(p => ({
    name:  friendlyPath(p.path),
    value: p.count,
  }));

  return (
    <div>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <BarChart3 size={16} style={{ color: '#a78bfa' }} />
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5', margin: 0 }}>访客统计</h2>
      </div>

      {/* Number cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginBottom: 14 }}>
        {statCards.map(s => (
          <div key={s.label} className="glass-card" style={{ padding: '14px 16px' }}>
            <p style={{ margin: '0 0 2px', fontSize: s.numeric ? 26 : 18, fontWeight: 800, color: s.color, lineHeight: 1.15, wordBreak: 'break-all' }}>
              {s.value}
            </p>
            {s.sub && (
              <p style={{ margin: '0 0 2px', fontSize: 11, color: s.color, opacity: 0.7 }}>{s.sub}</p>
            )}
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(240,240,245,0.45)' }}>{s.icon} {s.label}</p>
          </div>
        ))}
      </div>

      {/* Recharts: line chart + pie chart */}
      <div style={{ marginBottom: 12 }}>
        <AnalyticsCharts days7={days7} piePages={piePages} />
      </div>

      {/* Country breakdown */}
      {topCountries.length > 0 && (
        <div className="glass-card" style={{ padding: '16px 18px', marginTop: 12 }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: 'rgba(240,240,245,0.55)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Globe size={13} />来源地区
          </p>
          {topCountries.map(c => (
            <HBar
              key={c.country}
              label={`${flagEmoji(c.country)} ${c.country}`}
              count={c.count}
              maxCount={maxCountry}
            />
          ))}
        </div>
      )}
    </div>
  );
}
