export interface IngestionResponse {
  batchId: string;
  status: string;
  message: string;
  acceptedAt: string;
}

export interface BatchStatusResponse {
  batchId: string;
  status: string;
}

export interface Batch {
  batchId: string;
  fileName: string;
  status: string;
}

export interface Transaction {
  id: string;
  bankName: string;
  transactionDate: string;
  description: string;
  amount: number;
  currency: 'PEN' | 'USD';
  type: 'INCOME' | 'EXPENSE';
}
