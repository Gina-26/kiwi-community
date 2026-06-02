import { Suspense } from 'react';
import Link from 'next/link';
import { getPosts } from '@/lib/actions';
import FindFriendCard from '@/components/FindFriendCard';
import { PenSquare } from 'lucide-react';

export const metadata = { title: '找共友 - Kiwi瓜田' };

export default async function FindFriendPage() {
  const { posts } = await getPosts({ category: 'find-friend', sort: 'latest' });
  const cities = new Set(posts.map((p) => p.extra_data?.city).filter(Boolean)).size;

  return (
    <div style={{ paddingTop: 28, paddingBottom: 80 }}>
      <div style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 22, padding: '28px 32px', marginBottom: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 5px', background: 'linear-gradient(135deg,#FFB800,#ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            🤝 找共友
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.5)', margin: 0 }}>找志同道合的留学生 · 一起运动 · 探店 · 出行</p>
        </div>
        <Link href="/find-friend/new" className="btn-gradient" style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 22px', textDecoration: 'none', fontSize: 14 }}>
          <PenSquare size={15} />发布找友帖
        </Link>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
        {[{ label: '找友帖', value: posts.length }, { label: '城市覆盖', value: cities }].map((s) => (
          <div key={s.label} style={{ padding: '10px 18px', borderRadius: 12, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: '#FFB800' }}>{s.value}</span>
            <span style={{ fontSize: 12, color: 'rgba(240,240,245,0.5)' }}>{s.label}</span>
          </div>
        ))}
      </div>

      <Suspense fallback={<GridSkeleton />}>
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(240,240,245,0.35)' }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>🤝</div>
            <p style={{ fontSize: 15, marginBottom: 18 }}>还没有人发帖，来做第一个！</p>
            <Link href="/find-friend/new" className="btn-gradient" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 22px', textDecoration: 'none', fontSize: 14 }}>
              <PenSquare size={15} />发布找友帖
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {posts.map((post, i) => (
              <FindFriendCard key={post.id} post={post} style={{ animationDelay: `${i * 50}ms` }} />
            ))}
          </div>
        )}
      </Suspense>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 190, borderRadius: 18 }} />)}
    </div>
  );
}
