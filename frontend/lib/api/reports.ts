import { api } from "./client";

export interface SummaryReport {
  period: {
    start_date: string;
    end_date: string;
  };
  portfolio_summary: {
    opening_value: number;
    closing_value: number;
    net_change: number;
    net_change_percent: number;
  };
  transactions_summary: {
    total_deposits: number;
    total_withdrawals: number;
    total_invested: number;
    total_dividends: number;
  };
  performance_metrics: {
    absolute_return: number;
    annualized_return: number;
    best_day: { date: string; return: number };
    worst_day: { date: string; return: number };
  };
}

export const reportsApi = {
  getSummaryReport: async (
    startDate?: string,
    endDate?: string
  ): Promise<SummaryReport> => {
    const userId = typeof window !== "undefined" ? (localStorage.getItem("user_id") || "default_user") : "default_user";
    return api.get("/reports/summary", { user_id: userId, start_date: startDate, end_date: endDate });
  },

  getTaxReport: async (year: number): Promise<Record<string, unknown>> => {
    return api.get(`/reports/tax/${year}`);
  },

  exportReport: async (
    type: "summary" | "tax" | "transactions" | "transaction" | "portfolio" = "summary",
    format: "pdf" | "csv" | "json" = "pdf",
    params?: Record<string, unknown>
  ): Promise<Blob> => {
    const userId = typeof window !== "undefined" ? (localStorage.getItem("user_id") || "default_user") : "default_user";
    const normalizedType = type === "transaction" ? "transactions" : type;
    const postResponse = await api.post<{ success: boolean; file_url: string; format: string }>(`/reports/export?user_id=${encodeURIComponent(userId)}`, {
      report_type: normalizedType,
      format: format,
      ...params,
    });
    
    const fileUrl = postResponse.file_url;
    // file_url is returned as relative like "/api/v1/reports/download/{id}"
    // Assuming BASE_URL is "http://localhost:8001/api/v1"
    const relativeUrl = fileUrl.startsWith("/api/v1") ? fileUrl.replace("/api/v1", "") : fileUrl;
    return api.getBlob(relativeUrl);
  },

  generateInsights: async (): Promise<Array<{
    insight: string;
    category: "performance" | "risk" | "opportunity" | "warning";
    impact: "high" | "medium" | "low";
  }>> => {
    return api.get("/reports/insights");
  },
};
