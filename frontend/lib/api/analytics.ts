import { api } from "./client";

export interface PortfolioGrowth {
  current_value: number;
  initial_value: number;
  total_gains: number;
  returns_percent: number;
  yearly_data: Array<{
    year: number;
    value: number;
    gains: number;
  }>;
}

export interface RiskMetrics {
  sharpe_ratio: number;
  sortino_ratio: number;
  max_drawdown: number;
  beta: number;
  alpha: number;
  standard_deviation: number;
  var_95: number; // Value at Risk 95%
}

export interface MarketContext {
  nifty_50: number;
  sensex: number;
  sentiment: "bullish" | "bearish" | "neutral";
  sp500_change: number;
  nasdaq_change: number;
  sector_performance: Array<{
    sector: string;
    change: number;
  }>;
  volatility_index: number;
}

export const analyticsApi = {
  getPortfolioGrowth: async (monthlyInvestment: number = 0, currentCorpus: number = 0, userSegment: string = "Balanced Planner"): Promise<PortfolioGrowth> => {
    return api.get(`/analytics/portfolio-growth?monthly_investment=${monthlyInvestment}&current_corpus=${currentCorpus}&user_segment=${encodeURIComponent(userSegment)}`);
  },

  getRiskMetrics: async (userSegment: string = "Balanced Planner"): Promise<RiskMetrics> => {
    return api.get(`/analytics/risk-metrics?user_segment=${encodeURIComponent(userSegment)}`);
  },

  getMarketContext: async (): Promise<MarketContext> => {
    return api.get("/analytics/market-context");
  },

  getAssetAllocation: async (userSegment: string = "Balanced Planner"): Promise<Array<{
    asset_class: string;
    percentage: number;
    value: number;
  }>> => {
    return api.get(`/analytics/asset-allocation?user_segment=${encodeURIComponent(userSegment)}`);
  },
};
