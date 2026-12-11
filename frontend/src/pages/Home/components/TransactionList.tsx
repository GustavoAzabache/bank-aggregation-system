import { ArrowDownLeft, ArrowUpRight, Inbox } from 'lucide-react';
import type { Transaction } from '@/types/statement.types';

interface TransactionListProps {
  transactions: Transaction[];
  loading: boolean;
}

const money = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatDate(iso: string) {
  return iso.slice(0, 16).replace('T', ' ');
}

function formatAmount(tx: Transaction) {
  const symbol = tx.currency === 'USD' ? 'US$' : 'S/';
  return `${symbol} ${money.format(tx.amount)}`;
}

export default function TransactionList({ transactions, loading }: TransactionListProps) {
  if (loading) {
    return (
      <p className="mt-8 text-sm text-slate-400" role="status">
        Cargando registros…
      </p>
    );
  }

  if (!transactions.length) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-xl border border-slate-800 bg-slate-800/40 px-6 py-12 text-center">
        <Inbox className="h-8 w-8 text-slate-500" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-slate-300">Sin registros todavía</p>
        <p className="mt-1 text-xs text-slate-500">
          Sube un estado de cuenta para empezar
        </p>
      </div>
    );
  }

  return (
    <ul className="mt-6 space-y-2">
      {transactions.map((tx) => {
        const income = tx.type === 'INCOME';
        const Icon = income ? ArrowDownLeft : ArrowUpRight;
        return (
          <li
            key={tx.id}
            className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-800/50 px-4 py-3 sm:gap-4"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                income ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">{tx.description}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {tx.bankName} · {formatDate(tx.transactionDate)}
              </p>
            </div>

            <span
              className={`shrink-0 text-sm font-semibold tabular-nums ${
                income ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {income ? '+' : '−'}
              {formatAmount(tx)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
