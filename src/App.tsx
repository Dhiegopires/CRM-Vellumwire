import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import { CRMProvider } from './store/CRMContext';
import Layout    from './components/Layout';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Content   from './pages/Content';
import Clients   from './pages/Clients';
import Tasks     from './pages/Tasks';
import Settings  from './pages/Settings';

function ProtectedRoute({ children, adminOnly }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={
        <ProtectedRoute><CRMProvider><Layout><Dashboard /></Layout></CRMProvider></ProtectedRoute>
      } />
      <Route path="/analytics" element={
        <ProtectedRoute><CRMProvider><Layout><Analytics /></Layout></CRMProvider></ProtectedRoute>
      } />
      <Route path="/conteudo" element={
        <ProtectedRoute><CRMProvider><Layout><Content /></Layout></CRMProvider></ProtectedRoute>
      } />
      <Route path="/clientes" element={
        <ProtectedRoute adminOnly><CRMProvider><Layout><Clients /></Layout></CRMProvider></ProtectedRoute>
      } />
      <Route path="/tarefas" element={
        <ProtectedRoute><CRMProvider><Layout><Tasks /></Layout></CRMProvider></ProtectedRoute>
      } />
      <Route path="/configuracoes" element={
        <ProtectedRoute adminOnly><CRMProvider><Layout><Settings /></Layout></CRMProvider></ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
