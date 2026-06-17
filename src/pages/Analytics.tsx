import { useState, useEffect, useCallback } from 'react';
import { BarChart2, RefreshCw, Unlink, Link, AlertTriangle, Globe, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { useAuth } from '../store/AuthContext';
import { useGA4, generateDemoTimeline, generateDemoTotals, DEMO_SOURCES, DEMO_PAGES, DEMO_COUNTRIES, DEMO_DEVICES } from '../hooks/useGA4';
import { GASettings } from '../types';

function loadSettings(): GASettings {
  try { const s = localStorage.getItem('ga_settings'); return s ? JSON.parse(s) : { oauthClientId: '', demoMode: false }; }
  catch { return { oauthClientId: '', demoMode: false }; }
}

const RANGES = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
];

export default function Analytics() {
  const { clients } = useCRM();
  const { user }    = useAuth();
  const cfg         = loadSettings();
  const ga4         = useGA4();

  const activeClients = clients.filter(c => c.status === 'ativo');
  const defaultClient = user?.role === 'client'
    ? activeClients.find(c => c.id === user.clienteId) ?? activeClients[0]
    : activeClients[0];

  const [selClient, setSelClient] = useState(defaultClient);
  const [rangeDays, setRangeDays] = useState(30);
  const [demoData,  setDemoData]  = useState<ReturnType<typeof generateDemoTimeline> | null>(null);
  const [realData,  setRealData]  = useState<{ timeline: ReturnType<typeof generateDemoTimeline>; totals: ReturnType<typeof generateDemoTotals> } | null>(null);

  const isDemoMode = cfg.demoMode;
  const hasProperty = !!selClient?.ga4PropertyId;

  // Load demo data when needed
  useEffect(() => {
    if (isDemoMode && selClient) {
      setDemoData(generateDemoTimeline(rangeDays, selClient.id));
    }
  }, [isDemoMode, selClient, rangeDays]);

  // Fetch real GA4 data
  const fetchGA4 = useCallback(async () => {
    if (!selClient?.ga4PropertyId || !ga4.token) return;
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - rangeDays);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);

    const [timelineRes] = await Promise.all([
      ga4.runReport(selClient.ga4PropertyId, {
        dateRanges: [{ startDate: fmt(start), endDate: fmt(today) }],
        dimensions: [{ name: 'date' }],
        metrics: [{ name: 'sessions' }, { name: 'totalUsers' }, { name: 'screenPageViews' }],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      }),
    ]);

    if (timelineRes.rows) {
      const timeline = timelineRes.rows.map(r => ({
        date: r.dimensionValues[0].value,
        sessions: +r.metricValues[0].value,
        users: +r.metricValues[1].value,
        pageviews: +r.metricValues[2].value,
      }));
      const totals = generateDemoTotals(timeline);
      setRealData({ timeline, totals });
    }
  }, [selClient, ga4, rangeDays]);

  useEffect(() => { if (ga4.token && hasProperty && !isDemoMode) { fetchGA4(); } }, [ga4.token, hasProperty, isDemoMode, rangeDays]);

  const timeline = isDemoMode ? demoData : realData?.timeline ?? null;
  const totals   = isDemoMode ? (demoData ? generateDemoTotals(demoData) : null) : realData?.totals ?? null;
  const sources  = isDemoMode ? DEMO_SOURCES : null;
  const pages    = isDemoMode ? DEMO_PAGES : null;
  const countries = isDemoMode ? DEMO_COUNTRIES : null;
  const devices  = isDemoMode ? DEMO_DEVICES : null;

  const isConnected = isDemoMode || !!ga4.token;
  const canShow     = isConnected && !!timeline;

  return (
    <div style={{ padding: '28px 32px', minHeight: '100%' }} className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#E6E9F2', margin: 0, letterSpacing: '-0.03em' }}>Analytics</h1>
          <p style={{ fontSize: 13, color: '#4E566B', margin: '4px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            {isDemoMode ? <span style={{ color: '#C4952A', fontWeight: 600 }}>Demo Mode</span> : 'Google Analytics 4'}
            {selClient && <> · {selClient.website}</>}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Client selector (admin only) */}
          {user?.role === 'admin' && (
            <select className="crm-input" style={{ width: 200 }} value={selClient?.id ?? ''} onChange={e => setSelClient(activeClients.find(c => c.id === e.target.value) ?? activeClients[0])}>
              {activeClients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          )}
          {/* Date range */}
          <div style={{ display: 'flex', background: '#131620', border: '1px solid #1A1E2E', borderRadius: 9, overflow: 'hidden' }}>
            {RANGES.map(r => (
              <button key={r.label} onClick={() => setRangeDays(r.days)}
                style={{ padding: '7px 14px', border: 'none', background: rangeDays === r.days ? '#C4952A' : 'transparent', color: rangeDays === r.days ? '#0D0F17' : '#8B93AA', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'all 0.12s' }}>
                {r.label}
              </button>
            ))}
          </div>
          {/* Connect / disconnect */}
          {!isDemoMode && (
            ga4.token
              ? <GhostBtn onClick={ga4.disconnect} icon={<Unlink size={13} />}>Disconnect GA4</GhostBtn>
              : <GoldBtn onClick={() => cfg.oauthClientId ? ga4.connect(cfg.oauthClientId) : undefined} icon={<Link size={13} />}
                  disabled={!cfg.oauthClientId}>
                  Connect Google Analytics
                </GoldBtn>
          )}
          {ga4.token && !isDemoMode && (
            <button onClick={fetchGA4} disabled={ga4.loading}
              style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#131620', border: '1px solid #1A1E2E', borderRadius: 8, cursor: 'pointer', color: '#8B93AA' }}>
              <RefreshCw size={14} style={{ animation: ga4.loading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          )}
        </div>
      </div>

      {/* Setup prompts */}
      {!isDemoMode && !cfg.oauthClientId && <SetupBanner text="No OAuth Client ID configured." link="Go to Settings to set up Google Analytics integration, or enable Demo Mode to preview with mock data." />}
      {!isDemoMode && cfg.oauthClientId && !ga4.token && !hasProperty && <SetupBanner text="No GA4 Property ID for this client." link="Go to Settings and add the GA4 Property ID for this client." warning />}
      {!isDemoMode && cfg.oauthClientId && !ga4.token && <ConnectPrompt onConnect={() => ga4.connect(cfg.oauthClientId)} />}
      {ga4.error && <ErrorBanner msg={ga4.error} onDismiss={() => ga4.setError(null)} />}

      {canShow && totals && (
        <>
          {/* Metric cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12, marginBottom: 20 }}>
            <MetricCard label="Sessions"     value={totals.sessions.toLocaleString()} sub={`${rangeDays} days`} color="#6366F1" />
            <MetricCard label="Users"        value={totals.users.toLocaleString()}    sub="unique visitors"    color="#C4952A" />
            <MetricCard label="Pageviews"    value={totals.pageviews.toLocaleString()} sub="total views"       color="#22C55E" />
            <MetricCard label="Bounce Rate"  value={`${(totals.bounceRate * 100).toFixed(1)}%`} sub="left after 1 page" color="#A855F7" />
            <MetricCard label="Avg. Session" value={fmtDuration(totals.avgDuration)} sub="minutes:seconds"    color="#3B82F6" />
            <MetricCard label="New Users"    value={totals.newUsers.toLocaleString()} sub={`${Math.round((totals.newUsers/totals.users)*100)}% of total`} color="#F59E0B" />
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 14, marginBottom: 14 }}>
            <SessionsChart data={timeline!} />
            <SourcesChart sources={sources ?? []} />
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 14 }}>
            <PagesTable pages={pages ?? []} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DeviceChart devices={devices ?? []} />
              <CountriesTable countries={countries ?? []} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Sub-components ─── */

function MetricCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 11, padding: '16px 18px', borderTop: `2px solid ${color}` }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{label}</div>
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 24, fontWeight: 500, color: '#E6E9F2', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: '#4E566B', marginTop: 6, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{sub}</div>
    </div>
  );
}

function SessionsChart({ data }: { data: { date: string; sessions: number; users: number }[] }) {
  const W = 800, H = 180;
  const pl = 40, pr = 10, pt = 14, pb = 28;
  const iW = W - pl - pr, iH = H - pt - pb;
  const maxS = Math.max(...data.map(d => d.sessions), 1);

  const pts = data.map((d, i) => ({ x: pl + (i / (data.length - 1)) * iW, y: pt + iH - (d.sessions / maxS) * iH, s: d.sessions, u: d.users, date: d.date }));
  const ptsU = data.map((d, i) => ({ x: pl + (i / (data.length - 1)) * iW, y: pt + iH - (d.users / maxS) * iH }));

  const areaD = pts.length > 1 ? `M${pts[0].x},${pts[0].y} ${pts.slice(1).map(p => `L${p.x},${p.y}`).join(' ')} L${pts[pts.length-1].x},${pt+iH} L${pts[0].x},${pt+iH} Z` : '';
  const lineD = pts.length > 1 ? `M${pts[0].x},${pts[0].y} ${pts.slice(1).map(p => `L${p.x},${p.y}`).join(' ')}` : '';
  const lineU = ptsU.length > 1 ? `M${ptsU[0].x},${ptsU[0].y} ${ptsU.slice(1).map(p => `L${p.x},${p.y}`).join(' ')}` : '';

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => ({ val: Math.round((maxS / ticks) * i), y: pt + iH - (i / ticks) * iH }));

  // Show ~6 date labels evenly
  const step = Math.max(1, Math.floor(data.length / 6));
  const dateLabels = data.filter((_, i) => i % step === 0 || i === data.length - 1);

  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>Sessions & Users Over Time</h3>
        <div style={{ display: 'flex', gap: 14 }}>
          <Legend color="#6366F1" label="Sessions" />
          <Legend color="#C4952A" label="Users" />
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="grad-s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid */}
        {yTicks.map(t => (
          <g key={t.val}>
            <line x1={pl} y1={t.y} x2={W - pr} y2={t.y} stroke="#1A1E2E" strokeWidth="1" />
            <text x={pl - 4} y={t.y + 4} textAnchor="end" fill="#4E566B" fontSize="10" fontFamily="JetBrains Mono, monospace">{t.val > 999 ? `${(t.val/1000).toFixed(1)}k` : t.val}</text>
          </g>
        ))}
        {/* Area + lines */}
        {areaD && <path d={areaD} fill="url(#grad-s)" />}
        {lineD  && <path d={lineD} fill="none" stroke="#6366F1" strokeWidth="2" strokeLinejoin="round" />}
        {lineU  && <path d={lineU} fill="none" stroke="#C4952A" strokeWidth="1.5" strokeLinejoin="round" strokeDasharray="4 2" />}
        {/* Date labels */}
        {dateLabels.map(d => {
          const i = data.indexOf(d);
          const x = pl + (i / (data.length - 1)) * iW;
          const lbl = d.date.slice(5); // MM-DD
          return <text key={d.date} x={x} y={H - 4} textAnchor="middle" fill="#4E566B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">{lbl}</text>;
        })}
      </svg>
    </div>
  );
}

function SourcesChart({ sources }: { sources: { source: string; sessions: number; color: string }[] }) {
  const maxSrc = Math.max(...sources.map(s => s.sessions), 1);
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: 18 }}>
      <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: '0 0 16px' }}>Traffic Sources</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sources.map(s => (
          <div key={s.source}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <span style={{ fontSize: 12.5, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{s.source}</span>
              <span style={{ fontSize: 12, fontFamily: '"JetBrains Mono", monospace', color: '#E6E9F2', fontWeight: 500 }}>{s.sessions.toLocaleString()}</span>
            </div>
            <div style={{ height: 6, background: '#1A1E2E', borderRadius: 3 }}>
              <div style={{ height: '100%', width: `${(s.sessions / maxSrc) * 100}%`, background: s.color, borderRadius: 3, transition: 'width 0.6s' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PagesTable({ pages }: { pages: { path: string; pageviews: number; sessions: number }[] }) {
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ padding: '16px 18px', borderBottom: '1px solid #1A1E2E' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>Top Pages</h3>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #1A1E2E' }}>
            {['Page', 'Pageviews', 'Sessions'].map(h => (
              <th key={h} style={{ padding: '9px 16px', textAlign: h === 'Page' ? 'left' : 'right', fontSize: 10, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pages.map((p, i) => (
            <tr key={p.path} style={{ borderBottom: i < pages.length - 1 ? '1px solid #0D0F17' : 'none' }}>
              <td style={{ padding: '10px 16px', fontSize: 12.5, color: '#8B93AA', fontFamily: '"JetBrains Mono", monospace', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.path}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: 12.5, fontFamily: '"JetBrains Mono", monospace', color: '#E6E9F2' }}>{p.pageviews.toLocaleString()}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: 12.5, fontFamily: '"JetBrains Mono", monospace', color: '#8B93AA' }}>{p.sessions.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DeviceChart({ devices }: { devices: { device: string; sessions: number; color: string }[] }) {
  const total = devices.reduce((a, d) => a + d.sessions, 0) || 1;
  const icons: Record<string, React.ReactNode> = { Desktop: <Monitor size={13} />, Mobile: <Smartphone size={13} />, Tablet: <Tablet size={13} /> };
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: 16 }}>
      <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: '0 0 12px' }}>Devices</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {devices.map(d => (
          <div key={d.device} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: d.color }}>{icons[d.device]}</span>
            <span style={{ fontSize: 12, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif', flex: 1 }}>{d.device}</span>
            <div style={{ width: 100, height: 5, background: '#1A1E2E', borderRadius: 3 }}>
              <div style={{ height: '100%', width: `${(d.sessions/total)*100}%`, background: d.color, borderRadius: 3 }} />
            </div>
            <span style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: '#4E566B', minWidth: 36, textAlign: 'right' }}>{Math.round((d.sessions/total)*100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CountriesTable({ countries }: { countries: { country: string; sessions: number }[] }) {
  const max = Math.max(...countries.map(c => c.sessions), 1);
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: 16 }}>
      <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Globe size={14} style={{ color: '#C4952A' }} /> Countries
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {countries.map(c => (
          <div key={c.country} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif', flex: 1 }}>{c.country}</span>
            <div style={{ width: 80, height: 4, background: '#1A1E2E', borderRadius: 2 }}>
              <div style={{ height: '100%', width: `${(c.sessions/max)*100}%`, background: '#6366F1', borderRadius: 2 }} />
            </div>
            <span style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: '#4E566B', minWidth: 36, textAlign: 'right' }}>{c.sessions.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ width: 10, height: 3, background: color, borderRadius: 2 }} />
      <span style={{ fontSize: 11, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{label}</span>
    </div>
  );
}

function SetupBanner({ text, link, warning }: { text: string; link: string; warning?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: warning ? 'rgba(245,158,11,0.06)' : 'rgba(99,102,241,0.06)', border: `1px solid ${warning ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.2)'}`, borderRadius: 10, padding: '12px 16px', marginBottom: 16 }}>
      <AlertTriangle size={15} style={{ color: warning ? '#F59E0B' : '#6366F1', flexShrink: 0, marginTop: 1 }} />
      <p style={{ fontSize: 13, color: '#8B93AA', margin: 0, fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.6 }}>
        <strong style={{ color: '#E6E9F2' }}>{text}</strong> {link}
      </p>
    </div>
  );
}

function ConnectPrompt({ onConnect }: { onConnect: () => void }) {
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 14, padding: '48px 32px', textAlign: 'center', marginBottom: 20 }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(196,149,42,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
        <BarChart2 size={24} style={{ color: '#C4952A' }} />
      </div>
      <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: '#E6E9F2', margin: '0 0 8px' }}>Connect Google Analytics</h2>
      <p style={{ fontSize: 13, color: '#8B93AA', margin: '0 0 22px', fontFamily: '"Plus Jakarta Sans", sans-serif', maxWidth: 360, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.6 }}>
        Sign in with the Google account that has access to this client's GA4 property.
      </p>
      <GoldBtn onClick={onConnect} icon={<Link size={14} />}>Sign in with Google</GoldBtn>
    </div>
  );
}

function ErrorBanner({ msg, onDismiss }: { msg: string; onDismiss: () => void }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '11px 14px', marginBottom: 14 }}>
      <AlertTriangle size={14} style={{ color: '#EF4444', flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: '#EF4444', flex: 1, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{msg}</span>
      <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
    </div>
  );
}

function GoldBtn({ onClick, icon, children, disabled }: { onClick: () => void; icon?: React.ReactNode; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 18px', background: disabled ? '#3D3010' : '#C4952A', border: 'none', borderRadius: 9, color: disabled ? '#8B6A1A' : '#0D0F17', fontSize: 13, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'background 0.12s' }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = '#E8B84B'; }}
      onMouseLeave={e => { if (!disabled) e.currentTarget.style.background = '#C4952A'; }}>
      {icon}{children}
    </button>
  );
}

function GhostBtn({ onClick, icon, children }: { onClick: () => void; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 9, color: '#8B93AA', fontSize: 12.5, fontWeight: 500, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#1F2435'; e.currentTarget.style.color = '#E6E9F2'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8B93AA'; }}>
      {icon}{children}
    </button>
  );
}

function fmtDuration(secs: number) {
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
