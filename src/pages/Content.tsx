import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, CheckCircle, AlertCircle, MinusCircle } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { useAuth } from '../store/AuthContext';
import { Article, ArticleStatus } from '../types';
import Modal from '../components/Modal';

const CARD  = '#141310';
const INNER = '#1c1a17';
const BDR   = 'rgba(255,255,255,0.06)';
const BDR2  = 'rgba(255,255,255,0.12)';
const TXT   = '#ede9e2';
const TXT2  = '#8a8680';
const MUTED = '#4a4845';
const LIME  = '#c6f135';

type Form = Omit<Article, 'id' | 'dataCriacao'>;

const EMPTY: Form = {
  titulo: '', slug: '', metaTitulo: '', metaDescricao: '', palavrasChave: [],
  clienteId: '', status: 'rascunho', responsavel: '', dataPublicacao: '',
  corpo: '', notas: '',
};

const SL: Record<ArticleStatus, string> = {
  rascunho: 'Draft', revisao: 'In Review', aprovado: 'Approved',
  agendado: 'Scheduled', publicado: 'Published', arquivado: 'Archived',
};

const SC: Record<ArticleStatus, string> = {
  rascunho: '#6B7280', revisao: '#F59E0B', aprovado: '#6366F1',
  agendado: '#A855F7', publicado: LIME, arquivado: MUTED,
};

const NEXT_S: Record<ArticleStatus, ArticleStatus> = {
  rascunho: 'revisao', revisao: 'aprovado', aprovado: 'agendado',
  agendado: 'publicado', publicado: 'arquivado', arquivado: 'rascunho',
};

