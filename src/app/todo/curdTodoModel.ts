import { z } from "zod";

// Define the schema for a single todo item
const TodoSchema = z.object({
  id: z.number(),
  todo: z.string(),
  completed: z.boolean(),
  userId: z.number(),
});

// Define the schema for the overall response
const TodosResponseSchema = z.object({
  todos: z.array(TodoSchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});

export type TodosResponse = z.infer<typeof TodosResponseSchema>;
