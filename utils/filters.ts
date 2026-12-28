/** Only the filters in use, or undefined with none: the API would take a null as a value to match. */
export function filtersInUse(filters: Record<string, unknown>): Record<string, unknown> | undefined {
  const inUse = Object.entries(filters).filter(([, value]) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );
  return inUse.length > 0 ? Object.fromEntries(inUse) : undefined;
}
