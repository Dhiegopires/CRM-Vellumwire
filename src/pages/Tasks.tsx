import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, Check } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { Task, TaskPriority, TaskStatus } from '../types';
import Modal from '../components/Modal';

const CARD  = '#141310';
const INNER = '#1c1a17';
const BDR   = 'rgba(255,255,255,0.06)';
const BDR2  = 'rgba(255,255,255,0.12)';
const TXT   = '#ede9e2';
const TXT2  = '#8a8680';
const MUTED = '#4a4845';
const LIME  = '#c6f135';

type Form = Omit<Task, 'id' | 'dataCriacao'>;
const EMPTY: Form = { titulo: '', descricao: '', prioridade: 'media', status: 'pendente', responsavel: '', prazo: '', articleId: '', clienteId: '' };

const PC: Record<TaskPriority, string> = { baixa: MUTED, media: '#6366F1', alta: '#F59E0B', urgente: '#EF4444' };
const PL: Record<TaskPriority, string> = { baixa: 'Low', media: 'Medium', alta: 'High', urgente: 'Urgent' };
const SL: Record<TaskStatus, string>   = { pendente: 'Pending', em_andamento: 'In Progress', concluida: 'Done', cancelada: 'Cancelled' };
const SC: Record<TaskStatus, string>   = { pendente: TXT2, em_andamento: '#6366F1', concluida: '#22C55E', cancelada: MUTED };
const NEXT: Record<TaskStatus, TaskStatus> = { pendente: 'em_andamento', em_andamento: 'concluida', concluida: 'pendente', cancelada: 'pendente' };

