import React, { useState, useEffect, useCallback } from 'react';
import { BarChart2, RefreshCw, Unlink, Link, AlertTriangle, Globe, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { useAuth } from '../store/AuthContext';
import { useGA4, generateDemoTimeline, generateDemoTotals, DEMO_SOURCES, DEMO_PAGES, DEMO_COUNTRIES, DEMO_DEVICES } from '../hooks/useGA4';
import { GASettings } from '../types';

const CARD  = '#141310';
const INNER = '#1c1a17';
const BDR   = 'rgba(255,255,255,0.06)';
const TXT   = '#ede9e2';
const TXT2  = '#8a8680';
const MUTED = '#4a4845';
const LIME  = '#c6f135';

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

  const isDemoMode  = cfg.demoMode;
  const hasProperty = !!selClient?.ga4PropertyId;

  useEffect(() => {
    if (isDemoMode && selClient) {
      setDemoData(generateDemoTimeline(rangeDays, selClient.id));
    }
  }, [isDemoMode, selClient, rangeDays]);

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

  const timeline  = isDemoMode ? demoData : realData?.timeline ?? null;
  const totals    = isDemoMode ? (demoData ? generateDemoTotals(demoData) : null) : realData?.totals ?? null;
  const sources   = isDemoMode ? DEMO_SOURCES : null;
  const pages     = isDemoMode ? DEMO_PAGES : null;
  const countries = isDemoMode ? DEMO_COUNTRIES : null;
  const devices   = isDemoMode ? DEMO_DEVICES : null;

  const isConnected = isDemoMode || !!ga4.token;
  const canShow     = isConnected && !!timeline;

  return (
    <div style={{ padding: '28px 32px', minHeight: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontWeight: 400, fontSize: 28, color: TXT, margin: 0, letterSpacing: '-0.01em' }}>Analytics</h1>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, margin: '6px 0 0' }}>
            {isDemoMode ? <span style={{ color: LIME }}>Demo Mode</span> : 'Google Analytics 4'}
            {selClient && <> · {selClient.website}</>}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {user?.role === 'admin' && (
            <select className="crm-input" style={{ width: 200 }} value={selClient?.id ?? ''} onChange={e => setSelClient(activeClients.find(c => c.id === e.target.value) ?? activeClients[0])}>
              {activeClients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          )}
          {/* Date range tabs */}
          <div style={{ display: 'flex', background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
            {RANGES.map(r => (
              <button key={r.label} onClick={() => setRangeDays(r.days)}
                style={{ padding: '7px 14px', border: 'none', background: rangeDays === r.days ? LIME : 'transparent', color: rangeDays === r.days ? '#0c0b09' : TXT2, fontFamily: "'DM Mono', monospace", fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, cursor: 'pointer', transition: 'all 0.12s' }}>
                {r.label}
              </button>
            ))}
          </div>
          {!isDemoMode && (
            ga4.token
              ? <button className="vw-btn-ghost" onClick={ga4.disconnect}><Unlink size={12} /> Disconnect GA4</button>
              : <button className="vw-btn-primary" onClick={() => cfg.oauthClientId ? ga4.connect(cfg.oauthClientId) : undefined} disabled={!cfg.oauthClientId} style={{ opacity: !cfg.oauthClientId ? 0.5 : 1, cursor: !cfg.oauthClientId ? 'not-allowed' : 'pointer' }}>
                  <Link size={12} /> Connect Google Analytics
                </button>
          )}
          {ga4.token && !isDemoMode && (
            <button onClick={fetchGA4} disabled={ga4.loading}
              style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, cursor: 'pointer', color: TXT2 }}>
              <RefreshCw size={13} style={{ animation: ga4.loading ? 'spin 1s linear infinite' : 'none' }} />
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 1, marginBottom: 20, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
            <MetricCard label="Sessions"     value={totals.sessions.toLocaleString()}                                            accent="#6366F1" />
            <MetricCard label="Users"        value={totals.users.toLocaleString()}                                               accent={LIME} />
            <MetricCard label="Pageviews"    value={totals.pageviews.toLocaleString()}                                           accent="#22C55E" />
            <MetricCard label="Bounce Rate"  value={`${(totals.bounceRate * 100).toFixed(1)}%`}                                  accent="#A855F7" />
            <MetricCard label="Avg. Session" value={fmtDuration(totals.avgDuration)}                                             accent="#3B82F6" />
            <MetricCard label="New Users"    value={`${totals.newUsers.toLocaleString()} (${Math.round((totals.newUsers/totals.users)*100)}%)`} accent="#F59E0B" />
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, marginBottom: 16 }}>
            <SessionsChart data={timeline!} />
            <SourcesChart sources={sources ?? []} />
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 270px', gap: 12 }}>
            <PagesTable pages={pages ?? []} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <DeviceChart devices={devices ?? []} />
              <CountriesTable countries={countries ?? []} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div style={{ background: CARD, padding: '20px 22px', borderLeft: `2px solid ${accent}` }}>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 24, fontWeight: 500, color: TXT, lineHeight: 1 }}>{value}</div>
    </div>
  );
}

