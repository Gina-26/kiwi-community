import Link from 'next/link';
import Image from 'next/image';
import { Heart, MessageCircle, Clock } from 'lucide-react';
import { type PublicPost, getCategoryConfig } from '@/types';
import { formatRelativeTime, truncateText } from '@/lib/utils';
import { getCatAccent } from '@/lib/category-colors';
import ReportButton from './ReportButton';

interface PostCardProps {
  post: PublicPost;
  style?: React.CSSProperties;
}

export default function PostCard({ post, style }: PostCardProps) {
  const catConfig = getCategoryConfig(post.category);
  const accent = getCatAccent(post.category);

  return (
    <article
      className="glass-card card-hoverable"
      style={{
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: `3px solid ${accent}`,
        ...style,
      }}
    >
      {/* Clickable body */}
      <Link
        href={`/post/${post.id}`}
        style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', flex: 1, color: 'inherit' }}
      >
        {post.image_url && (
          <div style={{ position: 'relative', height: 168, flexShrink: 0 }}>
            <Image
              src={post.image_url} alt={post.title} fill
              style={{ objectFit: 'cover' }}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(15,12,41,0.7))' }} />
          </div>
        )}

        <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
          {/* Category */}
          <span className="tag-chip" style={{ border: `1px solid ${accent}40`, color: accent, background: `${accent}18`, width: 'fit-content' }}>
            {catConfig.icon} {catConfig.label}
          </span>

          {/* Title — leave right-side room for the report button */}
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5', lineHeight: 1.4, margin: 0, letterSpacing: '-0.01em', paddingRight: 22 }}>
            {truncateText(post.title, 60)}
          </h2>

          {/* Excerpt */}
          {post.content && (
            <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.55)', lineHeight: 1.65, margin: 0, flex: 1 }}>
              {truncateText(post.content, 80)}
            </p>
          )}

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <span style={{ fontSize: 12, color: 'rgba(240,240,245,0.45)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#06b6d4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: 'white', flexShrink: 0 }}>
                {post.author_name.slice(-1)}
              </span>
              {post.author_name}
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: 'rgba(240,240,245,0.35)' }}><Heart size={11} />{post.likes_count}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: 'rgba(240,240,245,0.35)' }}><MessageCircle size={11} />{post.comments_count}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'rgba(240,240,245,0.28)' }}><Clock size={10} />{formatRelativeTime(post.created_at)}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Report button — outside Link so clicks don't navigate */}
      <ReportButton postId={post.id} />
    </article>
  );
}
