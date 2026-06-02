'use client';

import { TrendingUp, FileText } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

export interface ChartData {
  days7: Array<{ label: string; value: number }>;
  piePages: Array<{ name: string; value: number }>;
}

const PIE_COLORS = ['#a78bfa', '#7c3aed', '#34d399', '#06b6d4', '#f59e0b', '#f87171', '#ec4899', '#fb923c'];

const tooltipBox: React.CSSProperties = {
  background: 'rgba(15,12,41,0.96)',
  border: '1px solid rgba(167,139,250,0.3)',
  borderRadius: 10,
  padding: '8px 12px',
  fontSize: 12,
};

function LineTooltipContent({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={tooltipBox}>
      <p style={{ margin: '0 0 2px', color: 'rgba(240,240,245,0.45)' }}>{label}</p>
      <p style={{ margin: 0, color: '#a78bfa', fontWeight: 700 }}>{payload[0].value} 次访问</p>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PieTooltipContent({ active, payload }: { active?: boolean; payload?: any[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  const pct = ((d.payload?.percent ?? 0) * 100).toFixed(1);
  return (
    <div style={tooltipBox}>
      <p style={{ margin: '0 0 2px', color: 'rgba(240,240,245,0.7)', fontWeight: 600 }}>{d.name}</p>
      <p style={{ margin: 0, color: d.payload?.fill ?? '#a78bfa' }}>{d.value} 次 · {pct}%</p>
    </div>
  );
}

export default function AnalyticsCharts({ days7, piePages }: ChartData) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>

      {/* 7-day area/line chart */}
      <div className="glass-card" style={{ padding: '16px 18px' }}>
        <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: 'rgba(240,240,245,0.55)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <TrendingUp size={13} />近 7 天趋势
        </p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={days7} margin={{ top: 8, right: 6, bottom: 0, left: -22 }}>
            <defs>
              <linearGradient id="kiwiAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'rgba(240,240,245,0.38)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: 'rgba(240,240,245,0.38)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<LineTooltipContent />}
              cursor={{ stroke: 'rgba(167,139,250,0.2)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#a78bfa"
              strokeWidth={2.5}
              fill="url(#kiwiAreaGrad)"
              dot={{ fill: '#a78bfa', stroke: 'rgba(15,12,41,0.9)', strokeWidth: 1.5, r: 3.5 }}
              activeDot={{ fill: '#ffffff', stroke: '#a78bfa', strokeWidth: 2.5, r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Donut pie chart */}
      {piePages.length > 0 && (
        <div className="glass-card" style={{ padding: '16px 18px' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: 'rgba(240,240,245,0.55)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <FileText size={13} />页面访问占比
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* Fixed-size donut */}
            <div style={{ flexShrink: 0, width: 130, height: 130 }}>
              <ResponsiveContainer width={130} height={130}>
                <PieChart>
                  <Pie
                    data={piePages}
                    cx="50%" cy="50%"
                    innerRadius={35} outerRadius={58}
                    paddingAngle={2}
                    dataKey="value"
                    startAngle={90} endAngle={-270}
                  >
                    {piePages.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} fillOpacity={0.88} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }}>
              {piePages.slice(0, 6).map((p, i) => (
                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: PIE_COLORS[i % PIE_COLORS.length],
                    flexShrink: 0,
                    display: 'inline-block',
                  }} />
                  <span style={{
                    fontSize: 11, color: 'rgba(240,240,245,0.55)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
                  }}>
                    {p.name}
                  </span>
                  <span style={{ fontSize: 11, color: 'rgba(240,240,245,0.3)', flexShrink: 0 }}>
                    {p.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
