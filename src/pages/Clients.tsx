import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, ExternalLink, CheckCircle } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { Client } from '../types';
import Modal from '../components/Modal';

const CARD  = '#141310';
const INNER = '#1c1a17';
const BDR   = 'rgba(255,255,255,0.06)';
const BDR2  = 'rgba(255,255,255,0.12)';
const TXT   = '#ede9e2';
const TXT2  = '#8a8680';
const MUTED = '#4a4845';
const LIME  = '#c6f135';

const COUNTRIES = ['USA','UK','Brazil','Germany','France','Sweden','Spain','Canada','Australia','Netherlands','Portugal','Other'];
const LANGUAGES = [{ code: 'en', label: 'English' },{ code: 'pt', label: 'Portuguese' },{ code: 'de', label: 'German' },{ code: 'fr', label: 'French' },{ code: 'sv', label: 'Swedish' },{ code: 'es', label: 'Spanish' }];

type Form = Omit<Client, 'id' | 'dataCadastro'>;
const EMPTY: Form = { nome: '', website: '', email: '', ga4PropertyId: '', status: 'ativo', responsavel: '', pais: 'USA', idioma: 'en', notas: '' };

export default function Clients() {
  const { clients, articles, addClient, updateClient, deleteClient } = useCRM();
  const [search,    setSearch]    = useState('');
  const [statusF,   setStatusF]   = useState<'ativo'|'inativo'|''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [deleteId,  setDeleteId]  = useState<string | null>(null);
  const [form,      setForm]      = useState<Form>(EMPTY);
  const [hRow,      setHRow]      = useState<string | null>(null);

  const filtered = clients.filter(c => {
    const q = search.toLowerCase();
    return (!q || c.nome.toLowerCase().includes(q) || c.website.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
      && (!statusF || c.status === statusF);
  });

  function openCreate() { setForm(EMPTY); setEditId(null); setModalOpen(true); }
  function openEdit(c: Client) {
    const { id, dataCadastro, ...rest } = c;
    setForm(rest); setEditId(c.id); setModalOpen(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editId) updateClient(editId, form); else addClient(form);
    setModalOpen(false);
  }
  const fld = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ padding: '28px 32px', minHeight: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontWeight: 400, fontSize: 28, color: TXT, margin: 0, letterSpacing: '-0.01em' }}>Clients</h1>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, margin: '6px 0 0' }}>
            {clients.filter(c => c.status === 'ativo').length} active · {clients.length} total
          </p>
        </div>
        <button className="vw-btn-primary" onClick={openCreate}><Plus size={13} strokeWidth={2.5} /> New Client</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={12} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: MUTED }} />
          <input className="crm-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients…" style={{ paddingLeft: 32 }} />
        </div>
        <select className="crm-input" style={{ width: 150 }} value={statusF} onChange={e => setStatusF(e.target.value as any)}>
          <option value="">All status</option>
          <option value="ativo">Active</option>
          <option value="inativo">Inactive</option>
        </select>
        {(search || statusF) && (
          <button onClick={() => { setSearch(''); setStatusF(''); }} className="vw-btn-ghost" style={{ padding: '9px 14px' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 8 }}>
        {filtered.map(c => {
          const artCount  = articles.filter(a => a.clienteId === c.id).length;
          const published = articles.filter(a => a.clienteId === c.id && a.status === 'publicado').length;
          const isHovered = hRow === c.id;
          return (
            <div key={c.id}
              onMouseEnter={() => setHRow(c.id)} onMouseLeave={() => setHRow(null)}
              style={{ background: CARD, border: `1px solid ${isHovered ? BDR2 : BDR}`, borderRadius: 4, padding: 20, transition: 'border-color 0.12s', position: 'relative' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 2, background: INNER, border: `1px solid ${BDR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Mono', monospace", fontSize: 13, fontWeight: 500, color: LIME, flexShrink: 0 }}>
                    {c.nome.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 600, color: TXT, lineHeight: 1.2 }}>{c.nome}</div>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, marginTop: 2 }}>{c.pais ?? ''} · {LANGUAGES.find(l => l.code === c.idioma)?.label ?? c.idioma}</div>
                  </div>
                </div>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: c.status === 'ativo' ? '#22C55E' : MUTED, background: c.status === 'ativo' ? 'rgba(34,197,94,0.08)' : 'rgba(74,72,69,0.2)', padding: '3px 7px', borderRadius: 2 }}>
                  {c.status === 'ativo' ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Info */}
              <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <a href={c.website} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: "'DM Mono', monospace", fontSize: 12, color: LIME, textDecoration: 'none', letterSpacing: '0.04em' }}>
                  <ExternalLink size={11} /> {c.website.replace('https://', '')}
                </a>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED }}>{c.email}</span>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                <Stat label="Articles"  value={artCount} />
                <Stat label="Published" value={published} color="#22C55E" />
                <Stat label="GA4"       value={c.ga4PropertyId ? '✓' : '—'} color={c.ga4PropertyId ? '#22C55E' : MUTED} />
              </div>

              {/* Actions — fade in on hover */}
              <div style={{ display: 'flex', gap: 8, opacity: isHovered ? 1 : 0, transition: 'opacity 0.12s' }}>
                <button onClick={() => openEdit(c)} className="vw-btn-ghost" style={{ flex: 1, padding: '7px', fontSize: 12 }}>
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => setDeleteId(c.id)}
                  style={{ width: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 2, color: '#EF4444', cursor: 'pointer', transition: 'background 0.12s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.05)'; }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ padding: '60px 24px', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: 14, color: MUTED, letterSpacing: '0.08em' }}>No clients found</div>
      )}

      {/* Form modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Client' : 'New Client'} subtitle="International client account" size="lg">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Company Name *</label>
              <input className="crm-input" required value={form.nome} onChange={fld('nome')} placeholder="Client company name" />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Website *</label>
              <input className="crm-input" required type="url" value={form.website} onChange={fld('website')} placeholder="https://example.com" />
            </div>
            <div>
              <label className="crm-label">Email *</label>
              <input className="crm-input" required type="email" value={form.email} onChange={fld('email')} placeholder="contact@client.com" />
            </div>
            <div>
              <label className="crm-label">Status</label>
              <select className="crm-input" value={form.status} onChange={fld('status')}>
                <option value="ativo">Active</option>
                <option value="inativo">Inactive</option>
              </select>
            </div>
            <div>
              <label className="crm-label">Country</label>
              <select className="crm-input" value={form.pais ?? ''} onChange={fld('pais')}>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="crm-label">Language</label>
              <select className="crm-input" value={form.idioma ?? 'en'} onChange={fld('idioma')}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="crm-label">Account Manager</label>
              <input className="crm-input" value={form.responsavel} onChange={fld('responsavel')} placeholder="Your name" />
            </div>
            <div>
              <label className="crm-label">GA4 Property ID</label>
              <div style={{ position: 'relative' }}>
                <input className="crm-input" value={form.ga4PropertyId ?? ''} onChange={fld('ga4PropertyId')} placeholder="123456789" style={{ fontFamily: "'DM Mono', monospace", fontSize: 14 }} />
                {form.ga4PropertyId && <CheckCircle size={12} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#22C55E' }} />}
              </div>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Notes</label>
              <textarea className="crm-input" rows={3} value={form.notas ?? ''} onChange={fld('notas')} placeholder="Additional notes…" style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <button type="button" className="vw-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="vw-btn-primary">{editId ? 'Save Changes' : 'Add Client'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,5,6,0.85)', backdropFilter: 'blur(8px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: CARD, border: `1px solid ${BDR2}`, borderRadius: 4, padding: 24, maxWidth: 360, width: '100%', margin: 16 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, color: TXT, margin: '0 0 10px' }}>Delete client?</h3>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, margin: '0 0 20px', lineHeight: 1.6 }}>This will not delete their articles. This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="vw-btn-ghost" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>Cancel</button>
              <button onClick={() => { deleteClient(deleteId!); setDeleteId(null); }}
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

function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div style={{ flex: 1, background: INNER, borderRadius: 2, padding: '10px 12px' }}>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: MUTED, marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 16, fontWeight: 500, color: color ?? TXT }}>{value}</div>
    </div>
  );
}
