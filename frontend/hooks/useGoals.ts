"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { goalsApi, CreateGoalData, UpdateGoalData, GoalsResponse, Goal } from "@/lib/api/goals";

export function useGoals() {
  return useQuery<GoalsResponse, Error>({
    queryKey: ["goals"],
    queryFn: () => goalsApi.getGoals(),
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation<Goal, Error, CreateGoalData>({
    mutationFn: (data) => goalsApi.createGoal(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation<Goal, Error, { id: string; data: UpdateGoalData }>({
    mutationFn: ({ id, data }) => goalsApi.updateGoal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["goal"] });
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => goalsApi.deleteGoal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}

export function useGoal(id: string) {
  return useQuery<Goal, Error>({
    queryKey: ["goal", id],
    queryFn: () => goalsApi.getGoal(id),
    enabled: !!id,
  });
}
