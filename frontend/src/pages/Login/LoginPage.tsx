import { useState } from 'react';
import { Landmark, ArrowRight } from 'lucide-react';

interface LoginPageProps {
  onLogin: (name: string) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [name, setName] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) onLogin(trimmed);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-amber-500">
            <Landmark className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">BankSync AI</h1>
          <p className="mt-1 text-sm text-slate-400">
            Agregador financiero reactivo con tool calling
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-800 bg-slate-800/60 p-6 shadow-xl"
        >
          <label htmlFor="username" className="block text-sm font-medium text-slate-300">
            Nombre de usuario
          </label>
          <input
            id="username"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            placeholder="Ej. gustavo"
            className="mt-2 h-11 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-500 text-sm font-semibold text-slate-900 transition-colors duration-200 hover:bg-amber-400 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ingresar
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">
            Sesión local: no hay autenticación en el backend
          </p>
        </form>
      </div>
    </main>
  );
}
