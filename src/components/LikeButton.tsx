'use client';

import { useState, useTransition } from 'react';
import { Heart } from 'lucide-react';
import { togglePostLike } from '@/lib/actions';
import { useToast } from './ToastProvider';

export default function LikeButton({ postId, initialCount, initialLiked }: {
  postId: string; initialCount: number; initialLiked: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();
  const [bouncing, setBouncing] = useState(false);
  const showToast = useToast();

  function handleClick() {
    if (isPending) return;
    setBouncing(true);
    setTimeout(() => setBouncing(false), 450);

    const newLiked = !liked;
    setLiked(newLiked);
    setCount((c) => (newLiked ? c + 1 : Math.max(0, c - 1)));

    startTransition(async () => {
      try {
        const result = await togglePostLike(postId);
        setLiked(result.liked);
        setCount(result.count);
        showToast(result.liked ? '❤️ 已点赞' : '已取消点赞');
      } catch {
        setLiked(!newLiked);
        setCount((c) => (newLiked ? Math.max(0, c - 1) : c + 1));
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      style={{
        display: 'flex', alignItems: 'center', gap: 7,
        padding: '8px 18px', borderRadius: 12,
        border: '1px solid',
        borderColor: liked ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.12)',
        background: liked ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.06)',
        color: liked ? '#f43f5e' : 'rgba(240,240,245,0.6)',
        cursor: isPending ? 'default' : 'pointer',
        transition: 'all 0.2s',
        fontSize: 14, fontWeight: 600,
      }}
    >
      <Heart
        size={17}
        fill={liked ? '#f43f5e' : 'none'}
        className={bouncing ? 'like-bounce' : ''}
        style={{ transition: 'fill 0.2s' }}
      />
      <span>{count}</span>
    </button>
  );
}
