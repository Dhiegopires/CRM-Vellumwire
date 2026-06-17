import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, CheckCircle, AlertCircle, MinusCircle } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { useAuth } from '../store/AuthContext';
import { Article, ArticleStatus } from '../types';
import Modal from '../components/Modal';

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
  agendado: '#A855F7', publicado: '#22C55E', arquivado: '#4E566B',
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
    <div style={{ padding: '28px 32px', minHeight: '100%' }} className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#E6E9F2', margin: 0, letterSpacing: '-0.03em' }}>Content</h1>
          <p style={{ fontSize: 13, color: '#4E566B', margin: '4px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            {visibleArticles.length} articles · {visibleArticles.filter(a => a.status === 'publicado').length} published
          </p>
        </div>
        <GoldBtn onClick={openCreate}><Plus size={15} strokeWidth={2.5} /> New Article</GoldBtn>
      </div>

      {/* Status pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Pill active={statusF === ''} onClick={() => setStatusF('')} color="#8B93AA">
          All <Num>{visibleArticles.length}</Num>
        </Pill>
        {statusCounts.filter(sc => sc.n > 0 || statusF === sc.s).map(({ s, n }) => (
          <Pill key={s} active={statusF === s} onClick={() => setStatusF(statusF === s ? '' : s)} color={SC[s]}>
            {SL[s]} <Num>{n}</Num>
          </Pill>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#4E566B' }} />
          <input className="crm-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles…" style={{ paddingLeft: 32 }} />
        </div>
        {user?.role === 'admin' && (
          <select className="crm-input" style={{ width: 200 }} value={clientF} onChange={e => setClientF(e.target.value)}>
            <option value="">All clients</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        )}
        {(search || statusF || clientF) && (
          <button onClick={() => { setSearch(''); setStatusF(''); setClientF(''); }}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0 12px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 8, color: '#4E566B', fontSize: 12, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Article cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(a => {
          const client = clients.find(c => c.id === a.clienteId);
          const score  = seoScore(a);
          return (
            <div key={a.id}
              onMouseEnter={() => setHCard(a.id)} onMouseLeave={() => setHCard(null)}
              style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: '16px 18px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, transition: 'border-color 0.12s', borderColor: hCard === a.id ? '#252A3D' : '#1A1E2E' }}>
              <div style={{ minWidth: 0 }}>
                {/* Row 1: client + status */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                  <span style={{ fontSize: 11, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{client?.nome}</span>
                  <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#252A3D' }} />
                  <button onClick={() => updateArticle(a.id, { status: NEXT_S[a.status] })}
                    style={{ fontSize: 11, fontWeight: 700, color: SC[a.status], background: `${SC[a.status]}18`, padding: '2px 8px', borderRadius: 5, border: 'none', cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {SL[a.status]}
                  </button>
                  {/* SEO score */}
                  <SeoScore score={score} />
                </div>
                {/* Title */}
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#E6E9F2', fontFamily: 'Syne, sans-serif', marginBottom: 4, lineHeight: 1.3 }}>{a.titulo}</div>
                {/* Meta desc */}
                {a.metaDescricao && (
                  <div style={{ fontSize: 12.5, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.5, marginBottom: 6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {a.metaDescricao}
                  </div>
                )}
                {/* Keywords */}
                {a.palavrasChave.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {a.palavrasChave.slice(0, 4).map(kw => (
                      <span key={kw} style={{ fontSize: 10.5, color: '#6366F1', background: 'rgba(99,102,241,0.1)', padding: '2px 7px', borderRadius: 4, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{kw}</span>
                    ))}
                    {a.palavrasChave.length > 4 && <span style={{ fontSize: 10.5, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>+{a.palavrasChave.length - 4}</span>}
                  </div>
                )}
              </div>
              {/* Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', gap: 6, opacity: hCard === a.id ? 1 : 0, transition: 'opacity 0.12s' }}>
                  <IconBtn icon={<Pencil size={13} />} onClick={() => openEdit(a)} />
                  <IconBtn icon={<Trash2 size={13} />} onClick={() => setDeleteId(a.id)} danger />
                </div>
                {a.dataPublicacao && (
                  <span style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: '#4E566B', whiteSpace: 'nowrap' }}>
                    {new Date(a.dataPublicacao + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ padding: '52px 24px', textAlign: 'center', color: '#4E566B', fontSize: 14, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            No articles found
          </div>
        )}
      </div>

      {/* Form modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Article' : 'New Article'} subtitle="SEO-optimized content for your clients" size="xl">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* Title */}
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Title *</label>
              <input className="crm-input" required value={form.titulo} onChange={fld('titulo')} placeholder="Your article title" />
            </div>
            {/* Slug */}
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Slug</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: '#4E566B', fontFamily: '"JetBrains Mono", monospace' }}>/blog/</span>
                <input className="crm-input" value={form.slug} onChange={fld('slug')} placeholder="url-friendly-slug" style={{ paddingLeft: 52, fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }} />
              </div>
            </div>
            {/* Meta title */}
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Meta Title <CharCount len={form.metaTitulo.length} min={30} max={60} /></label>
              <input className="crm-input" value={form.metaTitulo} onChange={fld('metaTitulo')} placeholder="SEO title for search engines (30–60 chars)" />
            </div>
            {/* Meta description */}
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Meta Description <CharCount len={form.metaDescricao.length} min={120} max={160} /></label>
              <textarea className="crm-input" rows={3} value={form.metaDescricao} onChange={fld('metaDescricao')} placeholder="SEO description shown in Google results (120–160 chars)" style={{ resize: 'vertical' }} />
            </div>
            {/* Keywords */}
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Keywords</label>
              <input className="crm-input" value={kwInput} onChange={e => setKwInput(e.target.value)} placeholder="SEO, content marketing, digital agency (comma separated)" />
            </div>
            {/* Client */}
            {user?.role === 'admin' && (
              <div>
                <label className="crm-label">Client *</label>
                <select className="crm-input" required value={form.clienteId} onChange={fld('clienteId')}>
                  <option value="">Select client</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
            )}
            {/* Status */}
            <div>
              <label className="crm-label">Status</label>
              <select className="crm-input" value={form.status} onChange={fld('status')}>
                {(Object.keys(SL) as ArticleStatus[]).map(s => <option key={s} value={s}>{SL[s]}</option>)}
              </select>
            </div>
            {/* Publish date */}
            <div>
              <label className="crm-label">Publish Date</label>
              <input className="crm-input" type="date" value={form.dataPublicacao ?? ''} onChange={fld('dataPublicacao')} />
            </div>
            {/* Responsible */}
            <div>
              <label className="crm-label">Assigned To</label>
              <input className="crm-input" value={form.responsavel} onChange={fld('responsavel')} placeholder="Name" />
            </div>
            {/* Body */}
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Body / Notes</label>
              <textarea className="crm-input" rows={4} value={form.corpo ?? ''} onChange={fld('corpo')} placeholder="Article body, outline, or copy notes…" style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
            <GhostBtn onClick={() => setModalOpen(false)}>Cancel</GhostBtn>
            <GoldBtn type="submit">{editId ? 'Save' : 'Create Article'}</GoldBtn>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#131620', border: '1px solid #252A3D', borderRadius: 12, padding: 28, maxWidth: 360, width: '100%', margin: 16 }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: '#E6E9F2', margin: '0 0 10px' }}>Delete article?</h3>
            <p style={{ fontSize: 13, color: '#8B93AA', margin: '0 0 22px', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <GhostBtn onClick={() => setDeleteId(null)}>Cancel</GhostBtn>
              <button onClick={() => { deleteArticle(deleteId!); setDeleteId(null); }}
                style={{ flex: 1, padding: '9px', background: '#EF4444', border: 'none', borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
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
    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10.5, color: cfg.color, fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
      <cfg.Icon size={10} /> {cfg.label}
    </span>
  );
}

function CharCount({ len, min, max }: { len: number; min: number; max: number }) {
  const color = len === 0 ? '#4E566B' : len >= min && len <= max ? '#22C55E' : '#F59E0B';
  return <span style={{ fontSize: 9.5, fontFamily: '"JetBrains Mono", monospace', color, marginLeft: 6 }}>{len}/{max}</span>;
}

function Pill({ active, onClick, color, children }: { active: boolean; onClick: () => void; color: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, border: `1px solid ${active ? color : '#1A1E2E'}`, background: active ? `${color}12` : 'transparent', color: active ? color : '#4E566B', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'all 0.12s' }}>
      {children}
    </button>
  );
}

function Num({ children }: { children: React.ReactNode }) {
  return <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11 }}>{children}</span>;
}

function IconBtn({ icon, onClick, danger }: { icon: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick}
      style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${danger ? 'rgba(239,68,68,0.2)' : '#1A1E2E'}`, borderRadius: 7, background: danger ? 'rgba(239,68,68,0.06)' : '#0D0F17', color: danger ? '#EF4444' : '#4E566B', cursor: 'pointer', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.15)' : '#252A3D'; e.currentTarget.style.color = danger ? '#EF4444' : '#E6E9F2'; }}
      onMouseLeave={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.06)' : '#0D0F17'; e.currentTarget.style.color = danger ? '#EF4444' : '#4E566B'; }}>
      {icon}
    </button>
  );
}

function GoldBtn({ children, onClick, type }: { children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit' }) {
  return (
    <button type={type ?? 'button'} onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', background: '#C4952A', border: 'none', borderRadius: 9, color: '#0D0F17', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'background 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#E8B84B'; }}
      onMouseLeave={e => { e.currentTarget.style.background = '#C4952A'; }}>
      {children}
    </button>
  );
}

function GhostBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{ flex: 1, padding: '9px 14px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 9, color: '#8B93AA', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#1F2435'; e.currentTarget.style.color = '#E6E9F2'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8B93AA'; }}>
      {children}
    </button>
  );
}
