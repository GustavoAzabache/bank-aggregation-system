import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { Batch } from '@/types/statement.types';

interface BatchListProps {
  batches: Batch[];
}

function statusStyle(status: string) {
  if (status.startsWith('COMPLETED')) return { icon: CheckCircle2, cls: 'text-emerald-400' };
  if (status.startsWith('FAILED')) return { icon: XCircle, cls: 'text-red-400' };
  return { icon: Loader2, cls: 'text-amber-400 animate-spin' };
}

export default function BatchList({ batches }: BatchListProps) {
  if (!batches.length) return null;

  return (
    <section aria-label="Lotes de ingestión" className="mt-6">
      <h2 className="text-sm font-semibold text-slate-300">Lotes</h2>
      <ul className="mt-3 space-y-2">
        {batches.map((batch) => {
          const { icon: Icon, cls } = statusStyle(batch.status);
          return (
            <li
              key={batch.batchId}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-800/50 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-200">
                  {batch.fileName}
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-500">
                  {batch.batchId.slice(0, 8)}
                </p>
              </div>
              <span className={`flex shrink-0 items-center gap-2 text-sm ${cls}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[14rem] truncate">{batch.status}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
