import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, Check } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { Task, TaskPriority, TaskStatus } from '../types';
import Modal from '../components/Modal';

type Form = Omit<Task, 'id' | 'dataCriacao'>;
const EMPTY: Form = { titulo: '', descricao: '', prioridade: 'media', status: 'pendente', responsavel: '', prazo: '', articleId: '', clienteId: '' };

const PC: Record<TaskPriority, string> = { baixa: '#6B7280', media: '#6366F1', alta: '#F59E0B', urgente: '#EF4444' };
const PL: Record<TaskPriority, string> = { baixa: 'Low', media: 'Medium', alta: 'High', urgente: 'Urgent' };
const SL: Record<TaskStatus, string>   = { pendente: 'Pending', em_andamento: 'In Progress', concluida: 'Done', cancelada: 'Cancelled' };
const SC: Record<TaskStatus, string>   = { pendente: '#8B93AA', em_andamento: '#6366F1', concluida: '#22C55E', cancelada: '#4E566B' };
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
    <div style={{ padding: '28px 32px', minHeight: '100%' }} className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#E6E9F2', margin: 0, letterSpacing: '-0.03em' }}>Tasks</h1>
          <p style={{ fontSize: 13, color: '#4E566B', margin: '4px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            {pendingCount} pending · {doneCount} done{urgentCount > 0 && <> · <span style={{ color: '#EF4444', fontWeight: 600 }}>{urgentCount} urgent</span></>}
          </p>
        </div>
        <Btn onClick={openCreate}><Plus size={15} strokeWidth={2.5} /> New Task</Btn>
      </div>

      {/* Status cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
        {(Object.keys(SL) as TaskStatus[]).map(s => {
          const count = tasks.filter(t => t.status === s).length;
          return (
            <div key={s} onClick={() => setStatusF(statusF === s ? '' : s)}
              style={{ background: '#131620', border: `1px solid ${statusF === s ? SC[s] : '#1A1E2E'}`, borderRadius: 9, padding: '11px 14px', cursor: 'pointer', transition: 'border-color 0.12s' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: 5 }}>{SL[s]}</div>
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 22, fontWeight: 500, color: statusF === s ? SC[s] : '#E6E9F2' }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#4E566B' }} />
          <input className="crm-input" type="text" placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
        </div>
        <select className="crm-input" value={statusF} onChange={e => setStatusF(e.target.value as TaskStatus | '')} style={{ width: 160 }}>
          <option value="">All status</option>
          {(Object.keys(SL) as TaskStatus[]).map(s => <option key={s} value={s}>{SL[s]}</option>)}
        </select>
        <select className="crm-input" value={prioF} onChange={e => setPrioF(e.target.value as TaskPriority | '')} style={{ width: 145 }}>
          <option value="">All priority</option>
          {(Object.keys(PL) as TaskPriority[]).map(p => <option key={p} value={p}>{PL[p]}</option>)}
        </select>
        {(search || statusF || prioF) && (
          <button onClick={() => { setSearch(''); setStatusF(''); setPrioF(''); }}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0 13px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 8, color: '#4E566B', fontSize: 12, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1A1E2E' }}>
              {['Task', 'Priority', 'Status', 'Assigned', 'Due', ''].map(h => (
                <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 10.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{h}</th>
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
                  style={{ borderBottom: '1px solid #0D0F17', background: hRow === t.id ? '#181C28' : 'transparent', transition: 'background 0.1s', opacity: isComplete ? 0.55 : 1 }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <button onClick={() => updateTask(t.id, { status: NEXT[t.status] })}
                        style={{ width: 18, height: 18, borderRadius: 4, border: `1.5px solid ${isComplete ? '#22C55E' : '#252A3D'}`, background: isComplete ? '#22C55E' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, marginTop: 2, transition: 'all 0.12s' }}>
                        {isComplete && <Check size={10} style={{ color: '#0D0F17' }} strokeWidth={3} />}
                      </button>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: isComplete ? '#4E566B' : '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif', textDecoration: isComplete ? 'line-through' : 'none' }}>{t.titulo}</div>
                        {linkedArticle && <div style={{ fontSize: 11, color: '#4E566B', marginTop: 2, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Article: {linkedArticle.titulo.slice(0, 50)}{linkedArticle.titulo.length > 50 ? '…' : ''}</div>}
                        {t.descricao && !linkedArticle && <div style={{ fontSize: 11, color: '#4E566B', marginTop: 2, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{t.descricao.slice(0, 60)}{t.descricao.length > 60 ? '…' : ''}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: PC[t.prioridade], background: `${PC[t.prioridade]}18`, padding: '3px 8px', borderRadius: 5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{PL[t.prioridade]}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => updateTask(t.id, { status: NEXT[t.status] })}
                      style={{ fontSize: 11.5, fontWeight: 600, color: SC[t.status], background: `${SC[t.status]}18`, padding: '3px 9px', borderRadius: 5, fontFamily: '"Plus Jakarta Sans", sans-serif', border: 'none', cursor: 'pointer' }}>
                      {SL[t.status]}
                    </button>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 12.5, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{t.responsavel || '—'}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 12, fontFamily: '"JetBrains Mono", monospace', color: isOverdue ? '#EF4444' : '#4E566B' }}>
                      {t.prazo ? new Date(t.prazo + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }) : '—'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, opacity: hRow === t.id ? 1 : 0, transition: 'opacity 0.1s' }}>
                      <IconBtn icon={<Pencil size={13} />} onClick={() => openEdit(t)} />
                      <IconBtn icon={<Trash2 size={13} />} onClick={() => setDeleteId(t.id)} danger />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: '52px 24px', textAlign: 'center', color: '#4E566B', fontSize: 14, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>No tasks found</div>
        )}
      </div>

      {/* Form modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Task' : 'New Task'} subtitle="Create and assign tasks to your team" size="lg">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
            <Ghost onClick={() => setModalOpen(false)}>Cancel</Ghost>
            <Btn type="submit">{editId ? 'Save' : 'Create Task'}</Btn>
          </div>
        </form>
      </Modal>

      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#131620', border: '1px solid #252A3D', borderRadius: 12, padding: 28, maxWidth: 360, width: '100%', margin: 16 }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: '#E6E9F2', margin: '0 0 10px' }}>Delete task?</h3>
            <p style={{ fontSize: 13, color: '#8B93AA', margin: '0 0 22px', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <Ghost onClick={() => setDeleteId(null)}>Cancel</Ghost>
              <button onClick={() => { deleteTask(deleteId!); setDeleteId(null); }}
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

function IconBtn({ icon, onClick, danger }: { icon: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick}
      style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${danger ? 'rgba(239,68,68,0.2)' : '#1A1E2E'}`, borderRadius: 7, background: danger ? 'rgba(239,68,68,0.06)' : '#0D0F17', color: danger ? '#EF4444' : '#4E566B', cursor: 'pointer', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.15)' : '#252A3D'; e.currentTarget.style.color = danger ? '#EF4444' : '#E6E9F2'; }}
      onMouseLeave={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.06)' : '#0D0F17'; e.currentTarget.style.color = danger ? '#EF4444' : '#4E566B'; }}
    >{icon}</button>
  );
}
function Btn({ children, onClick, type }: { children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit' }) {
  return (
    <button type={type ?? 'button'} onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', background: '#C4952A', border: 'none', borderRadius: 9, color: '#0D0F17', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'background 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#E8B84B'; }}
      onMouseLeave={e => { e.currentTarget.style.background = '#C4952A'; }}>
      {children}
    </button>
  );
}
function Ghost({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{ flex: 1, padding: '9px 14px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 9, color: '#8B93AA', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'all 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#1F2435'; e.currentTarget.style.color = '#E6E9F2'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8B93AA'; }}>
      {children}
    </button>
  );
}
