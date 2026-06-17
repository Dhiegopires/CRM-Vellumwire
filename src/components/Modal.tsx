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
      style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(4,5,10,0.82)', backdropFilter: 'blur(8px)' }}
      className="animate-overlay-in"
    >
      <div
        style={{ width: '100%', maxWidth: MAX_W[size], background: '#131620', border: '1px solid #1A1E2E', borderRadius: 13, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
        className="animate-slide-up"
      >
        {/* Gold accent bar */}
        <div style={{ height: 2, background: 'linear-gradient(90deg, #C4952A 0%, #E8B84B 50%, #C4952A 100%)' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #1A1E2E' }}>
          <div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: '#E6E9F2', margin: 0, lineHeight: 1.2 }}>{title}</h2>
            {subtitle && <p style={{ fontSize: 12, color: '#4E566B', margin: '3px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            style={{ width: 30, height: 30, border: 'none', background: 'transparent', borderRadius: 7, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4E566B', transition: 'all 0.12s' }}
            onMouseEnter={e => { const t = e.currentTarget; t.style.background = '#1F2435'; t.style.color = '#E6E9F2'; }}
            onMouseLeave={e => { const t = e.currentTarget; t.style.background = 'transparent'; t.style.color = '#4E566B'; }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 24, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
