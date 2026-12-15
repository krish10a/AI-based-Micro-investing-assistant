// API client export
export { api, BASE_URL, type ApiResponse } from "./client";

// Auth API
export { authApi } from "./auth";
export type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
} from "./auth";

// User API
export { userApi } from "./user";
export type { UserProfile, OnboardingData } from "./user";

// Analysis API
export { analysisApi } from "./analysis";
export type {
  AnalysisRequest,
  FinancialSnapshot,
  AnalysisResponse,
  DeepDiveMetrics,
} from "./analysis";

// Goals API
export { goalsApi } from "./goals";
export type {
  Goal,
  CreateGoalData,
  UpdateGoalData,
  GoalsResponse,
} from "./goals";

// Chat API
export { chatApi } from "./chat";
export type { ChatMessage, ChatRequest } from "./chat";

// SIP API
export { sipApi } from "./sip";
export type { SIPCalculation, SIP, CreateSIPData } from "./sip";

// Analytics API
export { analyticsApi } from "./analytics";
export type { PortfolioGrowth, RiskMetrics, MarketContext } from "./analytics";

// Transactions API
export { transactionsApi } from "./transactions";
export type { Transaction, CreateTransactionData, TransactionResponse } from "./transactions";

// Portfolio API
export { portfolioApi } from "./portfolio";
export type { Holding, PortfolioSummary, PortfolioResponse } from "./portfolio";

// Reports API
export { reportsApi } from "./reports";
export type { SummaryReport } from "./reports";
