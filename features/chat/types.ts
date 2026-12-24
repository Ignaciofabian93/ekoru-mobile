import type { ListingType } from "@/types/general";
import type { SellerLike } from "@/types/user";

export interface ChatMessage {
  id: number;
  kind: "TEXT" | "SYSTEM";
  body: string;
  /** Contact details were hidden before saving. */
  masked: boolean;
  mine: boolean;
  createdAt: string;
}

interface ChatItem {
  id: number;
  name: string;
}

export interface ChatConversation {
  id: number;
  itemType: ListingType;
  myRole: "BUYER" | "SELLER";
  status: "OPEN" | "BLOCKED";
  blockedByMe: boolean;
  unreadCount: number;
  lastMessageAt: string;
  lastMessage: ChatMessage | null;
  counterpart: SellerLike;
  product: ChatItem | null;
  storeProduct: ChatItem | null;
  service: ChatItem | null;
  /** Only on the single-thread query. */
  contactAllowed?: boolean;
}
