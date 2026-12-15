import { api } from "./client";

export interface UserProfile {
  user_id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  kyc_verified?: boolean;
  segment?: string;
  risk_tolerance?: string;
  created_at: string;
  updated_at?: string;
}

export interface UserProfileUpdate {
  first_name?: string;
  last_name?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  risk_tolerance?: string;
}

export interface FinancialOnlyOnboardingData {
  // Financial profile only - only numeric fields
  income: number;
  dependents: number;
  rent: number;
  loan_repayment: number;
  insurance: number;
  groceries: number;
  transport: number;
  eating_out: number;
  entertainment: number;
  utilities: number;
  healthcare: number;
  education: number;
  miscellaneous: number;
}

export interface OnboardingData {
  // Identity information
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  address?: string;

  // Financial profile
  income: number;
  dependents: number;
  rent: number;
  loan_repayment: number;
  insurance: number;
  groceries: number;
  transport: number;
  eating_out: number;
  entertainment: number;
  utilities: number;
  healthcare: number;
  education: number;
  miscellaneous: number;
}

export const userApi = {
  getProfile: async (): Promise<UserProfile> => {
    return api.get("/users/me");
  },

  updateProfile: async (data: UserProfileUpdate): Promise<UserProfile> => {
    return api.put("/users/me", data);
  },

  async onboard(data: OnboardingData): Promise<UserProfile> {
    return api.post("/users/onboard", data);
  },

  async onboardFinancialOnly(data: FinancialOnlyOnboardingData): Promise<UserProfile> {
    return api.post("/users/onboard-financial", data);
  },

  getOnboardingStatus: async (): Promise<{ is_onboarded: boolean }> => {
    return api.get("/users/onboarding/status");
  },

  getUserAnalysis: async (): Promise<Record<string, unknown>> => {
    return api.get("/users/analysis");
  },

  deleteAccount: async (userId: string): Promise<void> => {
    return api.delete(`/users/${userId}`);
  },
};