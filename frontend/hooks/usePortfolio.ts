"use client";

import { useQuery } from "@tanstack/react-query";
import { portfolioApi, PortfolioResponse, Holding } from "@/lib/api/portfolio";

export function usePortfolio() {
  return useQuery<PortfolioResponse, Error>({
    queryKey: ["portfolio"],
    queryFn: () => portfolioApi.getPortfolio(),
  });
}

export function useHoldings() {
  return useQuery<Holding[], Error>({
    queryKey: ["holdings"],
    queryFn: () => portfolioApi.getHoldings(),
  });
}

export function usePortfolioPerformance() {
  return useQuery<{
    daily_performance: Array<{ date: string; value: number }>;
    weekly_performance: Array<{ week: string; value: number }>;
    monthly_performance: Array<{ month: string; value: number }>;
  }, Error>({
    queryKey: ["portfolio", "performance"],
    queryFn: () => portfolioApi.getPerformance(),
  });
}
