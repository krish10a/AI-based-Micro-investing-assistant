import { api } from "./client";

export interface Transaction {
  id: string;
  type: "deposit" | "withdrawal" | "purchase" | "sale" | "dividend" | "fee";
  amount: number;
  currency: string;
  asset?: string;
  quantity?: number;
  price_per_unit: number;
  timestamp: string;
  status: "pending" | "completed" | "failed";
  description?: string;
}

export interface CreateTransactionData {
  type: "deposit" | "withdrawal" | "purchase" | "sale" | "dividend" | "fee";
  amount: number;
  asset?: string;
  quantity?: number;
  price_per_unit: number;
  description?: string;
}

export interface TransactionResponse {
  transactions: Transaction[];
  total_count: number;
  page: number;
  per_page: number;
}

export const transactionsApi = {
  getTransactions: async (
    page: number = 1,
    perPage: number = 20
  ): Promise<TransactionResponse> => {
    return api.get("/transactions", { page, per_page: perPage });
  },

  getTransaction: async (id: string): Promise<Transaction> => {
    return api.get(`/transactions/${id}`);
  },

  createTransaction: async (data: CreateTransactionData): Promise<Transaction> => {
    return api.post("/transactions", data);
  },

  exportTransactions: async (
    format: "csv" | "json" | "pdf" = "csv",
    startDate?: string,
    endDate?: string
  ): Promise<Blob> => {
    return api.getBlob("/transactions/export", { format, start_date: startDate, end_date: endDate });
  },
};
