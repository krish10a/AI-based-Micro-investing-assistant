import { api } from "./client";

export interface SIPCalculation {
  monthly_investment: number;
  years: number;
  expected_return: number;
  future_value: number;
  total_invested: number;
  total_growth: number;
  growth_percentage: number;
  formatted_future_value: string;
  formatted_total_invested: string;
}

export interface SIP {
  id: string;
  amount: number;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  start_date: string;
  end_date?: string;
  status: "active" | "paused" | "completed" | "cancelled";
  investment_option: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSIPData {
  amount: number;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  start_date: string;
  investment_option: string;
}

export const sipApi = {
  calculate: async (
    monthlyInvestment: number,
    years: number,
    expectedReturnRate: number = 12
  ): Promise<SIPCalculation> => {
    return api.post("/calculate-sip", {
      monthly_investment: monthlyInvestment,
      years,
      expected_return: expectedReturnRate,
    });
  },

  getSIPs: async (): Promise<SIP[]> => {
    return api.get("/sips");
  },

  createSIP: async (data: CreateSIPData): Promise<SIP> => {
    return api.post("/sips", data);
  },

  updateSIP: async (id: string, data: Partial<CreateSIPData>): Promise<SIP> => {
    return api.put(`/sips/${id}`, data);
  },

  pauseSIP: async (id: string): Promise<SIP> => {
    return api.post(`/sips/${id}/pause`);
  },

  resumeSIP: async (id: string): Promise<SIP> => {
    return api.post(`/sips/${id}/resume`);
  },

  deleteSIP: async (id: string): Promise<void> => {
    return api.delete(`/sips/${id}`);
  },
};
