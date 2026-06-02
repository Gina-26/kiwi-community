import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CreatePostForm from '@/components/CreatePostForm';

export const metadata = { title: '发帖 - Kiwi瓜田' };

export default function NewPostPage() {
  return (
    <div style={{ paddingTop: 28, paddingBottom: 80, maxWidth: 680, margin: '0 auto' }}>
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(240,240,245,0.45)', textDecoration: 'none', marginBottom: 24 }}>
        <ArrowLeft size={14} />返回首页
      </Link>
      <div className="glass-card" style={{ padding: '28px 28px' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 5px', color: '#f0f0f5' }}>🌱 发帖</h1>
          <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.4)', margin: 0 }}>匿名发布，自动分配昵称，请保持友善</p>
        </div>
        <CreatePostForm />
      </div>
    </div>
  );
}
