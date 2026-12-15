"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsApi, PortfolioGrowth, RiskMetrics, MarketContext } from "@/lib/api/analytics";

export function usePortfolioGrowth() {
  return useQuery<PortfolioGrowth, Error>({
    queryKey: ["portfolioGrowth"],
    queryFn: () => analyticsApi.getPortfolioGrowth(),
  });
}

export function useRiskMetrics() {
  return useQuery<RiskMetrics, Error>({
    queryKey: ["riskMetrics"],
    queryFn: () => analyticsApi.getRiskMetrics(),
  });
}

export function useMarketContext() {
  return useQuery<MarketContext, Error>({
    queryKey: ["marketContext"],
    queryFn: () => analyticsApi.getMarketContext(),
  });
}

export function useAssetAllocation() {
  return useQuery<Array<{ asset_class: string; percentage: number; value: number }>, Error>({
    queryKey: ["assetAllocation"],
    queryFn: () => analyticsApi.getAssetAllocation(),
  });
}