function SessionsChart({ data }: { data: { date: string; sessions: number; users: number }[] }) {
  const W = 800, H = 180;
  const pl = 40, pr = 10, pt = 14, pb = 28;
  const iW = W - pl - pr, iH = H - pt - pb;
  const maxS = Math.max(...data.map(d => d.sessions), 1);

  const pts  = data.map((d, i) => ({ x: pl + (i / (data.length - 1)) * iW, y: pt + iH - (d.sessions / maxS) * iH, s: d.sessions, u: d.users, date: d.date }));
  const ptsU = data.map((d, i) => ({ x: pl + (i / (data.length - 1)) * iW, y: pt + iH - (d.users / maxS) * iH }));

  const areaD = pts.length > 1 ? `M${pts[0].x},${pts[0].y} ${pts.slice(1).map(p => `L${p.x},${p.y}`).join(' ')} L${pts[pts.length-1].x},${pt+iH} L${pts[0].x},${pt+iH} Z` : '';
  const lineD = pts.length > 1 ? `M${pts[0].x},${pts[0].y} ${pts.slice(1).map(p => `L${p.x},${p.y}`).join(' ')}` : '';
  const lineU = ptsU.length > 1 ? `M${ptsU[0].x},${ptsU[0].y} ${ptsU.slice(1).map(p => `L${p.x},${p.y}`).join(' ')}` : '';

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => ({ val: Math.round((maxS / ticks) * i), y: pt + iH - (i / ticks) * iH }));
  const step  = Math.max(1, Math.floor(data.length / 6));
  const dateLabels = data.filter((_, i) => i % step === 0 || i === data.length - 1);

  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Sessions & Users Over Time</h3>
        <div style={{ display: 'flex', gap: 14 }}>
          <Legend color="#6366F1" label="Sessions" />
          <Legend color={LIME} label="Users" />
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="grad-s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {yTicks.map(t => (
          <g key={t.val}>
            <line x1={pl} y1={t.y} x2={W - pr} y2={t.y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <text x={pl - 4} y={t.y + 4} textAnchor="end" fill={MUTED} fontSize="10" fontFamily="DM Mono, monospace">{t.val > 999 ? `${(t.val/1000).toFixed(1)}k` : t.val}</text>
          </g>
        ))}
        {areaD && <path d={areaD} fill="url(#grad-s)" />}
        {lineD  && <path d={lineD} fill="none" stroke="#6366F1" strokeWidth="1.5" strokeLinejoin="round" />}
        {lineU  && <path d={lineU} fill="none" stroke={LIME} strokeWidth="1.5" strokeLinejoin="round" strokeDasharray="4 2" />}
        {dateLabels.map(d => {
          const i = data.indexOf(d);
          const x = pl + (i / (data.length - 1)) * iW;
          return <text key={d.date} x={x} y={H - 4} textAnchor="middle" fill={MUTED} fontSize="9.5" fontFamily="DM Mono, monospace">{d.date.slice(5)}</text>;
        })}
      </svg>
    </div>
  );
}

