'use client';

import { useState, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Loader2, Plus, X } from 'lucide-react';
import { createPost } from '@/lib/actions';
import { getCatAccent } from '@/lib/category-colors';

const NZ_CITIES = ['奥克兰', '惠灵顿', '基督城', '汉密尔顿', '但尼丁', '陶朗加', '纳皮尔', '新普利茅斯', '帕默斯顿北', '尼尔森'];
const INTEREST_SUGGESTIONS = ['打球', '健身', '爬山', '骑行', '游泳', '摄影', '绘画', '音乐', '跳舞', '烘焙', '游戏', '电影', '追剧', '读书', '咖啡', '美食探店', '旅行', '语言交换', '编程', '创业'];
const accent = getCatAccent('find-friend');

export default function FindFriendForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  function addInterest(val: string) {
    const v = val.trim();
    if (v && !interests.includes(v) && interests.length < 10) setInterests((p) => [...p, v]);
    setInterestInput('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    const title = (formData.get('title') as string)?.trim();
    if (!title) { setError('请填写标题'); return; }
    if (interests.length === 0) { setError('至少添加一个兴趣爱好'); return; }
    formData.set('category', 'find-friend');
    formData.set('interests', interests.join('，'));
    formData.set('city', selectedCity);
    setError('');
    startTransition(async () => {
      try { await createPost(formData); }
      catch (err: unknown) {
        if (err instanceof Error && !err.message.includes('NEXT_REDIRECT')) setError(err.message || '发布失败，请重试');
      }
    });
  }

  const lbl = (t: string, req?: boolean, sub?: string) => (
    <label style={{ display: 'block', fontSize: 13, color: 'rgba(240,240,245,0.6)', marginBottom: 8, fontWeight: 500 }}>
      {t}{req && <span style={{ color: '#f43f5e', marginLeft: 3 }}>*</span>}
      {sub && <span style={{ color: 'rgba(240,240,245,0.3)', marginLeft: 6, fontWeight: 400 }}>{sub}</span>}
    </label>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          {lbl('标题', true)}
          <input type="text" name="title" placeholder="例：找奥克兰爬山搭子" maxLength={80}
            className="input-dark" style={{ width: '100%', padding: '12px 14px', fontSize: 15 }} />
        </div>

        <div>
          {lbl('自我介绍 / 寻找说明')}
          <textarea name="content" placeholder="简单介绍自己，想找什么样的朋友…" rows={4} className="input-dark"
            style={{ width: '100%', padding: '12px 14px', fontSize: 14, lineHeight: 1.7, resize: 'vertical', fontFamily: 'inherit' }} />
        </div>

        <div>
          {lbl('所在城市')}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {NZ_CITIES.map((city) => {
              const sel = selectedCity === city;
              return (
                <button key={city} type="button" onClick={() => setSelectedCity(sel ? '' : city)}
                  style={{ padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s', background: sel ? `${accent}22` : 'rgba(255,255,255,0.06)', border: sel ? `1px solid ${accent}55` : '1px solid rgba(255,255,255,0.1)', color: sel ? accent : 'rgba(240,240,245,0.6)' }}>
                  {city}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {lbl('兴趣爱好', true, '最多10个')}
          {interests.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {interests.map((i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px 3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: `${accent}22`, border: `1px solid ${accent}55`, color: accent }}>
                  {i}
                  <button type="button" onClick={() => setInterests((p) => p.filter((x) => x !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: accent, padding: 0, display: 'flex' }}><X size={12} /></button>
                </span>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 7, marginBottom: 9 }}>
            <input type="text" value={interestInput} onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addInterest(interestInput); } }}
              placeholder="输入兴趣后按 Enter 添加" className="input-dark" style={{ flex: 1, padding: '8px 13px', fontSize: 13 }} maxLength={12} />
            <button type="button" onClick={() => addInterest(interestInput)}
              style={{ padding: '8px 14px', borderRadius: 10, border: `1px solid ${accent}44`, background: `${accent}14`, color: accent, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3, fontSize: 13, transition: 'all 0.2s' }}>
              <Plus size={14} />添加
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {INTEREST_SUGGESTIONS.filter((s) => !interests.includes(s)).slice(0, 12).map((s) => (
              <button key={s} type="button" onClick={() => addInterest(s)}
                style={{ padding: '3px 11px', borderRadius: 20, fontSize: 12, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(240,240,245,0.5)', transition: 'all 0.15s' }}>
                + {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          {lbl('联系方式', false, '微信 / Instagram / 其他')}
          <input type="text" name="contact" placeholder="例：微信 kiwi123 / Instagram @kiwi"
            className="input-dark" style={{ width: '100%', padding: '12px 14px', fontSize: 14 }} />
          <p style={{ fontSize: 11, color: 'rgba(240,240,245,0.3)', margin: '6px 0 0' }}>联系方式只在帖子详情页显示，请自行评估隐私风险</p>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e', fontSize: 13 }}>{error}</div>
        )}

        <div style={{ display: 'flex', gap: 9, justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => router.back()}
            style={{ padding: '10px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: 'rgba(240,240,245,0.6)', cursor: 'pointer', fontSize: 14 }}>
            取消
          </button>
          <button type="submit" disabled={isPending} className="btn-gradient"
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 26px', fontSize: 14, opacity: isPending ? 0.65 : 1 }}>
            {isPending ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />发布中...</> : <><Send size={14} />发布</>}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}
