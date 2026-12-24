/** For a query that asks again on a timer. While skipped it gets none, as Apollo would start it all the same. */
export const askEvery = (ms: number, skip: boolean) =>
  ({ skip, fetchPolicy: "cache-and-network", pollInterval: skip ? 0 : ms }) as const;
