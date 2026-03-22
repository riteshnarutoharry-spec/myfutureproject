import { createSlice } from "@reduxjs/toolkit";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { TodosResponse } from "./curdTodoModel";

interface TodosState {
  data: TodosResponse[];
  isLoading: boolean;
  error: string | null;
}

const initialState: TodosState = {
  data: [],
  isLoading: false,
  error: null,
};

export const fetchTodosThunk = createAsyncThunk(
  "data/fetchTodos",
  async (_, thunkAPI) => {
    try {
      const response = await fetch("/api/todo/fetchTodo");
      if (!response.ok) {
        // You can parse error body if needed
        return thunkAPI.rejectWithValue("Failed to fetch data");
      }
      const data = await response.json();
      return data; // This will be the payload in fulfilled action
    } catch (error) {
      return thunkAPI.rejectWithValue((error as Error).message);
    }
  }
);

const curdTodoSlice = createSlice({
  name: "todo",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodosThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTodosThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.data = action.payload?.todos;
      })
      .addCase(fetchTodosThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Failed to fetch data";
      });
  },
});

export default curdTodoSlice.reducer;
