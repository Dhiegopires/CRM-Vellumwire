import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, FileText, Users, Clock, Globe, TrendingUp } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { useAuth } from '../store/AuthContext';
import { ArticleStatus } from '../types';
import { generateDemoTimeline, generateDemoTotals } from '../hooks/useGA4';

const BG    = '#0c0b09';
const CARD  = '#141310';
const INNER = '#1c1a17';
const BDR   = 'rgba(255,255,255,0.06)';
const BDR2  = 'rgba(255,255,255,0.12)';
const TXT   = '#ede9e2';
const TXT2  = '#8a8680';
const MUTED = '#4a4845';
const LIME  = '#c6f135';

const STATUS_COLOR: Record<ArticleStatus, string> = {
  rascunho: '#6B7280', revisao: '#F59E0B', aprovado: '#6366F1',
  agendado: '#A855F7', publicado: LIME, arquivado: MUTED,
};
const STATUS_LABEL: Record<ArticleStatus, string> = {
  rascunho: 'Draft', revisao: 'In Review', aprovado: 'Approved',
  agendado: 'Scheduled', publicado: 'Published', arquivado: 'Archived',
};

function loadSettings() {
  try { const s = localStorage.getItem('ga_settings'); return s ? JSON.parse(s) : { demoMode: false }; }
  catch { return { demoMode: false }; }
}

