'use client';

import { useState, useTransition, useRef } from 'react';
import { MessageCircle, Send, Heart } from 'lucide-react';
import { createComment } from '@/lib/actions';
import { formatRelativeTime } from '@/lib/utils';
import { useToast } from './ToastProvider';
import type { Comment } from '@/types';

export default function CommentSection({ postId, initialComments }: { postId: string; initialComments: Comment[] }) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const showToast = useToast();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    const formData = new FormData();
    formData.append('post_id', postId);
    formData.append('content', content);

    startTransition(async () => {
      const result = await createComment(formData);
      if (result.success) {
        setContent('');
        setError('');
        showToast('💬 评论发送成功');
        window.location.reload();
      } else {
        setError(result.error ?? '评论失败');
      }
    });
  }

  return (
    <section>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <MessageCircle size={18} style={{ color: '#a78bfa' }} />
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: '#f0f0f5' }}>
          评论 <span style={{ color: 'rgba(240,240,245,0.35)', fontSize: 14, fontWeight: 400 }}>({comments.length})</span>
        </h2>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, overflow: 'hidden' }}>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="友善发言，匿名但不匿责 🌱"
            rows={3}
            style={{ width: '100%', padding: '14px 16px', background: 'transparent', border: 'none', outline: 'none', color: '#f0f0f5', fontSize: 14, lineHeight: 1.65, resize: 'none', fontFamily: 'inherit' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {error
              ? <span style={{ fontSize: 12, color: '#f43f5e' }}>{error}</span>
              : <span style={{ fontSize: 12, color: 'rgba(240,240,245,0.3)' }}>匿名发言</span>
            }
            <button type="submit" disabled={isPending || !content.trim()} className="btn-gradient"
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 16px', fontSize: 13, opacity: isPending || !content.trim() ? 0.45 : 1 }}>
              <Send size={12} />{isPending ? '发送中...' : '发送'}
            </button>
          </div>
        </div>
      </form>

      {/* List */}
      {comments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '36px 0', color: 'rgba(240,240,245,0.3)' }}>
          <p style={{ fontSize: 14 }}>还没有评论，来说第一句话吧！</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {comments.map((comment) => (
            <div key={comment.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '13px 16px' }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flexShrink: 0, width: 26, height: 26, borderRadius: '50%', background: 'rgba(167,139,250,0.2)', border: '1px solid rgba(167,139,250,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#a78bfa' }}>
                  {comment.floor_number}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(240,240,245,0.6)' }}>{comment.author_name}</span>
                    <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.28)' }}>{formatRelativeTime(comment.created_at)}</span>
                  </div>
                  <p style={{ fontSize: 14, color: 'rgba(240,240,245,0.85)', lineHeight: 1.65, margin: 0, wordBreak: 'break-word' }}>{comment.content}</p>
                  {comment.likes_count > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 7, fontSize: 12, color: 'rgba(240,240,245,0.3)' }}>
                      <Heart size={11} />{comment.likes_count}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
