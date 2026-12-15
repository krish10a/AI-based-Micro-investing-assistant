"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sipApi, CreateSIPData, SIP, SIPCalculation } from "@/lib/api/sip";

export function useSIPCalculation() {
  const [result, setResult] = useState<SIPCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const calculate = async (
    monthlyInvestment: number,
    years: number,
    expectedReturnRate: number = 12
  ) => {
    setLoading(true);
    setError(null);
    try {
      const data = await sipApi.calculate(monthlyInvestment, years, expectedReturnRate);
      setResult(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { calculate, result, loading, error };
}

export function useSIPs() {
  return useQuery<SIP[], Error>({
    queryKey: ["sips"],
    queryFn: () => sipApi.getSIPs(),
  });
}

export function useCreateSIP() {
  const queryClient = useQueryClient();

  return useMutation<SIP, Error, CreateSIPData>({
    mutationFn: (data) => sipApi.createSIP(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sips"] });
    },
  });
}

export function usePauseSIP() {
  const queryClient = useQueryClient();

  return useMutation<SIP, Error, string>({
    mutationFn: (id) => sipApi.pauseSIP(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sips"] });
    },
  });
}

export function useResumeSIP() {
  const queryClient = useQueryClient();

  return useMutation<SIP, Error, string>({
    mutationFn: (id) => sipApi.resumeSIP(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sips"] });
    },
  });
}
