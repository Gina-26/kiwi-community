import { Suspense } from 'react';
import Link from 'next/link';
import { TrendingUp, Clock, PenSquare, ShieldAlert } from 'lucide-react';
import { getPosts } from '@/lib/actions';
import CategoryNav from '@/components/CategoryNav';
import PostFeed from '@/components/PostFeed';
import { PostGridSkeleton } from '@/components/PostCardSkeleton';

interface HomePageProps {
  searchParams: Promise<{ sort?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { sort = 'latest' } = await searchParams;
  const sortType = sort === 'hot' ? 'hot' : 'latest';

  return (
    <div style={{ paddingTop: 28, paddingBottom: 80 }}>
      {/* Hero */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 22, padding: '12px 0' }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 5px', background: 'linear-gradient(135deg,#a78bfa,#34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.5px' }}>
            🥝 Kiwi瓜田
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.5)', margin: 0 }}>新西兰华人留学生匿名社区 · 随便说说</p>
        </div>
        <Link href="/new" className="btn-gradient" style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 22px', textDecoration: 'none', fontSize: 14 }}>
          <PenSquare size={15} />发帖
        </Link>
      </div>

      {/* Rules */}
      <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 14, padding: '11px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <ShieldAlert size={15} style={{ color: '#f87171', flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#f87171', marginRight: 6 }}>社区规则</span>
        <span style={{ fontSize: 13, color: 'rgba(240,240,245,0.5)' }}>严禁：人肉搜索 · 曝光隐私 · 造谣诽谤 · 发布他人个人信息</span>
      </div>

      {/* Category */}
      <div style={{ marginBottom: 18 }}><CategoryNav /></div>

      {/* Sort tabs */}
      <div style={{ display: 'flex', gap: 5, marginBottom: 22 }}>
        {[
          { href: '/?sort=latest', label: '最新', icon: <Clock size={13} />, key: 'latest', color: 'rgba(167,139,250,' },
          { href: '/?sort=hot',    label: '热门', icon: <TrendingUp size={13} />, key: 'hot', color: 'rgba(251,146,60,' },
        ].map(({ href, label, icon, key, color }) => {
          const active = sortType === key;
          return (
            <Link key={key} href={href} style={{
              display: 'flex', alignItems: 'center', gap: 5, padding: '7px 16px', borderRadius: 20, textDecoration: 'none',
              fontSize: 13, fontWeight: 600,
              background: active ? `${color}0.15)` : 'transparent',
              color:      active ? `${color}1)`    : 'rgba(240,240,245,0.5)',
              border:     active ? `1px solid ${color}0.35)` : '1px solid transparent',
              transition: 'all 0.2s',
            }}>
              {icon}{label}
            </Link>
          );
        })}
      </div>

      {/* Feed — Suspense shows skeleton while FeedLoader fetches */}
      <Suspense fallback={<PostGridSkeleton />}>
        <FeedLoader sort={sortType} />
      </Suspense>
    </div>
  );
}

async function FeedLoader({ sort }: { sort: 'latest' | 'hot' }) {
  const { posts, hasMore } = await getPosts({ sort });
  return <PostFeed initialPosts={posts} initialHasMore={hasMore} sort={sort} />;
}
