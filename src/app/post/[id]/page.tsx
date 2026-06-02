import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, MessageCircle, Clock, MapPin, Phone, Tag } from 'lucide-react';
import { getPostById, getComments, checkPostLiked } from '@/lib/actions';
import { getCategoryConfig } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import { getCatAccent } from '@/lib/category-colors';
import LikeButton from '@/components/LikeButton';
import CommentSection from '@/components/CommentSection';
import type { Metadata } from 'next';

interface PostPageProps { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) return { title: '帖子不存在 - Kiwi瓜田' };
  return { title: `${post.title} - Kiwi瓜田`, description: post.content?.slice(0, 160) ?? post.title };
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const [post, comments, isLiked] = await Promise.all([getPostById(id), getComments(id), checkPostLiked(id)]);
  if (!post) notFound();

  const catConfig = getCategoryConfig(post.category);
  const accent = getCatAccent(post.category);

  return (
    <div style={{ paddingTop: 28, paddingBottom: 80, maxWidth: 760, margin: '0 auto' }}>
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(240,240,245,0.45)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} />返回
      </Link>

      <article className="glass-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16, borderLeft: `4px solid ${accent}` }}>
        {post.image_url && (
          <div style={{ position: 'relative', height: 320, width: '100%' }}>
            <Image src={post.image_url} alt={post.title} fill style={{ objectFit: 'cover' }} priority />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(15,12,41,0.85))' }} />
          </div>
        )}

        <div style={{ padding: '26px 30px' }}>
          <div style={{ marginBottom: 14 }}>
            <Link href={`/category/${post.category}`} style={{ textDecoration: 'none' }}>
              <span className="tag-chip" style={{ border: `1px solid ${accent}50`, color: accent, background: `${accent}18` }}>
                {catConfig.icon} {catConfig.label}
              </span>
            </Link>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.3, marginBottom: 16, color: '#f0f0f5', letterSpacing: '-0.02em' }}>
            {post.title}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(240,240,245,0.5)' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#06b6d4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: 'white' }}>
                {post.author_name.slice(-1)}
              </span>
              {post.author_name}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'rgba(240,240,245,0.35)' }}>
              <Clock size={11} />{formatRelativeTime(post.created_at)}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'rgba(240,240,245,0.35)' }}>
              <MessageCircle size={11} />{post.comments_count} 条评论
            </span>
          </div>

          {post.content && (
            <div style={{ fontSize: 15, lineHeight: 1.85, color: 'rgba(240,240,245,0.85)', marginBottom: 24, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {post.content}
            </div>
          )}

          {post.category === 'find-friend' && post.extra_data && (
            <div style={{ padding: '16px 20px', borderRadius: 14, background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.2)', marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {post.extra_data.city && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={14} style={{ color: '#FFB800', flexShrink: 0 }} />
                  <span style={{ fontSize: 14, color: 'rgba(240,240,245,0.75)' }}><span style={{ color: 'rgba(240,240,245,0.4)', marginRight: 6 }}>所在城市</span>{post.extra_data.city}</span>
                </div>
              )}
              {(post.extra_data.interests ?? []).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <Tag size={14} style={{ color: '#FFB800', flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <span style={{ fontSize: 13, color: 'rgba(240,240,245,0.4)', marginRight: 8 }}>兴趣爱好</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                      {post.extra_data.interests!.map((i) => (
                        <span key={i} className="tag-chip" style={{ background: 'rgba(255,184,0,0.15)', border: '1px solid rgba(255,184,0,0.3)', color: '#FFB800' }}>{i}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {post.extra_data.contact && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={14} style={{ color: '#FFB800', flexShrink: 0 }} />
                  <span style={{ fontSize: 14, color: 'rgba(240,240,245,0.75)' }}><span style={{ color: 'rgba(240,240,245,0.4)', marginRight: 6 }}>联系方式</span>{post.extra_data.contact}</span>
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <LikeButton postId={post.id} initialCount={post.likes_count} initialLiked={isLiked} />
          </div>
        </div>
      </article>

      <div className="glass-card" style={{ padding: '26px 30px' }}>
        <CommentSection postId={post.id} initialComments={comments} />
      </div>
    </div>
  );
}
