"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi, LoginCredentials, RegisterData, AuthResponse } from "@/lib/api/auth";

export function clearAuthStorage() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user");
  localStorage.removeItem("user_id");
  localStorage.removeItem("user_email");
  localStorage.removeItem("user_first_name");
  localStorage.removeItem("user_last_name");
  localStorage.removeItem("guest_session");
  localStorage.removeItem("onboarding_completed");
}

function persistAuth(data: AuthResponse) {
  localStorage.setItem("auth_token", data.access_token);
  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("user_id", data.user.id);
  localStorage.setItem("user_email", data.user.email);

  if (data.user.first_name) {
    localStorage.setItem("user_first_name", data.user.first_name);
  }
  if (data.user.last_name) {
    localStorage.setItem("user_last_name", data.user.last_name);
  }
  if (data.user.is_onboarded) {
    localStorage.setItem("onboarding_completed", "true");
  } else {
    localStorage.removeItem("onboarding_completed");
  }
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: (credentials) => authApi.login(credentials),
    onSuccess: (data) => {
      persistAuth(data);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, Error, RegisterData>({
    mutationFn: (data) => authApi.register(data),
    onSuccess: (data) => {
      persistAuth(data);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: () => authApi.logout(),
    onMutate: () => {
      clearAuthStorage();
      queryClient.clear();
    },
    onSettled: () => {
      clearAuthStorage();
      queryClient.clear();
    },
  });
}

export function useCurrentUser() {
  return useQuery<AuthResponse["user"], Error>({
    queryKey: ["currentUser"],
    queryFn: () => authApi.getCurrentUser(),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("auth_token"),
  });
}

export function useGuestLogin() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, Error, void>({
    mutationFn: () => authApi.guestLogin(),
    onSuccess: (data) => {
      localStorage.setItem("guest_session", "true");
      persistAuth(data);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}
