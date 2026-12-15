import { api } from "./client";

export interface Holding {
  id: string;
  asset_name: string;
  asset_type: "stock" | "etf" | "mutual_fund" | "bond" | "crypto";
  ticker: string;
  quantity: number;
  average_cost: number;
  current_price: number;
  current_value: number;
  gains: number;
  gains_percent: number;
  allocation_percent: number;
}

export interface PortfolioSummary {
  total_value: number;
  total_invested: number;
  total_gains: number;
  total_gains_percent: number;
  day_change: number;
  day_change_percent: number;
  holdings_count: number;
}

export interface PortfolioResponse {
  summary: PortfolioSummary;
  holdings: Holding[];
  last_updated: string;
}

export const portfolioApi = {
  getPortfolio: async (): Promise<PortfolioResponse> => {
    const userId = typeof window !== "undefined" ? (localStorage.getItem("user_id") || "default_user") : "default_user";
    return api.get("/portfolio", { user_id: userId });
  },

  getHoldings: async (): Promise<Holding[]> => {
    const portfolio = await portfolioApi.getPortfolio();
    return portfolio.holdings || [];
  },

  getHolding: async (id: string): Promise<Holding> => {
    const holdings = await portfolioApi.getHoldings();
    const found = holdings.find((h) => h.id === id);
    if (!found) throw new Error(`Holding '${id}' not found`);
    return found;
  },

  getPerformance: async (): Promise<{
    daily_performance: Array<{ date: string; value: number }>;
    weekly_performance: Array<{ week: string; value: number }>;
    monthly_performance: Array<{ month: string; value: number }>;
  }> => {
    const userId = typeof window !== "undefined" ? (localStorage.getItem("user_id") || "default_user") : "default_user";
    return api.get("/portfolio/performance", { user_id: userId });
  },
};
