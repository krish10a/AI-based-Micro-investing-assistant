import { api } from "./client";

export interface Goal {
  id: string;
  name: string;
  description?: string;
  target_amount: number;
  current_amount: number;
  monthly_suggested_contribution: number;
  timeline_months: number;
  target_date?: string;
  priority: "low" | "medium" | "high" | "critical";
  category: string;
  status: string;
  achieved: boolean;
  completion_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface CreateGoalData {
  name: string;
  description?: string;
  target_amount: number;
  timeline_months: number;
  priority: "low" | "medium" | "high" | "critical";
  category?: string;
}

export type UpdateGoalData = Partial<CreateGoalData>;

export interface GoalsResponse {
  goals: Goal[];
  total_count: number;
  total_target_amount: number;
  total_current_amount: number;
  overall_completion: number;
  page?: number;
  page_size?: number;
  total_pages?: number;
}

export const goalsApi = {
  getGoals: async (): Promise<GoalsResponse> => {
    return api.get("/goals");
  },

  createGoal: async (data: CreateGoalData): Promise<Goal> => {
    return api.post("/goals", data);
  },

  updateGoal: async (id: string, data: UpdateGoalData): Promise<Goal> => {
    return api.put(`/goals/${id}`, data);
  },

  deleteGoal: async (id: string): Promise<void> => {
    return api.delete(`/goals/${id}`);
  },

  getGoal: async (id: string): Promise<Goal> => {
    return api.get(`/goals/${id}`);
  },

  updateProgress: async (id: string, amount: number): Promise<{ message: string; goal: Goal }> => {
    return api.post(`/goals/${id}/progress`, { amount });
  },
};
