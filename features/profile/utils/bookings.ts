import type { Tone } from "@/design/tokens";
import type { SellerLike } from "@/types/user";

type BookingStatus = "PENDING" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "NO_SHOW" | "CANCELLED";

/** Paid to the provider on site, not through EKORU. */
export interface ServiceBooking {
  id: string;
  serviceId: number;
  clientId: string;
  providerId: string;
  scheduledDate: string;
  scheduledTimeSlot?: string | null;
  agreedPrice: number;
  status: BookingStatus;
  clientNotes?: string | null;
  cancellationReason?: string | null;
  service?: { id: string; name: string } | null;
  /** Who booked; on received bookings only. */
  client?: SellerLike;
}

export const BOOKING_TONE: Record<BookingStatus, Tone> = {
  PENDING: "amber",
  CONFIRMED: "sage",
  IN_PROGRESS: "cyan",
  COMPLETED: "emerald",
  NO_SHOW: "gray",
  CANCELLED: "red",
};

export type ProviderMove = "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "NO_SHOW";

/** What the provider may do next; the API holds the same rules. */
export const PROVIDER_MOVES: Partial<Record<BookingStatus, ProviderMove[]>> = {
  PENDING: ["CONFIRMED"],
  CONFIRMED: ["IN_PROGRESS", "COMPLETED", "NO_SHOW"],
  IN_PROGRESS: ["COMPLETED", "NO_SHOW"],
};

/** While nothing has happened yet. */
export const isCancellable = (status: BookingStatus): boolean =>
  status === "PENDING" || status === "CONFIRMED";
