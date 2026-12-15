import { api } from "./client";

export interface AnalysisRequest {
  income: number;
  rent?: number;
  loan_repayment?: number;
  insurance?: number;
  groceries?: number;
  transport?: number;
  eating_out?: number;
  entertainment?: number;
  utilities?: number;
  healthcare?: number;
  education?: number;
  miscellaneous?: number;
  dependents?: number;
  emergency_fund_corpus?: number;
  goals?: string[];
  skip_explanation?: boolean;
}

export interface FinancialSnapshot {
  monthly_income: number;
  monthly_expenses: number;
  monthly_savings: number;
  savings_rate: number;
  expense_ratio: number;
  essential_ratio: number;
  obligations_ratio: number;
  lifestyle_ratio: number;
}

export interface ExpenseCategory {
  total: number;
  items: Record<string, number>;
}

export interface AnalysisResponse {
  profile: {
    user_segment: string;
    risk_level: {
      label: string;
      color: string;
      description?: string;
    };
    suggested_monthly_investment: number;
    investment_appetite: string;
    recommended_plan: string;
    segment_explanation?: string;
  };
  financial_snapshot: FinancialSnapshot;
  expense_summary?: {
    essentials: ExpenseCategory;
    obligations: ExpenseCategory;
    lifestyle: ExpenseCategory;
    future_capacity: ExpenseCategory;
  };
  portfolio: {
    primary_action: string;
    total_monthly_investment: number;
    allocations: Array<{
      goal_name: string;
      amount: number;
      percentage: number;
      description: string;
      priority: string;
    }>;
  };
  health_score: {
    total_score: number;
    rating: string;
    breakdown: Record<string, number>;
  };
  insights: Array<{
    category: string;
    severity: string;
    message: string;
    recommendation: string;
  }>;
  alerts: Array<{
    type: string;
    severity: string;
    message: string;
  }>;
  reasoning?: {
    why_this_fits: string[];
    watch_out: string[];
    next_step: string;
  };
}

export interface DeepDiveMetrics {
  savings_potential: number;
  debt_to_income: number;
  emergency_fund_status: string;
  investment_readiness: number;
}

export const analysisApi = {
  getAnalysis: async (data: AnalysisRequest): Promise<AnalysisResponse> => {
    const { skip_explanation, ...body } = data;
    return api.post(`/analyze-user${skip_explanation ? "?skip_explanation=true" : ""}`, body);
  },
};
