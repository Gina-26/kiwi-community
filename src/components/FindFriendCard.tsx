import Link from 'next/link';
import { Clock, MapPin, Phone } from 'lucide-react';
import type { PublicPost } from '@/types';
import { formatRelativeTime, truncateText } from '@/lib/utils';
import { getCatAccent } from '@/lib/category-colors';

interface FindFriendCardProps {
  post: PublicPost;
  style?: React.CSSProperties;
}

export default function FindFriendCard({ post, style }: FindFriendCardProps) {
  const accent = getCatAccent('find-friend');
  const interests = post.extra_data?.interests ?? [];
  const city = post.extra_data?.city;
  const contact = post.extra_data?.contact;

  return (
    <Link href={`/post/${post.id}`} style={{ textDecoration: 'none', display: 'block', height: '100%', ...style }}>
      <article
        className="glass-card card-hoverable"
        style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 11, height: '100%', borderLeft: `3px solid ${accent}` }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ flexShrink: 0, width: 40, height: 40, borderRadius: '50%', background: `linear-gradient(135deg, ${accent}, #ec4899)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: 'white' }}>
            {post.author_name.slice(-1)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(240,240,245,0.75)', marginBottom: 2 }}>{post.author_name}</div>
            {city && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'rgba(240,240,245,0.4)' }}>
                <MapPin size={9} />{city}
              </div>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.3)', display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
            <Clock size={9} />{formatRelativeTime(post.created_at)}
          </span>
        </div>

        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5', margin: 0, lineHeight: 1.4, letterSpacing: '-0.01em' }}>
          {truncateText(post.title, 55)}
        </h2>

        {post.content && (
          <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.55)', lineHeight: 1.65, margin: 0, flex: 1 }}>
            {truncateText(post.content, 70)}
          </p>
        )}

        {interests.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {interests.slice(0, 4).map((i) => (
              <span key={i} className="tag-chip" style={{ border: `1px solid ${accent}50`, color: accent, background: `${accent}15` }}>{i}</span>
            ))}
            {interests.length > 4 && <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.35)', padding: '3px 0' }}>+{interests.length - 4}</span>}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {contact ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'rgba(240,240,245,0.45)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', padding: '3px 10px', borderRadius: 20 }}>
              <Phone size={9} />点击查看联系方式
            </span>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'rgba(240,240,245,0.35)' }}>
            <span>♥ {post.likes_count}</span>
            <span>◎ {post.comments_count}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
