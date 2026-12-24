/** The first day a provider takes bookings for. */
export function earliestBookingDate(advanceBookingDays: number | null | undefined): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + (advanceBookingDays ?? 0));
  return date;
}
