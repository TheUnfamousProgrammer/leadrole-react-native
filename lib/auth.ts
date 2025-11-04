import { api } from "./api";

export async function signup(email: string, password: string) {
  const res = await api.post("/auth/signup", { email, password });
  return res.data as { token: string; user: { id: string; email: string } };
}

export async function login(email: string, password: string) {
  const res = await api.post("/auth/login", { email, password });
  return res.data as { token: string; user: { id: string; email: string } };
}