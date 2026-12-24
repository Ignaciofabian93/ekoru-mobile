export interface PublishedCounts {
  getStoreSellers: { sellerId: string; productCount: number }[];
  getServiceProviders: { sellerId: string; serviceCount: number }[];
}

/** Published items by seller id: a mixed business adds its products and its services. */
export default function countPublished(data?: PublishedCounts): Record<string, number> {
  const totals: Record<string, number> = {};
  const add = (sellerId: string, count: number) => {
    totals[sellerId] = (totals[sellerId] ?? 0) + count;
  };

  data?.getStoreSellers.forEach((row) => add(row.sellerId, row.productCount));
  data?.getServiceProviders.forEach((row) => add(row.sellerId, row.serviceCount));
  return totals;
}
