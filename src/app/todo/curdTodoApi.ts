import { baseApi } from "@app/lib/rtk/baseApi";
import { TodosResponse } from "./curdTodoModel";

export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTodos: build.query<TodosResponse, string>({
      query() {
        return {
          url: `todo/fetchTodo`,
          method: "GET",
        };
      },
    }),
  }),
});

export const { useGetTodosQuery } = userApi;
