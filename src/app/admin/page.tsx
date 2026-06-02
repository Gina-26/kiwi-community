import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { Trash2, CheckCheck, LogOut, Flag, ShieldCheck, AlertTriangle, BarChart3 } from 'lucide-react';
import { adminLogin, adminLogout, adminDeletePost, adminDismissReport, adminDismissAllReports } from './actions';
import { createAdminSupabaseClient } from '@/lib/supabase-server';
import type { ReportWithPost } from '@/types';
import { getCatAccent } from '@/lib/category-colors';
import { getCategoryConfig } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import AnalyticsSection from './AnalyticsSection';

export const metadata = { title: '管理后台 - Kiwi瓜田', robots: 'noindex,nofollow' };

async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get('kiwi_admin')?.value;
  const adminPwd = process.env.ADMIN_PASSWORD ?? '';
  return adminPwd.length > 0 && token === adminPwd;
}

async function getReports(): Promise<ReportWithPost[]> {
  try {
    const supabase = createAdminSupabaseClient();
    const { data } = await supabase
      .from('reports')
      .select('*, posts(id, title, category, author_name, created_at)')
      .order('created_at', { ascending: false })
      .limit(200);
    return (data as ReportWithPost[]) ?? [];
  } catch {
    return [];
  }
}

// ── Login Page ──────────────────────────────────────────────────────────────

function LoginPage({ error }: { error?: boolean }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div style={{
        background: 'rgba(22,18,50,0.97)', border: '1px solid rgba(167,139,250,0.25)',
        borderRadius: 20, padding: '36px 32px', width: '100%', maxWidth: 360,
        boxShadow: '0 24px 72px rgba(0,0,0,0.6)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔐</div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#f0f0f5', margin: '0 0 6px' }}>管理员登录</h1>
          <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.4)', margin: 0 }}>Kiwi瓜田后台管理</p>
        </div>

        <form action={adminLogin}>
          <input
            type="password"
            name="password"
            placeholder="输入管理员密码"
            required
            autoComplete="current-password"
            className="input-dark"
            style={{ width: '100%', padding: '11px 14px', fontSize: 14, marginBottom: 14 }}
          />
          {error && (
            <p style={{ fontSize: 12, color: '#f87171', marginBottom: 12, textAlign: 'center' }}>密码错误</p>
          )}
          <button
            type="submit"
            className="btn-gradient"
            style={{ width: '100%', padding: '11px 0', fontSize: 14, cursor: 'pointer' }}
          >
            进入后台
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────────────────────────

function groupByPost(reports: ReportWithPost[]) {
  const map = new Map<string, { post: ReportWithPost['posts']; reports: ReportWithPost[] }>();
  for (const r of reports) {
    const pid = r.post_id;
    if (!map.has(pid)) map.set(pid, { post: r.posts, reports: [] });
    map.get(pid)!.reports.push(r);
  }
  // Sort by most reported first
  return [...map.entries()].sort((a, b) => b[1].reports.length - a[1].reports.length);
}

