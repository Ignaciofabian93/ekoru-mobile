import api from "@/api/client";
import { REST_URL } from "@/config/endpoints";

export async function Login({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const { data } = await api.post<{
    token: string;
    refreshToken: string;
    message: string;
  }>(`${REST_URL}/auth`, { email, password });
  return data;
}
