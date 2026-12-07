import React, { useEffect, useState } from 'react';
import { Lock, LogIn, AlertTriangle } from 'lucide-react';
import { DominicaLogo } from './DominicaLogo';

// El usuario y la contraseña se revisan en el servidor (/api/login).
// Aquí no se guarda ninguna credencial.

export async function fetchStaffSession(): Promise<boolean> {
  try {
    const res = await fetch('/api/session', { credentials: 'same-origin' });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.authenticated === true;
  } catch {
    return false;
  }
}

export async function logoutStaff(): Promise<void> {
  try {
    await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
  } catch {
    /* sin conexión: la sesión vence sola */
  }
}

interface StaffLoginProps {
  onSuccess: () => void;
}

export const StaffLogin: React.FC<StaffLoginProps> = ({ onSuccess }) => {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [lockedSeconds, setLockedSeconds] = useState(0);

  // Cuenta regresiva cuando el servidor bloquea por demasiados intentos.
  useEffect(() => {
    if (lockedSeconds <= 0) return;
    const t = setTimeout(() => setLockedSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [lockedSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking || lockedSeconds > 0) return;
    setChecking(true);
    setError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user, password })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        onSuccess();
        return;
      }
      setPassword('');
      if (res.status === 429) {
        setLockedSeconds(Number(data?.retryAfter) || 60);
      }
      setError(data?.error || 'No se pudo iniciar sesión.');
    } catch {
      setError('Sin conexión con el servidor. Intenta de nuevo.');
    } finally {
      setChecking(false);
    }
  };

  const locked = lockedSeconds > 0;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#403F3F] flex items-center justify-center p-6 font-sans">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-5"
      >
        <div className="flex justify-center">
          <DominicaLogo variant="vertical" size="md" textColor="#403F3F" emblemColor="#1400B9" />
        </div>

        <div className="text-center space-y-1">
          <div className="w-11 h-11 bg-[#1400B9]/10 text-[#1400B9] rounded-2xl flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-base font-bold text-stone-900">Punto de venta</h1>
          <p className="text-xs text-stone-500">Acceso solo para personal de Dominica Brunch</p>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-bold text-stone-700">Usuario</span>
          <input
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
            required
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold text-stone-700">Contraseña</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1400B9]"
            required
          />
        </label>

        {error && (
          <div className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{locked ? `Demasiados intentos. Espera ${lockedSeconds} segundos.` : error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={checking || locked}
          className="w-full flex items-center justify-center gap-2 bg-[#1400B9] text-white text-sm font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60"
        >
          <LogIn className="w-4 h-4" />
          <span>{checking ? 'Revisando…' : 'Entrar'}</span>
        </button>

        <a href="/" className="block text-center text-xs text-stone-500 hover:text-[#1400B9]">
          Volver al menú
        </a>
      </form>
    </div>
  );
};
