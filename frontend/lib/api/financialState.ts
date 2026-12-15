import { api } from "./client";
import { isValidNumber, isValidString } from "@/lib/utils/validation";

/**
 * Canonical Financial State Interface
 * This represents the single source of truth for all financial data in the application
 */
export interface CanonicalFinancialState {
  // Core financial metrics
  monthly_income: number;
  monthly_expenses: number;
  monthly_savings: number;
  savings_rate: number; // 0-1
  emergency_fund_corpus: number;

  // Expense breakdown
  essentials_total: number;
  obligations_total: number;
  lifestyle_total: number;
  future_capacity_total: number;

  // Ratios
  expense_ratio: number;
  essential_expense_ratio: number;
  discretionary_expense_ratio: number;
  fixed_obligation_ratio: number;

  // Financial state classification
  financial_state: string; // Matches FinancialState enum values
  financial_health_score: number; // 0-100
  alerts: Array<{
    type?: string;
    severity?: "critical" | "warning" | "info" | string;
    message?: string;
  }>;

  // Goals and allocations
  goals: Array<{
    id: string;
    name: string;
    target_amount: number;
    current_amount: number;
    monthly_suggested_contribution: number;
    priority: string;
    description: string;
    achieved: boolean;
    category?: string;
    timeline_months?: number;
    target_date?: string;
  }>;

  // Portfolio allocation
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

  // User profile info
  user_segment: string;
  segment_explanation: string;
  risk_tolerance: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  risk_level: { label: string; color: string; description: string };
  investment_appetite: string;
  recommended_plan: string;

  // Reasoning
  reasoning: {
    why_this_fits: string[];
    watch_out: string[];
    next_step: string;
  };

  // Metadata
  last_updated: string;
  data_completeness: number; // 0-100 percentage
  has_real_data: boolean;
}

/**
 * Financial State Service
 * Provides a single source of truth for all financial data in the application
 */
interface RawAnalysisResponse {
  financial_snapshot?: {
    monthly_income?: number;
    monthly_expenses?: number;
    monthly_savings?: number;
    savings_rate?: number;
    emergency_fund_corpus?: number;
    expense_ratio?: number;
    essential_expense_ratio?: number;
    discretionary_expense_ratio?: number;
    fixed_obligation_ratio?: number;
  };
  expense_summary?: {
    essentials?: { total?: number };
    obligations?: { total?: number };
    lifestyle?: { total?: number };
    future_capacity?: { total?: number };
  };
  segment?: string;
  health_score?: { total_score?: number };
  alerts?: CanonicalFinancialState['alerts'];
  portfolio?: CanonicalFinancialState['portfolio'];
  suggested_monthly_investment?: number;
  profile?: {
    user_segment?: string;
    segment_explanation?: string;
    suggested_monthly_investment?: number;
    risk_tolerance?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    date_of_birth?: string;
    address?: string;
    risk_level?: CanonicalFinancialState['risk_level'];
    investment_appetite?: string;
    recommended_plan?: string;
  };
  risk_level?: CanonicalFinancialState['risk_level'];
  investment_appetite?: string;
  recommended_plan?: string;
  reasoning?: CanonicalFinancialState['reasoning'];
}

interface RawGoalsResponse {
  goals?: CanonicalFinancialState['goals'];
}

interface RawUserProfileResponse {
  first_name?: string;
  last_name?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  risk_tolerance?: string;
  user_segment?: string;
  segment?: string;
}

