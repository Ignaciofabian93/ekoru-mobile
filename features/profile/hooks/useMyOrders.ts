import { GET_MY_ORDERS } from "@/graphql/checkout/queries";
import type { BuyerOrder } from "../utils/orders";
import useRecords from "./useRecords";

/** The buyer's latest orders. */
export default function useMyOrders() {
  return useRecords<BuyerOrder>(GET_MY_ORDERS, "getOrdersByBuyer", { page: 1, pageSize: 30 });
}
