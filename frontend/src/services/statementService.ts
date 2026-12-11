import type {
  BatchStatusResponse,
  IngestionResponse,
  Transaction,
} from '@/types/statement.types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export const statementService = {
  list: () => request<Transaction[]>('/api/v1/statements'),
  upload: (files: File[]) => {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    return request<IngestionResponse>('/api/v1/statements/upload', {
      method: 'POST',
      body,
    });
  },
  status: (batchId: string) =>
    request<BatchStatusResponse>(`/api/v1/statements/status/${batchId}`),
};
