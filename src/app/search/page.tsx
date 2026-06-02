import { Search } from 'lucide-react';
import { searchPosts } from '@/lib/actions';
import PostCard from '@/components/PostCard';

interface SearchPageProps { searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  return { title: q ? `搜索"${q}" - Kiwi瓜田` : '搜索 - Kiwi瓜田' };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = '' } = await searchParams;
  const posts = q ? await searchPosts(q) : [];

  return (
    <div style={{ paddingTop: 28, paddingBottom: 80 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
          <Search size={20} style={{ color: '#a78bfa' }} />
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: '#f0f0f5' }}>{q ? `搜索：${q}` : '搜索'}</h1>
        </div>
        {q && <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.4)', margin: 0 }}>找到 {posts.length} 条结果</p>}
      </div>

      {!q && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(240,240,245,0.3)' }}>
          <Search size={38} style={{ marginBottom: 10, opacity: 0.35 }} />
          <p style={{ fontSize: 14 }}>在顶部搜索框输入关键词</p>
        </div>
      )}

      {q && posts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: 26, marginBottom: 8 }}>🔍</p>
          <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.4)' }}>没有找到相关帖子</p>
        </div>
      )}

      {posts.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}
    </div>
  );
}
