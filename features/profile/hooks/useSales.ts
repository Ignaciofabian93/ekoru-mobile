import { UPDATE_SHIPPING } from "@/graphql/checkout/mutations";
import { GET_MY_SALES, GET_SALES_STATS } from "@/graphql/checkout/queries";
import { attempt } from "@/lib/errors";
import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import { SALES_FILTERS, type SaleMove, type SaleOrder, type SalesFilter } from "../utils/sales";

const PAGE_SIZE = 20;

interface SalesResponse {
  getOrdersBySeller: { nodes: SaleOrder[]; pageInfo: { hasNextPage: boolean } };
}

interface StatsResponse {
  getSellerRevenueStats: { totalRevenue: number; completedCount: number };
  toDeliver: { pageInfo: { totalCount: number } };
}

/** Midnight on the first day of the current month, local time. */
function startOfMonth(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

/** The orders a store received, this month's figures and the moves up to the delivery. */
export default function useSales() {
  const { t } = useTranslation(NAMESPACE);
  const [filter, setFilter] = useState<SalesFilter>("toDeliver");
  const [limit, setLimit] = useState(PAGE_SIZE);
  // Fixed while the screen is open, so the figures keep one cache entry
  const [dateFrom] = useState(startOfMonth);

  const sales = useQuery<SalesResponse>(GET_MY_SALES, {
    variables: { page: 1, pageSize: limit, ...SALES_FILTERS[filter] },
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });
  const stats = useQuery<StatsResponse>(GET_SALES_STATS, {
    variables: { dateFrom },
    fetchPolicy: "cache-and-network",
  });
  const [updateShipping, { loading: isMoving }] = useMutation(UPDATE_SHIPPING, {
    refetchQueries: ["GetMySales", "GetSalesStats"],
    awaitRefetchQueries: true,
  });

  // While more load, the ones already listed stay; another filter starts over
  const data = sales.data ?? (limit > PAGE_SIZE ? sales.previousData : undefined);
  const revenue = stats.data?.getSellerRevenueStats;

  const moveTo = (orderId: string, stage: SaleMove, tracking?: string) => {
    const trackingInfo = tracking?.trim() || undefined;
    return attempt(
      () => updateShipping({ variables: { input: { orderId, stage, trackingInfo } } }),
      t("sales.moveError"),
    );
  };

  return {
    orders: data?.getOrdersBySeller.nodes ?? [],
    hasMore: data?.getOrdersBySeller.pageInfo.hasNextPage ?? false,
    showMore: () => setLimit((prev) => prev + PAGE_SIZE),
    filter,
    changeFilter: (next: SalesFilter) => {
      setFilter(next);
      setLimit(PAGE_SIZE);
    },
    loading: sales.loading && !data,
    refreshing: sales.loading && Boolean(data),
    error: sales.error,
    refetch: () => [sales, stats].forEach((query) => void query.refetch()),
    stats: revenue && {
      revenue: revenue.totalRevenue,
      paidOrders: revenue.completedCount,
      toDeliver: stats.data?.toDeliver.pageInfo.totalCount ?? 0,
    },
    moveTo,
    isMoving,
  };
}
