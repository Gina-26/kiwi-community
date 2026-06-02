import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import FindFriendForm from '@/components/FindFriendForm';

export const metadata = { title: '发布找友帖 - Kiwi瓜田' };

export default function NewFindFriendPage() {
  return (
    <div style={{ paddingTop: 28, paddingBottom: 80, maxWidth: 680, margin: '0 auto' }}>
      <Link href="/find-friend" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(240,240,245,0.45)', textDecoration: 'none', marginBottom: 24 }}>
        <ArrowLeft size={14} />返回找共友
      </Link>
      <div className="glass-card" style={{ padding: '28px 28px' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 5px', color: '#f0f0f5' }}>🤝 发布找友帖</h1>
          <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.4)', margin: 0 }}>匿名发布 · 填写兴趣爱好和城市，找到志同道合的朋友</p>
        </div>
        <FindFriendForm />
      </div>
    </div>
  );
}