export default function Tasks() {
  const { tasks, clients, articles, addTask, updateTask, deleteTask } = useCRM();
  const [search,    setSearch]    = useState('');
  const [statusF,   setStatusF]   = useState<TaskStatus | ''>('');
  const [prioF,     setPrioF]     = useState<TaskPriority | ''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [deleteId,  setDeleteId]  = useState<string | null>(null);
  const [form,      setForm]      = useState<Form>(EMPTY);
  const [hRow,      setHRow]      = useState<string | null>(null);

  const filtered = tasks.filter(t => {
    const q = search.toLowerCase();
    return (!q || t.titulo.toLowerCase().includes(q) || t.responsavel.toLowerCase().includes(q))
      && (!statusF || t.status === statusF)
      && (!prioF || t.prioridade === prioF);
  }).sort((a, b) => {
    const po: Record<TaskPriority, number> = { urgente: 0, alta: 1, media: 2, baixa: 3 };
    if (a.status === 'concluida' && b.status !== 'concluida') return 1;
    if (b.status === 'concluida' && a.status !== 'concluida') return -1;
    return po[a.prioridade] - po[b.prioridade];
  });

  function openCreate() { setForm(EMPTY); setEditId(null); setModalOpen(true); }
  function openEdit(t: Task) {
    const { id, dataCriacao, ...rest } = t;
    setForm(rest); setEditId(t.id); setModalOpen(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editId) updateTask(editId, form); else addTask(form);
    setModalOpen(false);
  }
  const fld = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const pendingCount = tasks.filter(t => t.status === 'pendente').length;
  const doneCount    = tasks.filter(t => t.status === 'concluida').length;
  const urgentCount  = tasks.filter(t => t.prioridade === 'urgente' && t.status !== 'concluida').length;

  return (
    <div style={{ padding: '28px 32px', minHeight: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontWeight: 400, fontSize: 28, color: TXT, margin: 0, letterSpacing: '-0.01em' }}>Tasks</h1>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, margin: '6px 0 0' }}>
            {pendingCount} pending · {doneCount} done{urgentCount > 0 && <> · <span style={{ color: '#EF4444' }}>{urgentCount} urgent</span></>}
          </p>
        </div>
        <button className="vw-btn-primary" onClick={openCreate}><Plus size={13} strokeWidth={2.5} /> New Task</button>
      </div>

      {/* Status cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 22 }}>
        {(Object.keys(SL) as TaskStatus[]).map(s => {
          const count = tasks.filter(t => t.status === s).length;
          const active = statusF === s;
          return (
            <div key={s} onClick={() => setStatusF(active ? '' : s)}
              style={{ background: CARD, border: `1px solid ${active ? SC[s] : BDR}`, borderRadius: 4, padding: '16px 18px', cursor: 'pointer', transition: 'border-color 0.12s' }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, marginBottom: 6 }}>{SL[s]}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 24, fontWeight: 500, color: active ? SC[s] : TXT }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={12} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: MUTED }} />
          <input className="crm-input" type="text" placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
        </div>
        <select className="crm-input" value={statusF} onChange={e => setStatusF(e.target.value as TaskStatus | '')} style={{ width: 155 }}>
          <option value="">All status</option>
          {(Object.keys(SL) as TaskStatus[]).map(s => <option key={s} value={s}>{SL[s]}</option>)}
        </select>
        <select className="crm-input" value={prioF} onChange={e => setPrioF(e.target.value as TaskPriority | '')} style={{ width: 140 }}>
          <option value="">All priority</option>
          {(Object.keys(PL) as TaskPriority[]).map(p => <option key={p} value={p}>{PL[p]}</option>)}
        </select>
        {(search || statusF || prioF) && (
          <button onClick={() => { setSearch(''); setStatusF(''); setPrioF(''); }} className="vw-btn-ghost" style={{ padding: '9px 14px' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${BDR}` }}>
              {['Task', 'Priority', 'Status', 'Assigned', 'Due', ''].map(h => (
                <th key={h} style={{ padding: '13px 16px', textAlign: 'left', fontFamily: "'DM Mono', monospace", fontSize: 11, fontWeight: 500, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.12em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => {
              const isComplete = t.status === 'concluida';
              const isOverdue  = t.prazo && new Date(t.prazo) < new Date() && !isComplete;
              const linkedArticle = t.articleId ? articles.find(a => a.id === t.articleId) : null;
              return (
                <tr key={t.id} onMouseEnter={() => setHRow(t.id)} onMouseLeave={() => setHRow(null)}
                  style={{ borderBottom: `1px solid ${BDR}`, background: hRow === t.id ? INNER : 'transparent', transition: 'background 0.1s', opacity: isComplete ? 0.5 : 1 }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <button onClick={() => updateTask(t.id, { status: NEXT[t.status] })}
                        style={{ width: 16, height: 16, borderRadius: 2, border: `1.5px solid ${isComplete ? '#22C55E' : BDR2}`, background: isComplete ? '#22C55E' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, marginTop: 3, transition: 'all 0.12s' }}>
                        {isComplete && <Check size={9} style={{ color: '#0c0b09' }} strokeWidth={3} />}
                      </button>
                      <div>
                        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 500, color: isComplete ? MUTED : TXT, textDecoration: isComplete ? 'line-through' : 'none' }}>{t.titulo}</div>
                        {linkedArticle && <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, marginTop: 2 }}>Article: {linkedArticle.titulo.slice(0, 50)}{linkedArticle.titulo.length > 50 ? '…' : ''}</div>}
                        {t.descricao && !linkedArticle && <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, marginTop: 2 }}>{t.descricao.slice(0, 60)}{t.descricao.length > 60 ? '…' : ''}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: PC[t.prioridade], background: `${PC[t.prioridade]}14`, padding: '3px 7px', borderRadius: 2 }}>{PL[t.prioridade]}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button onClick={() => updateTask(t.id, { status: NEXT[t.status] })}
                      style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: SC[t.status], background: `${SC[t.status]}14`, padding: '3px 8px', borderRadius: 2, border: 'none', cursor: 'pointer' }}>
                      {SL[t.status]}
                    </button>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2 }}>{t.responsavel || '—'}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: isOverdue ? '#EF4444' : MUTED }}>
                      {t.prazo ? new Date(t.prazo + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }) : '—'}
                    </span>
                  </td>
                  <td style={{ padding: '11px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 5, opacity: hRow === t.id ? 1 : 0, transition: 'opacity 0.1s' }}>
                      <IconBtn icon={<Pencil size={12} />} onClick={() => openEdit(t)} />
                      <IconBtn icon={<Trash2 size={12} />} onClick={() => setDeleteId(t.id)} danger />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: '52px 24px', textAlign: 'center', fontFamily: "'DM Mono', monospace", fontSize: 14, color: MUTED, letterSpacing: '0.08em' }}>No tasks found</div>
        )}
      </div>

      {/* Form modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Task' : 'New Task'} subtitle="Create and assign tasks" size="lg">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Title *</label>
              <input className="crm-input" required value={form.titulo} onChange={fld('titulo')} placeholder="Describe the task briefly" />
            </div>
            <div>
              <label className="crm-label">Priority</label>
              <select className="crm-input" value={form.prioridade} onChange={fld('prioridade')}>
                {(Object.keys(PL) as TaskPriority[]).map(p => <option key={p} value={p}>{PL[p]}</option>)}
              </select>
            </div>
            <div>
              <label className="crm-label">Status</label>
              <select className="crm-input" value={form.status} onChange={fld('status')}>
                {(Object.keys(SL) as TaskStatus[]).map(s => <option key={s} value={s}>{SL[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="crm-label">Assigned To</label>
              <input className="crm-input" value={form.responsavel} onChange={fld('responsavel')} placeholder="Name" />
            </div>
            <div>
              <label className="crm-label">Due Date</label>
              <input className="crm-input" type="date" value={form.prazo ?? ''} onChange={fld('prazo')} />
            </div>
            <div>
              <label className="crm-label">Related Article</label>
              <select className="crm-input" value={form.articleId ?? ''} onChange={fld('articleId')}>
                <option value="">None</option>
                {articles.map(a => {
                  const c = clients.find(cl => cl.id === a.clienteId);
                  return <option key={a.id} value={a.id}>{a.titulo.slice(0, 40)}{a.titulo.length > 40 ? '…' : ''}{c ? ` — ${c.nome}` : ''}</option>;
                })}
              </select>
            </div>
            <div>
              <label className="crm-label">Related Client</label>
              <select className="crm-input" value={form.clienteId ?? ''} onChange={fld('clienteId')}>
                <option value="">None</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="crm-label">Description</label>
              <textarea className="crm-input" rows={3} value={form.descricao ?? ''} onChange={fld('descricao')} placeholder="Additional details…" style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <button type="button" className="vw-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="vw-btn-primary">{editId ? 'Save' : 'Create Task'}</button>
          </div>
        </form>
      </Modal>

      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,5,6,0.85)', backdropFilter: 'blur(8px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: CARD, border: `1px solid ${BDR2}`, borderRadius: 4, padding: 24, maxWidth: 360, width: '100%', margin: 16 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, color: TXT, margin: '0 0 10px' }}>Delete task?</h3>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, margin: '0 0 20px', lineHeight: 1.6 }}>This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="vw-btn-ghost" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>Cancel</button>
              <button onClick={() => { deleteTask(deleteId!); setDeleteId(null); }}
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

function IconBtn({ icon, onClick, danger }: { icon: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick}
      style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${danger ? 'rgba(239,68,68,0.15)' : BDR}`, borderRadius: 2, background: danger ? 'rgba(239,68,68,0.05)' : 'transparent', color: danger ? '#EF4444' : MUTED, cursor: 'pointer', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.12)' : INNER; e.currentTarget.style.color = danger ? '#EF4444' : TXT; }}
      onMouseLeave={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.05)' : 'transparent'; e.currentTarget.style.color = danger ? '#EF4444' : MUTED; }}
    >{icon}</button>
  );
}
