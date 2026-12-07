import React, { useState } from 'react';
import { Lock, LogIn, AlertTriangle } from 'lucide-react';
import { DominicaLogo } from './DominicaLogo';

// Acceso al punto de venta (/delpuntodeventa).
// Se guarda solo el hash SHA-256 de "usuario:contraseña", no la contraseña.
// Para cambiarla, genera el nuevo hash (ver README) y reemplaza este valor.
const STAFF_CREDENTIAL_HASH =
  '7af24a718f0675fd664cfc267c580b060c7928424e905fae7aca0e9f5cda3b87';

const SESSION_KEY = 'domenica_staff_session';
const SESSION_HOURS = 12;
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 60;

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hasStaffSession(): boolean {
  try {
    const expires = Number(sessionStorage.getItem(SESSION_KEY) || '0');
    return expires > Date.now();
  } catch {
    return false;
  }
}

export function clearStaffSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* sin acceso a sessionStorage */
  }
}

interface StaffLoginProps {
  onSuccess: () => void;
}

export const StaffLogin: React.FC<StaffLoginProps> = ({ onSuccess }) => {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setError(`Demasiados intentos. Espera ${secs} segundos.`);
      return;
    }

    setChecking(true);
    const hash = await sha256(`${user.trim().toLowerCase()}:${password}`);
    setChecking(false);

    if (hash === STAFF_CREDENTIAL_HASH) {
      sessionStorage.setItem(
        SESSION_KEY,
        String(Date.now() + SESSION_HOURS * 60 * 60 * 1000)
      );
      setError(null);
      onSuccess();
      return;
    }

    const next = attempts + 1;
    setPassword('');
    if (next >= MAX_ATTEMPTS) {
      setAttempts(0);
      setLockedUntil(Date.now() + LOCK_SECONDS * 1000);
      setError(`Demasiados intentos. Espera ${LOCK_SECONDS} segundos.`);
    } else {
      setAttempts(next);
      setError('Usuario o contraseña incorrectos.');
    }
  };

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
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={checking}
          className="w-full flex items-center justify-center gap-2 bg-[#1400B9] text-white text-sm font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60"
        >
          <LogIn className="w-4 h-4" />
          <span>Entrar</span>
        </button>

        <a href="/" className="block text-center text-xs text-stone-500 hover:text-[#1400B9]">
          Volver al menú
        </a>
      </form>
    </div>
  );
};