export default async function AdminPage() {
  const authed = await isAuthenticated();

  if (!authed) {
    return <LoginPage />;
  }

  const reports = await getReports();
  const grouped = groupByPost(reports);
  const totalPosts = grouped.length;
  const totalReports = reports.length;

  return (
    <div style={{ paddingTop: 24, paddingBottom: 80 }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={22} style={{ color: '#a78bfa' }} />
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#f0f0f5', margin: 0 }}>管理后台</h1>
            <p style={{ fontSize: 12, color: 'rgba(240,240,245,0.4)', margin: 0 }}>访客统计 & 举报审核</p>
          </div>
        </div>
        <form action={adminLogout}>
          <button
            type="submit"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(240,240,245,0.6)', borderRadius: 10,
              padding: '7px 14px', fontSize: 13, cursor: 'pointer',
            }}
          >
            <LogOut size={14} />退出登录
          </button>
        </form>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: '被举报帖子', value: totalPosts, icon: '📋', color: '#a78bfa' },
          { label: '举报总数', value: totalReports, icon: '🚩', color: '#f87171' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ padding: '18px 20px' }}>
            <p style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</p>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(240,240,245,0.5)' }}>{s.icon} {s.label}</p>
          </div>
        ))}
      </div>

      {/* Analytics */}
      <div style={{ marginBottom: 32 }}>
        <Suspense fallback={
          <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(240,240,245,0.4)', fontSize: 13 }}>
            <BarChart3 size={16} />加载访客统计中…
          </div>
        }>
          <AnalyticsSection />
        </Suspense>
      </div>

      {/* Reports header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <Flag size={16} style={{ color: '#f87171' }} />
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5', margin: 0 }}>举报审核</h2>
        <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.35)' }}>{totalReports} 条待处理</span>
      </div>

      {/* Report list */}
      {grouped.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <p style={{ fontSize: 32, margin: '0 0 10px' }}>✅</p>
          <p style={{ fontSize: 15, color: 'rgba(240,240,245,0.5)', margin: 0 }}>暂无举报，社区状态良好</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {grouped.map(([postId, { post, reports: postReports }]) => {
            const accent = post ? getCatAccent(post.category) : '#a78bfa';
            const catConfig = post ? getCategoryConfig(post.category) : null;
            const reasonCount: Record<string, number> = {};
            postReports.forEach(r => { reasonCount[r.reason] = (reasonCount[r.reason] ?? 0) + 1; });

            return (
              <div key={postId} className="glass-card" style={{ padding: '18px 20px', borderLeft: `3px solid ${accent}` }}>
                {/* Post info */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
                      {catConfig && (
                        <span className="tag-chip" style={{ border: `1px solid ${accent}40`, color: accent, background: `${accent}18` }}>
                          {catConfig.icon} {catConfig.label}
                        </span>
                      )}
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#f87171', fontWeight: 600 }}>
                        <Flag size={11} />{postReports.length} 次举报
                      </span>
                    </div>
                    {post ? (
                      <>
                        <a
                          href={`/post/${post.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5', textDecoration: 'none', display: 'block', marginBottom: 4, lineHeight: 1.4 }}
                        >
                          {post.title}
                        </a>
                        <p style={{ fontSize: 12, color: 'rgba(240,240,245,0.38)', margin: 0 }}>
                          by {post.author_name} · {formatRelativeTime(post.created_at)}
                        </p>
                      </>
                    ) : (
                      <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.4)', margin: 0 }}>[帖子已删除]</p>
                    )}
                  </div>

                  {/* Post-level actions */}
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <form action={adminDismissAllReports.bind(null, postId)}>
                      <button type="submit" style={{
                        display: 'flex', alignItems: 'center', gap: 5,
                        padding: '7px 12px', borderRadius: 9, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                        background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
                        color: 'rgba(240,240,245,0.6)',
                      }}>
                        <CheckCheck size={13} />忽略全部
                      </button>
                    </form>
                    {post && (
                      <form action={adminDeletePost.bind(null, postId)}>
                        <button type="submit" style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          padding: '7px 12px', borderRadius: 9, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                          background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)',
                          color: '#f87171',
                        }}>
                          <Trash2 size={13} />删除帖子
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {/* Reason breakdown */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                  {Object.entries(reasonCount).map(([reason, count]) => (
                    <span key={reason} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '3px 10px', borderRadius: 20, fontSize: 12,
                      background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)',
                      color: '#fca5a5', fontWeight: 500,
                    }}>
                      <AlertTriangle size={10} />{reason} ×{count}
                    </span>
                  ))}
                </div>

                {/* Individual reports */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {postReports.map(r => (
                    <div key={r.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 12px', borderRadius: 9,
                      background: 'rgba(255,255,255,0.04)', gap: 10,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#fca5a5', flexShrink: 0 }}>{r.reason}</span>
                        <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.3)' }}>{formatRelativeTime(r.created_at)}</span>
                      </div>
                      <form action={adminDismissReport.bind(null, r.id)}>
                        <button type="submit" style={{
                          background: 'transparent', border: 'none',
                          color: 'rgba(240,240,245,0.3)', cursor: 'pointer',
                          fontSize: 11, padding: '2px 6px', borderRadius: 5,
                          display: 'flex', alignItems: 'center', gap: 3,
                        }}>
                          <CheckCheck size={11} />忽略
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
