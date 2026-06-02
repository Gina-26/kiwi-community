import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getPosts } from '@/lib/actions';
import { CATEGORIES, getCategoryConfig } from '@/types';
import CategoryNav from '@/components/CategoryNav';
import PostFeed from '@/components/PostFeed';
import { PostGridSkeleton } from '@/components/PostCardSkeleton';
import type { Metadata } from 'next';

interface CategoryPageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryConfig(slug);
  return { title: `${cat.icon} ${cat.label} - Kiwi瓜田` };
}

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ slug: cat.id }));
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  if (!CATEGORIES.some((c) => c.id === slug)) notFound();
  const catConfig = getCategoryConfig(slug);

  return (
    <div style={{ paddingTop: 28, paddingBottom: 80 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
          <span style={{ fontSize: 26 }}>{catConfig.icon}</span>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: '#f0f0f5' }}>{catConfig.label}</h1>
        </div>
        <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.4)', margin: 0 }}>关于 {catConfig.label} 的所有讨论</p>
      </div>
      <div style={{ marginBottom: 18 }}><CategoryNav currentCategory={slug} /></div>
      <Suspense fallback={<PostGridSkeleton />}>
        <FeedLoader slug={slug} />
      </Suspense>
    </div>
  );
}

async function FeedLoader({ slug }: { slug: string }) {
  const { posts, hasMore } = await getPosts({ category: slug });
  return <PostFeed initialPosts={posts} initialHasMore={hasMore} category={slug} />;
}
