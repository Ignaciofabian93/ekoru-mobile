import { formatDate } from "@/utils/formatDate";
import { routes } from "@/utils/routes";
import type { Href } from "expo-router";
import type { ChatConversation, ChatMessage } from "./types";

/** The listing a thread is about, from any of the catalogs; null once it is gone. */
export function conversationItem(
  conversation: Pick<ChatConversation, "itemType" | "product" | "storeProduct" | "service">,
): { name: string; route: Href } | null {
  const item = conversation.product ?? conversation.storeProduct ?? conversation.service;
  return item && { name: item.name, route: routes.listing(conversation.itemType, item.id) };
}

/** Adds new messages to those on screen: oldest first, each one once. */
export function mergeMessages(
  current: readonly ChatMessage[],
  incoming: readonly ChatMessage[],
): ChatMessage[] {
  const byId = new Map<number, ChatMessage>();
  for (const message of [...current, ...incoming]) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export const threadRoute = (conversationId: number | string): Href => `/(profile)/messages/${conversationId}`;

/** "conversation:7" (a notification's relatedId) → 7. */
export function conversationIdFrom(relatedId: string | null | undefined): number | null {
  const id = Number(relatedId?.replace(/^conversation:/, ""));
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** "14:05" today, "12 oct" before. */
export function shortTime(iso: string, language: string): string {
  const isToday = new Date(iso).toDateString() === new Date().toDateString();
  return formatDate(iso, language, isToday ? "time" : "short");
}
