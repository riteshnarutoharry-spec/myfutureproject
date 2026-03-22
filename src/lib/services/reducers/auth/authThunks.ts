import { createAsyncThunk } from "@reduxjs/toolkit";

export const logoutUser = createAsyncThunk("auth/logoutUser", async (_, thunkAPI) => {
  try {
    const { authApi } = await import("@app/lib/services/api/auth/api");
    await thunkAPI.dispatch(authApi.endpoints.logout.initiate("")).unwrap();
  } catch (error) { }

  const { clearCSRFToken } = await import("@app/lib/security");
  clearCSRFToken();

  const { onLogout } = await import("./authSlice");
  thunkAPI.dispatch(onLogout());

  try {
    const { removeAuthCookies } = await import("@app/app/actions/authActions");
    await removeAuthCookies();
  } catch (err) {
    console.error("Failed to remove auth cookies", err);
  }

  // ✅ Navigate without using useRouter (safe in any JS file)
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
});
