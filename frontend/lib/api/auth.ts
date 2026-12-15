import { api } from "./client";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  full_name?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id?: string;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    is_onboarded: boolean;
  };
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return api.post("/auth/login", credentials);
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    return api.post("/auth/register", {
      ...data,
      full_name: data.full_name || `${data.first_name} ${data.last_name}`.trim(),
    });
  },

  googleAuth: async (token: string): Promise<AuthResponse> => {
    return api.post("/auth/google", { credential: token });
  },

  guestLogin: async (): Promise<AuthResponse> => {
    return api.post("/auth/guest");
  },

  logout: async (): Promise<void> => {
    return api.post("/auth/logout");
  },

  getCurrentUser: async (): Promise<AuthResponse["user"]> => {
    return api.get("/auth/me");
  },
};
