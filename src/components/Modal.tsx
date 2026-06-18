import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const MAX_W = { sm: 420, md: 560, lg: 740, xl: 980 };

export default function Modal({ isOpen, onClose, title, subtitle, children, size = 'md' }: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(4,5,6,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <div style={{ width: '100%', maxWidth: MAX_W[size], background: '#141310', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.7)' }}>
        {/* Accent line */}
        <div style={{ height: 2, background: '#c6f135' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 26px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 17, color: '#ede9e2', margin: 0, lineHeight: 1.2 }}>{title}</h2>
            {subtitle && <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4845', margin: '4px 0 0' }}>{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            style={{ width: 28, height: 28, border: '1px solid rgba(255,255,255,0.06)', background: 'transparent', borderRadius: 2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4a4845', transition: 'all 0.12s' }}
            onMouseEnter={e => { const t = e.currentTarget; t.style.borderColor = 'rgba(255,255,255,0.12)'; t.style.color = '#ede9e2'; }}
            onMouseLeave={e => { const t = e.currentTarget; t.style.borderColor = 'rgba(255,255,255,0.06)'; t.style.color = '#4a4845'; }}
          >
            <X size={13} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 26, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
