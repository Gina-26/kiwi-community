'use client';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Flag, X } from 'lucide-react';
import { submitReport } from '@/lib/actions';

const REASONS = [
  { value: '违规内容' as const, icon: '🚫', desc: '色情、暴力、政治敏感等' },
  { value: '广告spam' as const, icon: '📢', desc: '垃圾广告、恶意引流' },
  { value: '其他'     as const, icon: '❓', desc: '其他违规行为' },
];

type Reason = typeof REASONS[number]['value'];

export default function ReportButton({ postId }: { postId: string }) {
  const [open, setOpen]       = useState(false);
  const [selected, setSelected] = useState<Reason | null>(null);
  const [status, setStatus]   = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  function openModal(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
    setSelected(null);
    setStatus('idle');
  }

  function closeModal(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    setOpen(false);
  }

  async function handleSubmit(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!selected) return;
    setStatus('loading');
    try {
      await submitReport(postId, selected);
      setStatus('done');
      setTimeout(() => setOpen(false), 1600);
    } catch {
      setStatus('error');
    }
  }

  const modal = open && typeof document !== 'undefined' && createPortal(
    <div
      onClick={closeModal}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(5px)',
        WebkitBackdropFilter: 'blur(5px)',
        zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
        animation: 'reportFadeIn 0.18s ease',
      }}
    >
      <style>{`@keyframes reportFadeIn { from { opacity:0 } to { opacity:1 } }`}</style>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'rgba(20,16,44,0.99)',
          border: '1px solid rgba(167,139,250,0.25)',
          borderRadius: 20,
          padding: '24px 22px 20px',
          width: '100%', maxWidth: 360,
          boxShadow: '0 24px 72px rgba(0,0,0,0.75)',
          animation: 'reportSlideUp 0.22s cubic-bezier(.21,1.02,.73,1)',
        }}
      >
        <style>{`@keyframes reportSlideUp { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:none } }`}</style>

        {status === 'done' ? (
          <div style={{ textAlign: 'center', padding: '14px 0' }}>
            <p style={{ fontSize: 36, margin: '0 0 10px' }}>✅</p>
            <p style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5', margin: 0 }}>举报已提交</p>
            <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.45)', marginTop: 5 }}>感谢你帮助维护社区环境</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Flag size={15} style={{ color: '#f87171' }} />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f5' }}>举报帖子</span>
              </div>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', color: 'rgba(240,240,245,0.4)', cursor: 'pointer', padding: 2, display: 'flex' }}>
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 13, color: 'rgba(240,240,245,0.45)', margin: '0 0 14px' }}>请选择举报原因：</p>

            {/* Reason options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              {REASONS.map(r => (
                <button
                  key={r.value}
                  onClick={e => { e.stopPropagation(); setSelected(r.value); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 13px', borderRadius: 12,
                    border: selected === r.value
                      ? '1px solid rgba(167,139,250,0.55)'
                      : '1px solid rgba(255,255,255,0.08)',
                    background: selected === r.value
                      ? 'rgba(167,139,250,0.11)'
                      : 'rgba(255,255,255,0.03)',
                    cursor: 'pointer', textAlign: 'left',
                    transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{r.icon}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: selected === r.value ? '#a78bfa' : '#f0f0f5' }}>
                      {r.value}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: 'rgba(240,240,245,0.38)' }}>{r.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={closeModal}
                style={{
                  flex: 1, padding: '10px 0', borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(240,240,245,0.55)', fontSize: 13,
                  cursor: 'pointer', fontWeight: 500,
                }}
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!selected || status === 'loading'}
                style={{
                  flex: 1, padding: '10px 0', borderRadius: 10, border: 'none',
                  background: selected ? 'linear-gradient(135deg,#ef4444,#b91c1c)' : 'rgba(255,255,255,0.06)',
                  color: selected ? '#fff' : 'rgba(240,240,245,0.28)',
                  fontSize: 13, cursor: selected ? 'pointer' : 'default',
                  fontWeight: 600, transition: 'all 0.2s',
                  opacity: status === 'loading' ? 0.7 : 1,
                }}
              >
                {status === 'loading' ? '提交中…' : '提交举报'}
              </button>
            </div>

            {status === 'error' && (
              <p style={{ textAlign: 'center', fontSize: 12, color: '#f87171', marginTop: 10, marginBottom: 0 }}>
                提交失败，请重试
              </p>
            )}
          </>
        )}
      </div>
    </div>,
    document.body
  );

  return (
    <>
      <button
        onClick={openModal}
        title="举报此帖"
        style={{
          position: 'absolute', top: 9, right: 9,
          background: 'transparent', border: 'none',
          color: 'rgba(240,240,245,0.22)',
          cursor: 'pointer', padding: 5, borderRadius: 7,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'color 0.18s, background 0.18s',
          zIndex: 2,
        }}
        onMouseEnter={e => {
          const btn = e.currentTarget;
          btn.style.color = '#f87171';
          btn.style.background = 'rgba(239,68,68,0.13)';
        }}
        onMouseLeave={e => {
          const btn = e.currentTarget;
          btn.style.color = 'rgba(240,240,245,0.22)';
          btn.style.background = 'transparent';
        }}
      >
        <Flag size={12} />
      </button>
      {modal}
    </>
  );
}
