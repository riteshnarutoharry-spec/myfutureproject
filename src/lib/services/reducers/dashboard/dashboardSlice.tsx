import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { z } from "zod";

const dashboardSliceSchema = z.object({
  isSidebarHidden: z.boolean(),
});

type dashboardSliceState = z.infer<typeof dashboardSliceSchema>

const initialState: dashboardSliceState = {
    isSidebarHidden:false
};

const dashboardSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    onMakeSidebarHidden(
      state,
      action: PayloadAction<dashboardSliceState>
    ) {
      state.isSidebarHidden=action.payload.isSidebarHidden
    },
  },
});

// Export actions + reducer
export const { onMakeSidebarHidden } = dashboardSlice.actions;
export default dashboardSlice.reducer;
