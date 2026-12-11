import { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { EventsDashboard } from './pages/EventsDashboard';
import { MyBookingsPage } from './pages/MyBookingsPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/auth" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function AppRoutes() {
  const { token } = useAuth();

  return (
    <div className="bg-dot-matrix flex min-h-screen flex-col text-zinc-950">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/auth" element={token ? <Navigate to="/" replace /> : <AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <EventsDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {token && (
        <footer className="border-t border-zinc-200 bg-white/90 py-4 text-center text-xs text-zinc-500">
          <span className="font-display font-bold text-zinc-900">KataPass</span> ·{' '}
          <span className="font-hindi text-blue-600">कातापास</span> — Built as a Software
          Craftsmanship Kata (TDD · SOLID · Atomic Transactions)
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
