import { create } from "zustand";

import type { User } from "../types";
import {
  clearAuth,
  getAccessToken,
  getUser,
  saveAuth,
} from "../utils/auth";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;

  login: (
    accessToken: string,
    user: User
  ) => void;

  logout: () => void;
}

export const useAuthStore = create<AuthState>(
  (set) => ({
    user: getUser(),
    accessToken: getAccessToken(),
    isAuthenticated: Boolean(getAccessToken()),

    login: (accessToken, user) => {
      saveAuth(accessToken, user);

      set({
        accessToken,
        user,
        isAuthenticated: true,
      });
    },

    logout: () => {
      clearAuth();

      set({
        accessToken: null,
        user: null,
        isAuthenticated: false,
      });
    },
  })
);