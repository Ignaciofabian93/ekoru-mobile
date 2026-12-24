import { MY_SUBSCRIPTION } from "@/graphql/subscription/queries";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useQuery } from "@apollo/client/react";
import { FREE_PLAN, type PlanKey } from "../utils/plans";

interface MyPlan {
  plan: PlanKey;
  /** The last day paid for, or null when it doesn't run out. */
  endDate: string | null;
  /** The term that was paid for, or null on the free plan. */
  membershipId: string | null;
}

const FREE: MyPlan = { plan: FREE_PLAN, endDate: null, membershipId: null };

/** The plan the seller is on: their active subscription, or the free one without any. */
export default function useMyPlan() {
  const { data, loading, error, refetch } = useQuery<{ mySubscription: MyPlan | null }>(MY_SUBSCRIPTION, {
    skip: !useIsAuthenticated(),
    fetchPolicy: "cache-and-network",
  });
  // Null until the server has answered: a paid plan must not pass for the free one
  const myPlan = data ? (data.mySubscription ?? FREE) : null;

  return { myPlan, loading, error, refetch };
}
