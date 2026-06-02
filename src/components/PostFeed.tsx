'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getPosts } from '@/lib/actions';
import PostCard from './PostCard';
import RevealOnScroll from './RevealOnScroll';
import { PostCardSkeleton } from './PostCardSkeleton';
import type { PublicPost } from '@/types';

interface PostFeedProps {
  initialPosts: PublicPost[];
  initialHasMore: boolean;
  category?: string;
  sort?: 'latest' | 'hot';
}

const GRID: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: 16,
};

export default function PostFeed({ initialPosts, initialHasMore, category, sort = 'latest' }: PostFeedProps) {
  const [posts, setPosts] = useState<PublicPost[]>(initialPosts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const { posts: newPosts, hasMore: more } = await getPosts({ page, category, sort });
      setPosts((prev) => [...prev, ...newPosts]);
      setPage((p) => p + 1);
      setHasMore(more);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, category, sort]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) loadMore(); },
      { threshold: 0.1 }
    );
    const current = loaderRef.current;
    if (current) observer.observe(current);
    return () => { if (current) observer.unobserve(current); };
  }, [loadMore]);

  if (posts.length === 0 && !loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(240,240,245,0.4)' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
        <p style={{ fontSize: 15 }}>还没有帖子，来发第一帖吧！</p>
      </div>
    );
  }

  return (
    <div>
      {/* Existing posts */}
      <div style={GRID}>
        {posts.map((post, i) => (
          <RevealOnScroll key={post.id} delay={Math.min((i % 6) * 60, 300)}>
            <PostCard post={post} />
          </RevealOnScroll>
        ))}
      </div>

      {/* Skeleton placeholders while fetching next page */}
      {loading && (
        <div style={{ ...GRID, marginTop: 16 }}>
          <PostCardSkeleton />
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {/* IntersectionObserver sentinel + spinner + end marker */}
      <div
        ref={loaderRef}
        style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 4 }}
      >
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(240,240,245,0.45)' }}>
            <span style={{
              width: 18, height: 18,
              border: '2.5px solid rgba(167,139,250,0.22)',
              borderTopColor: '#a78bfa',
              borderRadius: '50%',
              animation: 'spin 0.75s linear infinite',
              display: 'inline-block',
            }} />
            <span style={{ fontSize: 13 }}>加载更多…</span>
          </div>
        )}
        {!hasMore && posts.length > 0 && (
          <p style={{ fontSize: 12, color: 'rgba(240,240,245,0.25)' }}>— 已经到底了 —</p>
        )}
      </div>
    </div>
  );
}
