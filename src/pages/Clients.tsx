import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, ExternalLink, CheckCircle } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { Client } from '../types';
import Modal from '../components/Modal';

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
    <div style={{ padding: '28px 32px', minHeight: '100%' }} className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#E6E9F2', margin: 0, letterSpacing: '-0.03em' }}>Clients</h1>
          <p style={{ fontSize: 13, color: '#4E566B', margin: '4px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            {clients.filter(c => c.status === 'ativo').length} active · {clients.length} total
          </p>
        </div>
        <GoldBtn onClick={openCreate}><Plus size={15} strokeWidth={2.5} /> New Client</GoldBtn>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#4E566B' }} />
          <input className="crm-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients…" style={{ paddingLeft: 32 }} />
        </div>
        <select className="crm-input" style={{ width: 150 }} value={statusF} onChange={e => setStatusF(e.target.value as any)}>
          <option value="">All status</option>
          <option value="ativo">Active</option>
          <option value="inativo">Inactive</option>
        </select>
        {(search || statusF) && (
          <button onClick={() => { setSearch(''); setStatusF(''); }}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0 12px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 8, color: '#4E566B', fontSize: 12, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
        {filtered.map(c => {
          const artCount = articles.filter(a => a.clienteId === c.id).length;
          const published = articles.filter(a => a.clienteId === c.id && a.status === 'publicado').length;
          return (
            <div key={c.id}
              onMouseEnter={() => setHRow(c.id)} onMouseLeave={() => setHRow(null)}
              style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: '18px', borderColor: hRow === c.id ? '#252A3D' : '#1A1E2E', transition: 'border-color 0.12s' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: '#1F2435', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#C4952A', fontFamily: 'Syne, sans-serif', flexShrink: 0 }}>
                    {c.nome.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#E6E9F2', fontFamily: 'Syne, sans-serif', lineHeight: 1.2 }}>{c.nome}</div>
                    <div style={{ fontSize: 11, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: 1 }}>{c.pais ?? ''} · {LANGUAGES.find(l => l.code === c.idioma)?.label ?? c.idioma}</div>
                  </div>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: c.status === 'ativo' ? '#22C55E' : '#4E566B', background: c.status === 'ativo' ? 'rgba(34,197,94,0.1)' : 'rgba(78,86,107,0.15)', padding: '3px 8px', borderRadius: 5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  {c.status === 'ativo' ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Info */}
              <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <a href={c.website} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#6366F1', fontFamily: '"Plus Jakarta Sans", sans-serif', textDecoration: 'none' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#818CF8'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#6366F1'; }}>
                  <ExternalLink size={11} /> {c.website.replace('https://', '')}
                </a>
                <span style={{ fontSize: 12, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{c.email}</span>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                <Stat label="Articles" value={artCount} />
                <Stat label="Published" value={published} color="#22C55E" />
                <Stat label="GA4" value={c.ga4PropertyId ? '✓' : '—'} color={c.ga4PropertyId ? '#22C55E' : '#4E566B'} />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, opacity: hRow === c.id ? 1 : 0, transition: 'opacity 0.12s' }}>
                <button onClick={() => openEdit(c)}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '7px', background: '#0D0F17', border: '1px solid #1A1E2E', borderRadius: 8, color: '#8B93AA', fontSize: 12, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'all 0.12s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#252A3D'; e.currentTarget.style.color = '#E6E9F2'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#0D0F17'; e.currentTarget.style.color = '#8B93AA'; }}>
                  <Pencil size={13} /> Edit
                </button>
                <button onClick={() => setDeleteId(c.id)}
                  style={{ width: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '7px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, color: '#EF4444', fontSize: 12, cursor: 'pointer', transition: 'all 0.12s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.06)'; }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ padding: '60px 24px', textAlign: 'center', color: '#4E566B', fontSize: 14, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>No clients found</div>
      )}

      {/* Form modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Client' : 'New Client'} subtitle="Add an international client to your agency" size="lg">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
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
                <input className="crm-input" value={form.ga4PropertyId ?? ''} onChange={fld('ga4PropertyId')} placeholder="123456789" style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }} />
                {form.ga4PropertyId && <CheckCircle size={12} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#22C55E' }} />}
              </div>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Notes</label>
              <textarea className="crm-input" rows={3} value={form.notas ?? ''} onChange={fld('notas')} placeholder="Additional notes about this client…" style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
            <GhostBtn onClick={() => setModalOpen(false)}>Cancel</GhostBtn>
            <GoldBtn type="submit">{editId ? 'Save Changes' : 'Add Client'}</GoldBtn>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#131620', border: '1px solid #252A3D', borderRadius: 12, padding: 28, maxWidth: 360, width: '100%', margin: 16 }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: '#E6E9F2', margin: '0 0 10px' }}>Delete client?</h3>
            <p style={{ fontSize: 13, color: '#8B93AA', margin: '0 0 22px', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>This will not delete their articles. This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <GhostBtn onClick={() => setDeleteId(null)}>Cancel</GhostBtn>
              <button onClick={() => { deleteClient(deleteId!); setDeleteId(null); }}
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

function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div style={{ flex: 1, background: '#0D0F17', borderRadius: 8, padding: '8px 10px' }}>
      <div style={{ fontSize: 9.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.07em', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: 3 }}>{label}</div>
      <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 16, fontWeight: 500, color: color ?? '#E6E9F2' }}>{value}</div>
    </div>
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
