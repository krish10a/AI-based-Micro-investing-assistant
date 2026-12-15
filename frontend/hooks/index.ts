// Auth hooks
export { useLogin, useRegister, useLogout, useCurrentUser, useGuestLogin } from "./useAuth";

// Goals hooks
export { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal, useGoal } from "./useGoals";

// Analysis hooks
export { useAnalyzeUser, useDeepDiveAnalysis } from "./useAnalysis";

// SIP hooks
export { useSIPCalculation, useSIPs, useCreateSIP, usePauseSIP, useResumeSIP } from "./useSIP";

// Portfolio hooks
export { usePortfolio, useHoldings, usePortfolioPerformance } from "./usePortfolio";

// Analytics hooks
export { usePortfolioGrowth, useRiskMetrics, useMarketContext, useAssetAllocation } from "./useAnalytics";

// Chat hooks
export { useChat } from "./useChat";
