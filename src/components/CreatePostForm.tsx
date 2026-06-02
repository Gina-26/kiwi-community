'use client';

import { useState, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, X, Send, Loader2 } from 'lucide-react';
import { createPost } from '@/lib/actions';
import { CATEGORIES } from '@/types';
import { getCatAccent } from '@/lib/category-colors';

export default function CreatePostForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('图片大小不能超过 5MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    setError('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    const title = (formData.get('title') as string)?.trim();
    const category = formData.get('category') as string;
    if (!title) { setError('请输入标题'); return; }
    if (!category) { setError('请选择分类'); return; }
    setError('');
    startTransition(async () => {
      try { await createPost(formData); }
      catch (err: unknown) {
        if (err instanceof Error && !err.message.includes('NEXT_REDIRECT')) setError(err.message || '发帖失败，请重试');
      }
    });
  }

  const lbl = (t: string, req?: boolean) => (
    <label style={{ display: 'block', fontSize: 13, color: 'rgba(240,240,245,0.6)', marginBottom: 8, fontWeight: 500 }}>
      {t}{req && <span style={{ color: '#f43f5e', marginLeft: 3 }}>*</span>}
    </label>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          {lbl('标题', true)}
          <input type="text" name="title" placeholder="起个吸引人的标题..." maxLength={100}
            className="input-dark" style={{ width: '100%', padding: '12px 14px', fontSize: 15 }} />
        </div>

        <div>
          {lbl('分类', true)}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {CATEGORIES.map((cat) => {
              const sel = selectedCategory === cat.id;
              const accent = getCatAccent(cat.id);
              return (
                <label key={cat.id} style={{
                  display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 20,
                  cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
                  background: sel ? `${accent}22` : 'rgba(255,255,255,0.05)',
                  border: sel ? `1px solid ${accent}66` : '1px solid rgba(255,255,255,0.1)',
                  color: sel ? accent : 'rgba(240,240,245,0.6)',
                }}>
                  <input type="radio" name="category" value={cat.id} style={{ display: 'none' }} onChange={() => setSelectedCategory(cat.id)} />
                  {cat.icon} {cat.label}
                </label>
              );
            })}
          </div>
        </div>

        <div>
          {lbl('正文')}
          <textarea name="content" placeholder="说说你的故事... (可选)" rows={6} className="input-dark"
            style={{ width: '100%', padding: '12px 14px', fontSize: 14, lineHeight: 1.7, resize: 'vertical', fontFamily: 'inherit' }} />
        </div>

        <div>
          {lbl('图片 (可选，最大 5MB)')}
          {imagePreview ? (
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagePreview} alt="预览" style={{ maxWidth: '100%', maxHeight: 280, borderRadius: 12, objectFit: 'cover', display: 'block' }} />
              <button type="button" onClick={() => { setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                style={{ position: 'absolute', top: 7, right: 7, width: 26, height: 26, borderRadius: '50%', background: 'rgba(0,0,0,0.65)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={13} />
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => fileInputRef.current?.click()}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, width: '100%', padding: '26px 20px', borderRadius: 12, border: '1.5px dashed rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.03)', color: 'rgba(240,240,245,0.38)', cursor: 'pointer', transition: 'all 0.2s', fontSize: 13 }}>
              <ImagePlus size={26} /><span>点击上传图片</span>
            </button>
          )}
          <input ref={fileInputRef} type="file" name="image" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
        </div>

        {error && (
          <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e', fontSize: 13 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 9, justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => router.back()}
            style={{ padding: '10px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: 'rgba(240,240,245,0.6)', cursor: 'pointer', fontSize: 14, transition: 'all 0.2s' }}>
            取消
          </button>
          <button type="submit" disabled={isPending} className="btn-gradient"
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 26px', fontSize: 14, opacity: isPending ? 0.65 : 1 }}>
            {isPending ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />发布中...</> : <><Send size={14} />发布帖子</>}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}
