import { Suspense } from 'react';
import { Flame } from 'lucide-react';
import { getPosts } from '@/lib/actions';
import CategoryNav from '@/components/CategoryNav';
import PostFeed from '@/components/PostFeed';
import { PostGridSkeleton } from '@/components/PostCardSkeleton';

export const metadata = { title: '热门帖子 - Kiwi瓜田' };

export default function HotPage() {
  return (
    <div style={{ paddingTop: 28, paddingBottom: 80 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
          <Flame size={22} style={{ color: '#fb923c' }} />
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: '#f0f0f5' }}>热门帖子</h1>
        </div>
        <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.4)', margin: 0 }}>最受大家喜爱的帖子</p>
      </div>
      <div style={{ marginBottom: 18 }}><CategoryNav /></div>
      <Suspense fallback={<PostGridSkeleton />}>
        <FeedLoader />
      </Suspense>
    </div>
  );
}

async function FeedLoader() {
  const { posts, hasMore } = await getPosts({ sort: 'hot' });
  return <PostFeed initialPosts={posts} initialHasMore={hasMore} sort="hot" />;
}