export default function Dashboard() {
  const { clients, articles, tasks } = useCRM();
  const { user } = useAuth();
  const navigate = useNavigate();
  const cfg = loadSettings();

  const visibleArticles = user?.role === 'client'
    ? articles.filter(a => a.clienteId === user.clienteId)
    : articles;

  const visibleClients = user?.role === 'client'
    ? clients.filter(c => c.id === user.clienteId)
    : clients.filter(c => c.status === 'ativo');

  const today    = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const monthStr = todayStr.slice(0, 7);

  const inReview     = visibleArticles.filter(a => a.status === 'revisao').length;
  const thisMonth    = visibleArticles.filter(a => a.dataCriacao?.startsWith(monthStr)).length;
  const scheduled    = visibleArticles.filter(a => a.status === 'agendado').length;
  const pendingTasks = tasks.filter(t => t.status !== 'concluida' && t.status !== 'cancelada').length;

  const statusCounts = (Object.keys(STATUS_LABEL) as ArticleStatus[]).map(s => ({
    s, n: visibleArticles.filter(a => a.status === s).length,
  })).filter(sc => sc.n > 0);
  const maxCount = Math.max(...statusCounts.map(sc => sc.n), 1);

  const recentArticles = [...visibleArticles].sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao)).slice(0, 5);

  const openTasks = tasks.filter(t => t.status !== 'concluida').sort((a, b) => {
    const po: Record<string, number> = { urgente: 0, alta: 1, media: 2, baixa: 3 };
    return po[a.prioridade] - po[b.prioridade];
  }).slice(0, 4);

  const demoClient   = clients.find(c => c.status === 'ativo');
  const demoTimeline = cfg.demoMode && demoClient ? generateDemoTimeline(7, demoClient.id) : null;
  const demoTotals   = demoTimeline ? generateDemoTotals(demoTimeline) : null;

  const dayName = today.toLocaleDateString('en', { weekday: 'long' });
  const dateStr = today.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div style={{ padding: '28px 32px', background: BG, minHeight: '100%' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontWeight: 400, fontSize: 30, color: TXT, margin: 0, letterSpacing: '-0.01em', lineHeight: 1.1 }}>
          Good morning, {user?.nome?.split(' ')[0]}.
        </h1>
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, margin: '8px 0 0' }}>
          {dayName}, {dateStr} · {visibleClients.length} clients · {visibleArticles.length} articles · {pendingTasks} tasks open
        </p>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 1, marginBottom: 1, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
        <KpiCard icon={<Users size={15} />}    label={user?.role === 'admin' ? 'Active Clients' : 'Your Client'} value={visibleClients.length} sub="in platform"  accent="#6366F1" />
        <KpiCard icon={<FileText size={15} />} label="Articles This Month"                                        value={thisMonth}             sub="created"       accent={LIME} />
        <KpiCard icon={<Clock size={15} />}    label="Awaiting Review"                                            value={inReview}              sub="need approval" accent="#F59E0B" />
        <KpiCard icon={<Globe size={15} />}    label="Going Live"                                                 value={scheduled}             sub="scheduled"     accent="#22C55E" />
      </div>

      <div style={{ height: 24 }} />

      {/* Demo GA4 snapshot */}
      {cfg.demoMode && demoTotals && (
        <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: '18px 22px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={14} style={{ color: LIME }} />
              <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Analytics Snapshot — Last 7 Days</h3>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0c0b09', background: LIME, padding: '2px 6px', borderRadius: 2 }}>DEMO</span>
            </div>
            <button onClick={() => navigate('/analytics')} style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: LIME, background: 'none', border: 'none', cursor: 'pointer' }}>
              Full analytics →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {[
              { label: 'Sessions',    value: demoTotals.sessions.toLocaleString()  },
              { label: 'Users',       value: demoTotals.users.toLocaleString()     },
              { label: 'Pageviews',   value: demoTotals.pageviews.toLocaleString() },
              { label: 'Bounce Rate', value: `${(demoTotals.bounceRate*100).toFixed(1)}%` },
            ].map(m => (
              <div key={m.label} style={{ background: INNER, borderRadius: 4, padding: '16px 18px' }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, marginBottom: 6 }}>{m.label}</div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 22, fontWeight: 500, color: TXT }}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>

        {/* Recent articles */}
        <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: `1px solid ${BDR}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={13} style={{ color: MUTED }} />
              <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Recent Articles</h3>
            </div>
            <button onClick={() => navigate('/conteudo')} style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: LIME, background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
          </div>
          {recentArticles.map((a, i) => {
            const client = clients.find(c => c.id === a.clienteId);
            return (
              <div key={a.id} style={{ padding: '14px 20px', borderBottom: i < recentArticles.length - 1 ? `1px solid ${BDR}` : 'none', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_COLOR[a.status], flexShrink: 0, marginTop: 6 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 15, fontWeight: 400, color: TXT, lineHeight: 1.3, marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.titulo}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: TXT2 }}>{client?.nome}</span>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: STATUS_COLOR[a.status], background: `${STATUS_COLOR[a.status]}14`, padding: '1px 5px', borderRadius: 2 }}>{STATUS_LABEL[a.status]}</span>
                  </div>
                </div>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, flexShrink: 0, marginTop: 2 }}>{a.dataCriacao}</span>
              </div>
            );
          })}
          {recentArticles.length === 0 && (
            <div style={{ padding: '40px 24px', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: 13, color: MUTED }}>No articles yet</div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Status chart */}
          <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 18 }}>
              <BarChart2 size={13} style={{ color: MUTED }} />
              <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase' }}>By Status</h3>
            </div>
            {statusCounts.length > 0 ? statusCounts.map(({ s, n }) => (
              <div key={s} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: TXT2 }}>{STATUS_LABEL[s]}</span>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: TXT }}>{n}</span>
                </div>
                <div style={{ height: 3, background: INNER, borderRadius: 0 }}>
                  <div style={{ height: '100%', width: `${(n / maxCount) * 100}%`, background: STATUS_COLOR[s], transition: 'width 0.5s' }} />
                </div>
              </div>
            )) : (
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: MUTED, textAlign: 'center', padding: '12px 0' }}>No articles yet</div>
            )}
          </div>

          {/* Open tasks */}
          <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: `1px solid ${BDR}` }}>
              <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Open Tasks</h3>
              <button onClick={() => navigate('/tarefas')} style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: LIME, background: 'none', border: 'none', cursor: 'pointer' }}>All →</button>
            </div>
            {openTasks.map((t, i) => {
              const pc: Record<string, string> = { urgente: '#EF4444', alta: '#F59E0B', media: '#6366F1', baixa: MUTED };
              return (
                <div key={t.id} style={{ padding: '13px 18px', borderBottom: i < openTasks.length - 1 ? `1px solid ${BDR}` : 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: pc[t.prioridade], flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 500, color: TXT, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.titulo}</div>
                    {t.prazo && <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, marginTop: 1 }}>Due {t.prazo}</div>}
                  </div>
                </div>
              );
            })}
            {openTasks.length === 0 && (
              <div style={{ padding: '20px', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: 13, color: MUTED }}>All caught up!</div>
            )}
          </div>

          {/* Clients (admin) */}
          {user?.role === 'admin' && (
            <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: `1px solid ${BDR}` }}>
                <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Active Clients</h3>
                <button onClick={() => navigate('/clientes')} style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: LIME, background: 'none', border: 'none', cursor: 'pointer' }}>Manage →</button>
              </div>
              {visibleClients.slice(0, 4).map((c, i) => {
                const cnt = articles.filter(a => a.clienteId === c.id).length;
                return (
                  <div key={c.id} style={{ padding: '12px 18px', borderBottom: i < 3 ? `1px solid ${BDR}` : 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 2, background: INNER, border: `1px solid ${BDR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Mono', monospace", fontSize: 11, fontWeight: 500, color: LIME, flexShrink: 0 }}>
                      {c.nome.slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 500, color: TXT, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.nome}</div>
                      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED }}>{c.pais ?? ''}</div>
                    </div>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED }}>{cnt} art.</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon, label, value, sub, accent }: { icon: React.ReactNode; label: string; value: number; sub: string; accent: string }) {
  return (
    <div style={{ background: '#141310', padding: '22px 24px', borderRight: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4a4845' }}>{label}</span>
        <div style={{ width: 28, height: 28, borderRadius: 2, background: `${accent}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent }}>{icon}</div>
      </div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 34, fontWeight: 500, color: '#ede9e2', lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: '#4a4845', marginTop: 10, letterSpacing: '0.06em' }}>{sub}</div>
    </div>
  );
}
