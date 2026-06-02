'use client';

export function PostCardSkeleton() {
  return (
    <div
      className="glass-card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '3px solid rgba(167,139,250,0.15)',
        minHeight: 200,
      }}
    >
      <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {/* Category chip */}
        <div className="skeleton" style={{ width: 72, height: 22, borderRadius: 20 }} />

        {/* Title — two lines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="skeleton" style={{ width: '85%', height: 15, borderRadius: 5 }} />
          <div className="skeleton" style={{ width: '60%', height: 15, borderRadius: 5 }} />
        </div>

        {/* Excerpt — two lines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 2 }}>
          <div className="skeleton" style={{ width: '100%', height: 13, borderRadius: 4 }} />
          <div className="skeleton" style={{ width: '78%',  height: 13, borderRadius: 4 }} />
        </div>

        <div style={{ flex: 1, minHeight: 12 }} />

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.07)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className="skeleton" style={{ width: 18, height: 18, borderRadius: '50%' }} />
            <div className="skeleton" style={{ width: 56, height: 11, borderRadius: 4 }} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="skeleton" style={{ width: 24, height: 11, borderRadius: 4 }} />
            <div className="skeleton" style={{ width: 24, height: 11, borderRadius: 4 }} />
            <div className="skeleton" style={{ width: 32, height: 11, borderRadius: 4 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  );
}