function SourcesChart({ sources }: { sources: { source: string; sessions: number; color: string }[] }) {
  const maxSrc = Math.max(...sources.map(s => s.sessions), 1);
  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: 20 }}>
      <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: '0 0 18px', textTransform: 'uppercase', letterSpacing: '0.14em' }}>Traffic Sources</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {sources.map(s => (
          <div key={s.source}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2 }}>{s.source}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT }}>{s.sessions.toLocaleString()}</span>
            </div>
            <div style={{ height: 4, background: INNER, borderRadius: 0 }}>
              <div style={{ height: '100%', width: `${(s.sessions / maxSrc) * 100}%`, background: s.color, transition: 'width 0.6s' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PagesTable({ pages }: { pages: { path: string; pageviews: number; sessions: number }[] }) {
  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px', borderBottom: `1px solid ${BDR}` }}>
        <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Top Pages</h3>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${BDR}` }}>
            {['Page', 'Pageviews', 'Sessions'].map(h => (
              <th key={h} style={{ padding: '12px 16px', textAlign: h === 'Page' ? 'left' : 'right', fontFamily: "'DM Mono', monospace", fontSize: 11, fontWeight: 500, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.12em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pages.map((p, i) => (
            <tr key={p.path} style={{ borderBottom: i < pages.length - 1 ? `1px solid ${BDR}` : 'none' }}>
              <td style={{ padding: '12px 16px', fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.path}</td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT }}>{p.pageviews.toLocaleString()}</td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2 }}>{p.sessions.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DeviceChart({ devices }: { devices: { device: string; sessions: number; color: string }[] }) {
  const total = devices.reduce((a, d) => a + d.sessions, 0) || 1;
  const icons: Record<string, React.ReactNode> = { Desktop: <Monitor size={12} />, Mobile: <Smartphone size={12} />, Tablet: <Tablet size={12} /> };
  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: 18 }}>
      <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.14em' }}>Devices</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {devices.map(d => (
          <div key={d.device} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: d.color }}>{icons[d.device]}</span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, flex: 1 }}>{d.device}</span>
            <div style={{ width: 80, height: 3, background: INNER }}>
              <div style={{ height: '100%', width: `${(d.sessions/total)*100}%`, background: d.color }} />
            </div>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: MUTED, minWidth: 34, textAlign: 'right' }}>{Math.round((d.sessions/total)*100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CountriesTable({ countries }: { countries: { country: string; sessions: number }[] }) {
  const max = Math.max(...countries.map(c => c.sessions), 1);
  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: 18 }}>
      <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.14em', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Globe size={12} style={{ color: LIME }} /> Countries
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {countries.map(c => (
          <div key={c.country} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, flex: 1 }}>{c.country}</span>
            <div style={{ width: 70, height: 3, background: INNER }}>
              <div style={{ height: '100%', width: `${(c.sessions/max)*100}%`, background: '#6366F1' }} />
            </div>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: MUTED, minWidth: 34, textAlign: 'right' }}>{c.sessions.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ width: 10, height: 2, background: color }} />
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED }}>{label}</span>
    </div>
  );
}

function SetupBanner({ text, link, warning }: { text: string; link: string; warning?: boolean }) {
  const c = warning ? '#F59E0B' : '#6366F1';
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: `${c}08`, border: `1px solid ${c}22`, borderRadius: 4, padding: '12px 14px', marginBottom: 14 }}>
      <AlertTriangle size={13} style={{ color: c, flexShrink: 0, marginTop: 1 }} />
      <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, margin: 0, lineHeight: 1.7, letterSpacing: '0.04em' }}>
        <strong style={{ color: TXT }}>{text}</strong> {link}
      </p>
    </div>
  );
}

function ConnectPrompt({ onConnect }: { onConnect: () => void }) {
  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: '48px 32px', textAlign: 'center', marginBottom: 20 }}>
      <div style={{ width: 52, height: 52, borderRadius: 4, background: 'rgba(198,241,53,0.08)', border: '1px solid rgba(198,241,53,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
        <BarChart2 size={22} style={{ color: LIME }} />
      </div>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 18, color: TXT, margin: '0 0 10px' }}>Connect Google Analytics</h2>
      <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, margin: '0 0 22px', maxWidth: 360, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.7, letterSpacing: '0.04em' }}>
        Sign in with the Google account that has access to this client's GA4 property.
      </p>
      <button className="vw-btn-primary" onClick={onConnect}><Link size={12} /> Sign in with Google</button>
    </div>
  );
}

function ErrorBanner({ msg, onDismiss }: { msg: string; onDismiss: () => void }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 4, padding: '10px 14px', marginBottom: 12 }}>
      <AlertTriangle size={13} style={{ color: '#EF4444', flexShrink: 0 }} />
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: '#EF4444', flex: 1, letterSpacing: '0.04em' }}>{msg}</span>
      <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 16, lineHeight: 1, fontFamily: 'sans-serif' }}>×</button>
    </div>
  );
}

function fmtDuration(secs: number) {
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
