import { useEffect, useRef, useState } from 'react';
import { Landmark, LogOut, AlertTriangle, FileUp, ArrowLeft } from 'lucide-react';
import { statementService } from '@/services/statementService';
import type { Batch, Transaction } from '@/types/statement.types';
import DropZone from './components/DropZone';
import BatchList from './components/BatchList';
import TransactionList from './components/TransactionList';

interface HomePageProps {
  user: string;
  onLogout: () => void;
}

type View = 'list' | 'upload';

const PENDING = /PROCESSING|ACCEPTED/;
const POLL_MS = 1500;

export default function HomePage({ user, onLogout }: HomePageProps) {
  const [view, setView] = useState<View>('list');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [error, setError] = useState<string | null>(null);
  // Evita polls duplicados si el usuario suelta el mismo lote dos veces
  const polling = useRef(new Set<string>());

  useEffect(() => {
    if (view !== 'list') return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    statementService
      .list()
      .then((rows) => {
        if (!cancelled) setTransactions(rows);
      })
      .catch(() => {
        if (!cancelled) setError('No se pudieron cargar los registros.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [view]);

  function poll(batchId: string) {
    if (polling.current.has(batchId)) return;
    polling.current.add(batchId);

    const tick = async () => {
      try {
        const { status } = await statementService.status(batchId);
        setBatches((prev) =>
          prev.map((b) => (b.batchId === batchId ? { ...b, status } : b)),
        );
        if (PENDING.test(status)) {
          setTimeout(tick, POLL_MS);
          return;
        }
      } catch {
        setError('No se pudo consultar el estado del lote.');
      }
      polling.current.delete(batchId);
    };
    setTimeout(tick, POLL_MS);
  }

  async function handleFiles(files: File[]) {
    setError(null);
    try {
      const res = await statementService.upload(files);
      setBatches((prev) => [
        {
          batchId: res.batchId,
          fileName: files.map((f) => f.name).join(', '),
          status: res.status,
        },
        ...prev,
      ]);
      poll(res.batchId);
    } catch {
      setError('Falló la subida. ¿Está corriendo el backend en el puerto 8080?');
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-amber-500">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold tracking-tight">BankSync AI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-400 sm:block">{user}</span>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Cerrar sesión"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-700 text-slate-400 transition-colors duration-200 hover:bg-slate-800 hover:text-slate-200 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10">
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        {view === 'list' ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Registros</h1>
                <p className="mt-1 text-sm text-slate-400">
                  {transactions.length} movimientos guardados
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('upload')}
                className="flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-4 text-sm font-semibold text-slate-900 transition-colors duration-200 hover:bg-amber-400 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                Subir documentos
              </button>
            </div>

            <TransactionList transactions={transactions} loading={loading} />
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setView('list')}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-700 px-3 text-sm text-slate-300 transition-colors duration-200 hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver a registros
            </button>

            <h1 className="mt-6 text-xl font-semibold tracking-tight">Subir documentos</h1>
            <p className="mt-1 text-sm text-slate-400">
              Sube uno o varios archivos. El proceso es asíncrono: responde 202 y guarda en
              segundo plano.
            </p>

            <div className="mt-6">
              <DropZone onFiles={handleFiles} />
            </div>

            <BatchList batches={batches} />
          </>
        )}
      </main>
    </div>
  );
}