export const financialStateApi = {
  /**
   * Fetch the canonical financial state from the backend
   * This consolidates data from multiple endpoints into one coherent state
   */
  getCanonicalFinancialState: async (): Promise<CanonicalFinancialState> => {
    try {
      const [analysisResult, goalsResult, profileResult] = await Promise.allSettled([
        api.get<RawAnalysisResponse>('/users/analysis'),
        api.get<RawGoalsResponse>('/goals?sort_by=priority&sort_order=desc'),
        api.get<RawUserProfileResponse>('/users/me'),
      ]);

      const analysisResponse = analysisResult.status === 'fulfilled' ? analysisResult.value : null;
      const goalsResponse = goalsResult.status === 'fulfilled' ? goalsResult.value : null;
      const profileResponse = profileResult.status === 'fulfilled' ? profileResult.value : null;

      if (!analysisResponse && !goalsResponse && !profileResponse) {
        const firstRejected = [analysisResult, goalsResult, profileResult].find(
          (r): r is PromiseRejectedResult => r.status === 'rejected'
        );
        const errStatus = (firstRejected?.reason as { status?: number } | undefined)?.status;
        if (firstRejected && errStatus && errStatus !== 401 && errStatus !== 404) {
          throw firstRejected.reason;
        }
        return getEmptyFinancialState();
      }

      // Construct the canonical state
      const canonicalState: CanonicalFinancialState = {
        // Core financial metrics from analysis
        monthly_income: analysisResponse?.financial_snapshot?.monthly_income || 0,
        monthly_expenses: analysisResponse?.financial_snapshot?.monthly_expenses || 0,
        monthly_savings: analysisResponse?.financial_snapshot?.monthly_savings ||
                         Math.max(0, (analysisResponse?.financial_snapshot?.monthly_income || 0) -
                                (analysisResponse?.financial_snapshot?.monthly_expenses || 0)),
        savings_rate: analysisResponse?.financial_snapshot?.savings_rate || 0,
        emergency_fund_corpus: analysisResponse?.financial_snapshot?.emergency_fund_corpus || 0,

        // Expense breakdown
        essentials_total: analysisResponse?.expense_summary?.essentials?.total || 0,
        obligations_total: analysisResponse?.expense_summary?.obligations?.total || 0,
        lifestyle_total: analysisResponse?.expense_summary?.lifestyle?.total || 0,
        future_capacity_total: analysisResponse?.expense_summary?.future_capacity?.total || 0,

        // Ratios
        expense_ratio: analysisResponse?.financial_snapshot?.expense_ratio || 0,
        essential_expense_ratio: analysisResponse?.financial_snapshot?.essential_expense_ratio || 0,
        discretionary_expense_ratio: analysisResponse?.financial_snapshot?.discretionary_expense_ratio || 0,
        fixed_obligation_ratio: analysisResponse?.financial_snapshot?.fixed_obligation_ratio || 0,

        // Financial state classification
        financial_state: analysisResponse?.segment || analysisResponse?.profile?.user_segment || "Stable Builder",
        financial_health_score: analysisResponse?.health_score?.total_score || 0,
        alerts: analysisResponse?.alerts || [],

        // Goals and allocations
        goals: goalsResponse?.goals || [],

        // Portfolio allocation
        portfolio: {
          primary_action: analysisResponse?.portfolio?.primary_action ||
                         "Start investing consistently",
          total_monthly_investment: analysisResponse?.portfolio?.total_monthly_investment ||
                                   analysisResponse?.profile?.suggested_monthly_investment ||
                                   analysisResponse?.suggested_monthly_investment ||
                                   Math.max(0, (analysisResponse?.financial_snapshot?.monthly_income || 0) -
                                     (analysisResponse?.financial_snapshot?.monthly_expenses || 0)),
          allocations: analysisResponse?.portfolio?.allocations || []
        },

        // User profile info
        user_segment: analysisResponse?.profile?.user_segment || analysisResponse?.segment || "Stable Builder",
        segment_explanation: analysisResponse?.profile?.segment_explanation || "We're still analyzing your specific profile to provide a detailed explanation.",
        risk_tolerance: analysisResponse?.profile?.risk_tolerance || profileResponse?.risk_tolerance || "moderate",
        first_name: analysisResponse?.profile?.first_name || profileResponse?.first_name,
        last_name: analysisResponse?.profile?.last_name || profileResponse?.last_name,
        phone: analysisResponse?.profile?.phone || profileResponse?.phone,
        date_of_birth: analysisResponse?.profile?.date_of_birth || profileResponse?.date_of_birth,
        address: analysisResponse?.profile?.address || profileResponse?.address,
        risk_level: analysisResponse?.profile?.risk_level || analysisResponse?.risk_level || { label: "MEDIUM", color: "warning", description: "Balanced" },
        investment_appetite: analysisResponse?.profile?.investment_appetite || analysisResponse?.investment_appetite || "Medium",
        recommended_plan: analysisResponse?.profile?.recommended_plan || analysisResponse?.recommended_plan || "Balanced Investment Approach",

        // Reasoning
        reasoning: analysisResponse?.reasoning || {
          why_this_fits: ["Complete your profile to get personalized insights"],
          watch_out: ["Your financial data is incomplete"],
          next_step: "Complete your profile to see personalized recommendations"
        },

        // Metadata
        last_updated: new Date().toISOString(),
        data_completeness: calculateDataCompleteness(analysisResponse, goalsResponse, profileResponse),
        has_real_data: Boolean(analysisResponse?.financial_snapshot)
      };

      return canonicalState;
    } catch (error) {
      return getEmptyFinancialState();
    }
  },

  /**
   * Subscribe to financial state updates
   * In a production app, this would use WebSocket or polling
   * For now, we'll return a promise that resolves with current state
   */
  subscribe: async (callback: (state: CanonicalFinancialState) => void): Promise<() => void> => {
    // Initial call with current state
    const state = await financialStateApi.getCanonicalFinancialState();
    callback(state);

    // Return unsubscribe function (noop for now, would disable actual subscription)
    return () => {};
  }
};

