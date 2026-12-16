import { api } from "@/lib/api";

export interface NewIdeaInput {
  title: string;
  description: string;
  category: string;
}

export async function createIdea(input: NewIdeaInput): Promise<void> {
  await api.post("/api/ideas", input);
}
