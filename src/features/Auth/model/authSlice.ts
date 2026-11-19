import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SessionSnapshot } from "@/shared/lib/authSession";

interface AuthState {
  isAuthenticated: boolean;
  isAuthChecked: boolean;
}

const initialState: AuthState = {
  isAuthenticated: false,
  isAuthChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionSynced: (state, action: PayloadAction<Pick<SessionSnapshot, "status">>) => {
      const { status } = action.payload;

      state.isAuthenticated = status === "authenticated";
      state.isAuthChecked = status !== "unknown";
    },
  },
});

export const { sessionSynced } = authSlice.actions;

export const authReducer = authSlice.reducer;