/**
 * Calculate data completeness percentage based on available data
 */
function calculateDataCompleteness(
  analysis: RawAnalysisResponse | null,
  goals: RawGoalsResponse | null,
  profile: RawUserProfileResponse | null
): number {
  let score = 0;
  const totalChecks = 5; // Adjust based on what's actually needed

  // Check analysis data (core metrics needed for dashboard)
  if (analysis?.financial_snapshot?.monthly_income !== undefined) score++;
  if (analysis?.financial_snapshot?.monthly_expenses !== undefined) score++;
  if (analysis?.segment || analysis?.profile?.user_segment) score++;
  if (analysis?.health_score?.total_score !== undefined) score++;

  // Check if we have at least some profile data (name or segment)
  if (profile?.first_name || profile?.user_segment) score++;

  // Note: Removed strict expense_summary check as it's derived from financial_snapshot
  // and goals are optional for basic dashboard function

  return Math.round((score / totalChecks) * 100);
}

/**
 * Returns an empty financial state with default values
 */
export function getEmptyFinancialState(): CanonicalFinancialState {
  return {
    monthly_income: 0,
    monthly_expenses: 0,
    monthly_savings: 0,
    savings_rate: 0,
    essentials_total: 0,
    obligations_total: 0,
    lifestyle_total: 0,
    future_capacity_total: 0,
    emergency_fund_corpus: 0,
    expense_ratio: 0,
    essential_expense_ratio: 0,
    discretionary_expense_ratio: 0,
    fixed_obligation_ratio: 0,
    financial_state: "Unknown",
    financial_health_score: 0,
    goals: [],
    portfolio: {
      primary_action: "Complete your profile to see recommendations",
      total_monthly_investment: 0,
      allocations: []
    },
    user_segment: "Unknown",
    segment_explanation: "Complete your profile to get personalized insights",
    risk_tolerance: "moderate",
    first_name: undefined,
    risk_level: { label: "UNKNOWN", color: "info", description: "Unknown" },
    investment_appetite: "Unknown",
    recommended_plan: "Complete your profile",
    reasoning: {
      why_this_fits: ["Complete your profile to get personalized insights"],
      watch_out: ["Your financial data is incomplete"],
      next_step: "Complete your profile to see personalized recommendations"
    },
  alerts: [],
  last_updated: new Date().toISOString(),
  data_completeness: 0,
  has_real_data: false
  };
}
