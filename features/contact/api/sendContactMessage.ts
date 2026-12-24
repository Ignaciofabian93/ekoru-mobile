import api from "@/api/client";
import { REST_URL } from "@/config/endpoints";

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function sendContactMessage(message: ContactMessage): Promise<void> {
  await api.post(`${REST_URL}/contact`, message);
}
