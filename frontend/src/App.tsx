import { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { EventsDashboard } from './pages/EventsDashboard';
import { HomePage } from './pages/HomePage';
import { MyBookingsPage } from './pages/MyBookingsPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/auth" replace />;
  if (user?.role !== 'admin') return <Navigate to="/events" replace />;
  return <>{children}</>;
}

export function AppRoutes() {
  const { token } = useAuth();

  return (
    <div className="bg-dot-grid flex min-h-screen flex-col text-zinc-950">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={token ? <Navigate to="/events" replace /> : <AuthPage />} />
          <Route
            path="/events"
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
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 border-x border-zinc-200 px-6 py-4 text-xs text-zinc-600">
          <div>
            <span className="font-display font-extrabold text-zinc-950">Kata</span> ·{' '}
            <span className="font-hindi font-semibold text-blue-600">काता</span> — Event Ticket
            Booking System
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span>Concerts · Conferences · Sports · Theatre</span>
            <span className="text-zinc-300">|</span>
            <span>
              Made by{' '}
              <a
                href="https://ashish-patil-portfolio.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-600 underline decoration-blue-300 underline-offset-2 transition hover:text-blue-700"
              >
                Ashish
              </a>
            </span>
          </div>
        </div>
      </footer>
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
