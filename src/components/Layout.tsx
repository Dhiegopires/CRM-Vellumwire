import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BarChart2, FileText, CheckSquare, Users, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

const VW_LOGO = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 893.81 89.71" style={{ width: 100, fill: '#c6f135' }}>
    <polygon fill="currentColor" points="72.26 0 49.38 57.07 26.51 0 0 0 35.87 89.47 36.4 89.47 62.37 89.47 62.9 89.47 98.77 0 72.26 0"/>
    <path fill="currentColor" d="M143.74,0c-24.83,0-44.97,20.03-44.97,44.74s20.13,44.74,44.97,44.74c18.07,0,33.65-10.61,40.79-25.91h-29.18c-3.38,2.07-7.35,3.26-11.61,3.26-12.26,0-22.2-9.89-22.2-22.08s9.94-22.08,22.2-22.08c9.02,0,16.78,5.36,20.25,13.05h-26.42v17.97h50.23c.59-2.89.9-5.87.9-8.93,0-24.71-20.13-44.74-44.97-44.74Z"/>
    <rect fill="currentColor" x="206.95" y="0" width="26.79" height="89.71"/>
    <rect fill="currentColor" x="252.01" y="0" width="26.89" height="89.71"/>
    <path fill="currentColor" d="M323.91,67c3.45,0,6.46.06,11.29.06,8.77,0,15.61-9.89,15.61-22.08h.08V0h26.77v45.21h.04c0,24.71-13.56,44.74-38.27,44.74h-42.5V0h26.77l.2,67Z"/>
    <path fill="currentColor" d="M396.08,0v89.47h26.77v-49.8c0-4.91-.02-10.61-.02-16.99,4.15,0,4.75-.03,11.52-.03,12.2,0,12.08,9.89,12.08,22.08h.08v44.74h26.83v-49.8c0-4.57-.02-13.1-.02-16.96,3.97,0,6.28-.06,11.51-.06,12.2,0,12.08,9.89,12.08,22.08h.08v44.74h26.77v-44.74h.04c0-24.71-10.03-44.74-34.74-44.74h-92.99Z"/>
    <path fill="currentColor" d="M543.25,89.47V0h26.77v49.8c0,4.91-.02,10.61-.02,16.99,4.15,0,4.75.03,11.52.03,12.2,0,12.08-9.89,12.08-22.08h.08V0h26.83v49.8c0,4.57-.02,13.1-.02,16.96,3.97,0,6.28.06,11.51.06,12.2,0,12.08-9.89,12.08-22.08h.08V0h70.04v22.4h-43.26v22.34h.04c0,24.71-10.03,44.74-34.74,44.74h-92.99Z"/>
    <rect fill="currentColor" x="687.33" y="44.74" width="26.87" height="44.74"/>
    <path fill="currentColor" d="M758.82,14.67V0h-26.87v89.7h26.87v-44.74c0-12.2,23.42-22.38,35.62-22.38V0c-13.19,0-26.28,5.8-35.62,14.96Z"/>
    <path fill="currentColor" d="M848.85,0c-24.83,0-44.97,20.03-44.97,44.74s20.13,44.74,44.97,44.74c18.07,0,33.65-10.61,40.79-25.91h-29.18c-3.38,2.07-7.35,3.26-11.61,3.26-12.26,0-22.2-9.89-22.2-22.08s9.94-22.08,22.2-22.08c9.02,0,16.78,5.36,20.25,13.05h-26.42v17.97h50.23c.59-2.89.9-5.87.9-8.93,0-24.71-20.13-44.74-44.97-44.74Z"/>
  </svg>
);

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState<string | null>(null);

  const NAV_ADMIN = [
    { path: '/dashboard',     label: 'Dashboard', Icon: LayoutDashboard },
    { path: '/analytics',     label: 'Analytics', Icon: BarChart2 },
    { path: '/conteudo',      label: 'Content',   Icon: FileText },
    { path: '/clientes',      label: 'Clients',   Icon: Users },
    { path: '/tarefas',       label: 'Tasks',     Icon: CheckSquare },
    { path: '/configuracoes', label: 'Settings',  Icon: Settings },
  ];

  const NAV_CLIENT = [
    { path: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { path: '/analytics', label: 'Analytics', Icon: BarChart2 },
    { path: '/conteudo',  label: 'Content',   Icon: FileText },
    { path: '/tarefas',   label: 'Tasks',     Icon: CheckSquare },
  ];

  const NAV = user?.role === 'admin' ? NAV_ADMIN : NAV_CLIENT;

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', background: '#0c0b09' }}>
      <aside style={{ width: 220, minWidth: 220, display: 'flex', flexDirection: 'column', background: '#0c0b09', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {VW_LOGO}
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#4a4845', marginTop: 8 }}>
            CRM Platform
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ path, label, Icon }) => (
            <NavLink key={path} to={path}
              onMouseEnter={() => setHovered(path)}
              onMouseLeave={() => setHovered(null)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 2, textDecoration: 'none',
                fontSize: 13, fontWeight: isActive ? 600 : 400,
                color: isActive ? '#c6f135' : hovered === path ? '#ede9e2' : '#8a8680',
                background: isActive ? 'rgba(198,241,53,0.07)' : hovered === path ? 'rgba(255,255,255,0.03)' : 'transparent',
                borderLeft: isActive ? '2px solid #c6f135' : '2px solid transparent',
                transition: 'all 0.12s',
                fontFamily: "'DM Mono', monospace",
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              })}>
              {({ isActive }) => (
                <>
                  <Icon size={14} strokeWidth={isActive ? 2 : 1.5}
                    style={{ color: isActive ? '#c6f135' : hovered === path ? '#ede9e2' : '#8a8680', flexShrink: 0 }} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '12px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px' }}>
            <div style={{ width: 28, height: 28, borderRadius: 2, background: 'rgba(198,241,53,0.08)', border: '1px solid rgba(198,241,53,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, color: '#c6f135', fontFamily: "'DM Mono', monospace", flexShrink: 0 }}>
              {user?.initials ?? '??'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#ede9e2', fontFamily: "'Syne', sans-serif", lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.nome}</div>
              <div style={{ fontSize: 11, color: '#4a4845', fontFamily: "'DM Mono', monospace", marginTop: 1, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{user?.role}</div>
            </div>
            <button onClick={handleLogout} title="Sign out"
              style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', borderRadius: 2, cursor: 'pointer', color: '#4a4845', transition: 'all 0.12s', flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.color = '#EF4444'; }}
              onMouseLeave={e => { e.currentTarget.style.color = '#4a4845'; }}>
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto', minWidth: 0, background: '#0c0b09' }}>
        {children}
      </main>
    </div>
  );
}
