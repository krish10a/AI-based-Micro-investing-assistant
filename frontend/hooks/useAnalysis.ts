"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { analysisApi, DeepDiveMetrics, AnalysisResponse, AnalysisRequest } from "@/lib/api";
import { userApi } from "@/lib/api/user";

export function useAnalyzeUser() {
  return useMutation<AnalysisResponse, Error, AnalysisRequest>({
    mutationFn: (data) => analysisApi.getAnalysis(data),
  });
}

export function useDeepDiveAnalysis() {
  return useQuery<DeepDiveMetrics, Error>({
    queryKey: ["deepDive"],
    queryFn: async () => {
      const raw = await userApi.getUserAnalysis();
      const snapshot = (raw.financial_snapshot as Record<string, number> | undefined) || {};
      const health = (raw.health_score as Record<string, number> | undefined) || {};
      const income = Number(snapshot.monthly_income || 0);
      const savings = Number(snapshot.monthly_savings || 0);
      const fixedRatio = Number(snapshot.fixed_obligation_ratio || 0);
      const efCorpus = Number(snapshot.emergency_fund_corpus || 0);
      const expenses = Number(snapshot.monthly_expenses || 0);
      const efMonths = expenses > 0 ? efCorpus / expenses : 0;

      return {
        savings_potential: Math.max(0, Math.round(savings)),
        debt_to_income: Math.round(fixedRatio * 100),
        emergency_fund_status:
          efMonths >= 6 ? "funded" : efMonths >= 3 ? "building" : efMonths > 0 ? "low" : "unfunded",
        investment_readiness: Math.round(Number(health.total_score || 0)),
      };
    },
  });
}
