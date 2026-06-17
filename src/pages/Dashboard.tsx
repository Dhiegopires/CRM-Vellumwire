import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, FileText, Users, Clock, Globe, TrendingUp } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { useAuth } from '../store/AuthContext';
import { ArticleStatus } from '../types';
import { generateDemoTimeline, generateDemoTotals } from '../hooks/useGA4';

const STATUS_COLOR: Record<ArticleStatus, string> = {
  rascunho: '#6B7280', revisao: '#F59E0B', aprovado: '#6366F1',
  agendado: '#A855F7', publicado: '#22C55E', arquivado: '#4E566B',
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
    <div style={{ padding: '28px 32px' }} className="animate-fade-in">
      <div style={{ marginBottom: 26 }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, color: '#E6E9F2', margin: 0, letterSpacing: '-0.03em' }}>
          Good morning, {user?.nome?.split(' ')[0]} ✦
        </h1>
        <p style={{ fontSize: 13, color: '#4E566B', margin: '6px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
          {dayName}, {dateStr} · {visibleClients.length} clients · {visibleArticles.length} articles · {pendingTasks} tasks open
        </p>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12, marginBottom: 22 }}>
        <KpiCard icon={<Users size={17} />}   label={user?.role === 'admin' ? 'Active Clients' : 'Your Client'} value={visibleClients.length} sub="in platform"     color="#6366F1" />
        <KpiCard icon={<FileText size={17} />} label="Articles This Month" value={thisMonth}  sub="created"          color="#C4952A" />
        <KpiCard icon={<Clock size={17} />}    label="Awaiting Review"    value={inReview}   sub="need approval"    color="#F59E0B" />
        <KpiCard icon={<Globe size={17} />}    label="Going Live"         value={scheduled}  sub="scheduled"        color="#22C55E" />
      </div>

      {/* Demo GA4 snapshot */}
      {cfg.demoMode && demoTotals && (
        <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: '18px 22px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={16} style={{ color: '#C4952A' }} />
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>Analytics Snapshot — Last 7 Days</h3>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: '#C4952A', background: 'rgba(196,149,42,0.12)', padding: '2px 7px', borderRadius: 4, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>DEMO</span>
            </div>
            <button onClick={() => navigate('/analytics')} style={{ fontSize: 12, color: '#C4952A', background: 'none', border: 'none', cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
              Full analytics →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: 'Sessions',    value: demoTotals.sessions.toLocaleString()  },
              { label: 'Users',       value: demoTotals.users.toLocaleString()     },
              { label: 'Pageviews',   value: demoTotals.pageviews.toLocaleString() },
              { label: 'Bounce Rate', value: `${(demoTotals.bounceRate*100).toFixed(1)}%` },
            ].map(m => (
              <div key={m.label} style={{ background: '#0D0F17', borderRadius: 9, padding: '10px 14px' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: 5 }}>{m.label}</div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 20, fontWeight: 500, color: '#E6E9F2' }}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>

        {/* Recent articles */}
        <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 18px', borderBottom: '1px solid #1A1E2E' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>Recent Articles</h3>
            <button onClick={() => navigate('/conteudo')} style={{ fontSize: 12, color: '#C4952A', background: 'none', border: 'none', cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>View all →</button>
          </div>
          {recentArticles.map((a, i) => {
            const client = clients.find(c => c.id === a.clienteId);
            return (
              <div key={a.id} style={{ padding: '13px 18px', borderBottom: i < recentArticles.length - 1 ? '1px solid #0D0F17' : 'none', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[a.status], flexShrink: 0, marginTop: 5 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.3, marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.titulo}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{client?.nome}</span>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: STATUS_COLOR[a.status], background: `${STATUS_COLOR[a.status]}14`, padding: '1px 6px', borderRadius: 4, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{STATUS_LABEL[a.status]}</span>
                  </div>
                </div>
                <span style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: '#4E566B', flexShrink: 0, marginTop: 2 }}>{a.dataCriacao}</span>
              </div>
            );
          })}
          {recentArticles.length === 0 && (
            <div style={{ padding: '40px 24px', textAlign: 'center', color: '#4E566B', fontSize: 13, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>No articles yet</div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Status chart */}
          <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
              <BarChart2 size={14} style={{ color: '#C4952A' }} />
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>By Status</h3>
            </div>
            {statusCounts.length > 0 ? statusCounts.map(({ s, n }) => (
              <div key={s} style={{ marginBottom: 9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{STATUS_LABEL[s]}</span>
                  <span style={{ fontSize: 11.5, fontFamily: '"JetBrains Mono", monospace', color: '#E6E9F2' }}>{n}</span>
                </div>
                <div style={{ height: 5, background: '#1A1E2E', borderRadius: 3 }}>
                  <div style={{ height: '100%', width: `${(n / maxCount) * 100}%`, background: STATUS_COLOR[s], borderRadius: 3, transition: 'width 0.5s' }} />
                </div>
              </div>
            )) : (
              <div style={{ fontSize: 13, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif', textAlign: 'center', padding: '16px 0' }}>No articles yet</div>
            )}
          </div>

          {/* Open tasks */}
          <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #1A1E2E' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>Open Tasks</h3>
              <button onClick={() => navigate('/tarefas')} style={{ fontSize: 12, color: '#C4952A', background: 'none', border: 'none', cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>All →</button>
            </div>
            {openTasks.map((t, i) => {
              const pc: Record<string, string> = { urgente: '#EF4444', alta: '#F59E0B', media: '#6366F1', baixa: '#6B7280' };
              return (
                <div key={t.id} style={{ padding: '10px 16px', borderBottom: i < openTasks.length - 1 ? '1px solid #0D0F17' : 'none', display: 'flex', alignItems: 'center', gap: 9 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: pc[t.prioridade], flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.titulo}</div>
                    {t.prazo && <div style={{ fontSize: 10.5, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: 1 }}>Due {t.prazo}</div>}
                  </div>
                </div>
              );
            })}
            {openTasks.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: '#4E566B', fontSize: 12, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>All caught up!</div>
            )}
          </div>

          {/* Clients (admin) */}
          {user?.role === 'admin' && (
            <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #1A1E2E' }}>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>Active Clients</h3>
                <button onClick={() => navigate('/clientes')} style={{ fontSize: 12, color: '#C4952A', background: 'none', border: 'none', cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>Manage →</button>
              </div>
              {visibleClients.slice(0, 4).map((c, i) => {
                const cnt = articles.filter(a => a.clienteId === c.id).length;
                return (
                  <div key={c.id} style={{ padding: '10px 16px', borderBottom: i < 3 ? '1px solid #0D0F17' : 'none', display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: '#1F2435', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9.5, fontWeight: 700, color: '#C4952A', fontFamily: 'Syne, sans-serif', flexShrink: 0 }}>
                      {c.nome.slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.nome}</div>
                      <div style={{ fontSize: 10.5, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{c.pais ?? ''}</div>
                    </div>
                    <span style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: '#4E566B' }}>{cnt} art.</span>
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

function KpiCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: number; sub: string; color: string }) {
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 10.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{label}</span>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{icon}</div>
      </div>
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 30, fontWeight: 500, color: '#E6E9F2', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11.5, color: '#4E566B', marginTop: 7, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{sub}</div>
    </div>
  );
}