function seoScore(a: Partial<Article>): 'good' | 'warn' | 'bad' {
  let score = 0;
  if (a.metaTitulo && a.metaTitulo.length >= 30 && a.metaTitulo.length <= 60) score++;
  if (a.metaDescricao && a.metaDescricao.length >= 120 && a.metaDescricao.length <= 160) score++;
  if (a.palavrasChave && a.palavrasChave.length >= 2) score++;
  if (a.slug) score++;
  return score >= 4 ? 'good' : score >= 2 ? 'warn' : 'bad';
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[àáâãäå]/g, 'a').replace(/[èéêë]/g, 'e').replace(/[ìíîï]/g, 'i').replace(/[òóôõö]/g, 'o').replace(/[ùúûü]/g, 'u').replace(/[ç]/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function Content() {
  const { articles, clients, addArticle, updateArticle, deleteArticle } = useCRM();
  const { user } = useAuth();

  const visibleArticles = user?.role === 'client'
    ? articles.filter(a => a.clienteId === user.clienteId)
    : articles;

  const [statusF,   setStatusF]   = useState<ArticleStatus | ''>('');
  const [clientF,   setClientF]   = useState('');
  const [search,    setSearch]    = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [deleteId,  setDeleteId]  = useState<string | null>(null);
  const [form,      setForm]      = useState<Form>(EMPTY);
  const [kwInput,   setKwInput]   = useState('');
  const [hCard,     setHCard]     = useState<string | null>(null);

  const filtered = visibleArticles.filter(a => {
    const q = search.toLowerCase();
    return (!statusF || a.status === statusF)
      && (!clientF || a.clienteId === clientF)
      && (!q || a.titulo.toLowerCase().includes(q) || a.metaDescricao.toLowerCase().includes(q));
  });

  function openCreate() {
    const def: Form = { ...EMPTY, clienteId: user?.clienteId ?? clients[0]?.id ?? '', responsavel: user?.nome ?? '' };
    setForm(def); setEditId(null); setKwInput(''); setModalOpen(true);
  }
  function openEdit(a: Article) {
    const { id, dataCriacao, ...rest } = a;
    setForm(rest); setEditId(a.id); setKwInput(a.palavrasChave.join(', ')); setModalOpen(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const kws = kwInput.split(',').map(k => k.trim()).filter(Boolean);
    const payload = { ...form, palavrasChave: kws };
    if (editId) updateArticle(editId, payload); else addArticle(payload);
    setModalOpen(false);
  }

  const fld = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = e.target.value;
    setForm(p => {
      const next = { ...p, [k]: val };
      if (k === 'titulo' && !editId) next.slug = slugify(val);
      return next;
    });
  };

  const statusCounts = (Object.keys(SL) as ArticleStatus[]).map(s => ({ s, n: visibleArticles.filter(a => a.status === s).length }));

  return (
    <div style={{ padding: '28px 32px', minHeight: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontWeight: 400, fontSize: 28, color: TXT, margin: 0, letterSpacing: '-0.01em' }}>Content</h1>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, margin: '6px 0 0' }}>
            {visibleArticles.length} articles · {visibleArticles.filter(a => a.status === 'publicado').length} published
          </p>
        </div>
        <button className="vw-btn-primary" onClick={openCreate}><Plus size={13} strokeWidth={2.5} /> New Article</button>
      </div>

      {/* Status pills */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        <Pill active={statusF === ''} onClick={() => setStatusF('')} color={TXT2}>
          All <Num>{visibleArticles.length}</Num>
        </Pill>
        {statusCounts.filter(sc => sc.n > 0 || statusF === sc.s).map(({ s, n }) => (
          <Pill key={s} active={statusF === s} onClick={() => setStatusF(statusF === s ? '' : s)} color={SC[s]}>
            {SL[s]} <Num>{n}</Num>
          </Pill>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={12} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: MUTED }} />
          <input className="crm-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles…" style={{ paddingLeft: 32 }} />
        </div>
        {user?.role === 'admin' && (
          <select className="crm-input" style={{ width: 200 }} value={clientF} onChange={e => setClientF(e.target.value)}>
            <option value="">All clients</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        )}
        {(search || statusF || clientF) && (
          <button onClick={() => { setSearch(''); setStatusF(''); setClientF(''); }} className="vw-btn-ghost" style={{ padding: '9px 14px' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Article list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(a => {
          const client = clients.find(c => c.id === a.clienteId);
          const score  = seoScore(a);
          const hov    = hCard === a.id;
          return (
            <div key={a.id}
              onMouseEnter={() => setHCard(a.id)} onMouseLeave={() => setHCard(null)}
              style={{ background: CARD, border: `1px solid ${hov ? BDR2 : BDR}`, borderRadius: 4, padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, transition: 'border-color 0.12s' }}>
              <div style={{ minWidth: 0 }}>
                {/* Row 1: client + status + SEO */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED }}>{client?.nome}</span>
                  <span style={{ width: 3, height: 3, borderRadius: '50%', background: BDR2, flexShrink: 0 }} />
                  <button onClick={() => updateArticle(a.id, { status: NEXT_S[a.status] })}
                    style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: SC[a.status], background: `${SC[a.status]}14`, padding: '2px 7px', borderRadius: 2, border: 'none', cursor: 'pointer' }}>
                    {SL[a.status]}
                  </button>
                  <SeoScore score={score} />
                </div>
                {/* Title */}
                <div style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 16, fontWeight: 400, color: TXT, marginBottom: 4, lineHeight: 1.3 }}>{a.titulo}</div>
                {/* Meta desc */}
                {a.metaDescricao && (
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: TXT2, lineHeight: 1.6, marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', letterSpacing: '0.02em' }}>
                    {a.metaDescricao}
                  </div>
                )}
                {/* Keywords */}
                {a.palavrasChave.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {a.palavrasChave.slice(0, 4).map(kw => (
                      <span key={kw} style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.08em', color: '#6366F1', background: 'rgba(99,102,241,0.08)', padding: '2px 6px', borderRadius: 2 }}>{kw}</span>
                    ))}
                    {a.palavrasChave.length > 4 && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: MUTED }}>+{a.palavrasChave.length - 4}</span>}
                  </div>
                )}
              </div>
              {/* Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', gap: 5, opacity: hov ? 1 : 0, transition: 'opacity 0.12s' }}>
                  <IconBtn icon={<Pencil size={12} />} onClick={() => openEdit(a)} />
                  <IconBtn icon={<Trash2 size={12} />} onClick={() => setDeleteId(a.id)} danger />
                </div>
                {a.dataPublicacao && (
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, whiteSpace: 'nowrap' }}>
                    {new Date(a.dataPublicacao + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ padding: '52px 24px', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: 14, color: MUTED, letterSpacing: '0.08em' }}>
            No articles found
          </div>
        )}
      </div>

      {/* Form modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Article' : 'New Article'} subtitle="SEO-optimized content for your clients" size="xl">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Title *</label>
              <input className="crm-input" required value={form.titulo} onChange={fld('titulo')} placeholder="Your article title" />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Slug</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontFamily: "'DM Mono', monospace", fontSize: 13, color: MUTED }}>/blog/</span>
                <input className="crm-input" value={form.slug} onChange={fld('slug')} placeholder="url-friendly-slug" style={{ paddingLeft: 52, fontFamily: "'DM Mono', monospace", fontSize: 14 }} />
              </div>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Meta Title <CharCount len={form.metaTitulo.length} min={30} max={60} /></label>
              <input className="crm-input" value={form.metaTitulo} onChange={fld('metaTitulo')} placeholder="SEO title for search engines (30–60 chars)" />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Meta Description <CharCount len={form.metaDescricao.length} min={120} max={160} /></label>
              <textarea className="crm-input" rows={3} value={form.metaDescricao} onChange={fld('metaDescricao')} placeholder="SEO description shown in Google results (120–160 chars)" style={{ resize: 'vertical' }} />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Keywords</label>
              <input className="crm-input" value={kwInput} onChange={e => setKwInput(e.target.value)} placeholder="SEO, content marketing, digital agency (comma separated)" />
            </div>
            {user?.role === 'admin' && (
              <div>
                <label className="crm-label">Client *</label>
                <select className="crm-input" required value={form.clienteId} onChange={fld('clienteId')}>
                  <option value="">Select client</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="crm-label">Status</label>
              <select className="crm-input" value={form.status} onChange={fld('status')}>
                {(Object.keys(SL) as ArticleStatus[]).map(s => <option key={s} value={s}>{SL[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="crm-label">Publish Date</label>
              <input className="crm-input" type="date" value={form.dataPublicacao ?? ''} onChange={fld('dataPublicacao')} />
            </div>
            <div>
              <label className="crm-label">Assigned To</label>
              <input className="crm-input" value={form.responsavel} onChange={fld('responsavel')} placeholder="Name" />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Body / Notes</label>
              <textarea className="crm-input" rows={4} value={form.corpo ?? ''} onChange={fld('corpo')} placeholder="Article body, outline, or copy notes…" style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <button type="button" className="vw-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="vw-btn-primary">{editId ? 'Save' : 'Create Article'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,5,6,0.85)', backdropFilter: 'blur(8px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: CARD, border: `1px solid ${BDR2}`, borderRadius: 4, padding: 24, maxWidth: 360, width: '100%', margin: 16 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, color: TXT, margin: '0 0 10px' }}>Delete article?</h3>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, margin: '0 0 20px', lineHeight: 1.6 }}>This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="vw-btn-ghost" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>Cancel</button>
              <button onClick={() => { deleteArticle(deleteId!); setDeleteId(null); }}
                style={{ flex: 1, padding: '9px', background: '#EF4444', border: 'none', borderRadius: 2, color: '#fff', fontFamily: "'DM Mono', monospace", fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, cursor: 'pointer' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SeoScore({ score }: { score: 'good' | 'warn' | 'bad' }) {
  const cfg = score === 'good' ? { Icon: CheckCircle, color: '#22C55E', label: 'SEO OK' }
            : score === 'warn' ? { Icon: AlertCircle, color: '#F59E0B', label: 'SEO partial' }
            : { Icon: MinusCircle, color: '#EF4444', label: 'SEO incomplete' };
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: cfg.color }}>
      <cfg.Icon size={9} /> {cfg.label}
    </span>
  );
}

function CharCount({ len, min, max }: { len: number; min: number; max: number }) {
  const color = len === 0 ? MUTED : len >= min && len <= max ? '#22C55E' : '#F59E0B';
  return <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color, marginLeft: 6 }}>{len}/{max}</span>;
}

function Pill({ active, onClick, color, children }: { active: boolean; onClick: () => void; color: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 2, border: `1px solid ${active ? color : BDR}`, background: active ? `${color}12` : 'transparent', color: active ? color : MUTED, fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.12s' }}>
      {children}
    </button>
  );
}

function Num({ children }: { children: React.ReactNode }) {
  return <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{children}</span>;
}

function IconBtn({ icon, onClick, danger }: { icon: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick}
      style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${danger ? 'rgba(239,68,68,0.15)' : BDR}`, borderRadius: 2, background: danger ? 'rgba(239,68,68,0.05)' : 'transparent', color: danger ? '#EF4444' : MUTED, cursor: 'pointer', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.12)' : INNER; e.currentTarget.style.color = danger ? '#EF4444' : TXT; }}
      onMouseLeave={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.05)' : 'transparent'; e.currentTarget.style.color = danger ? '#EF4444' : MUTED; }}>
      {icon}
    </button>
  );
}
