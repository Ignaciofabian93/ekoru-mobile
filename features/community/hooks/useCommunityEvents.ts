import { GET_COMMUNITY_EVENTS } from "@/graphql/community/queries";
import useListFilters from "@/hooks/useListFilters";
import useStableQuery from "@/hooks/useStableQuery";
import type { PageInfo } from "@/types/general";
import type { CommunityEvent } from "../types";

/** The category or subcategory the events are of; all of them without one. */
export interface EventScope {
  communityCategoryId?: number;
  communitySubCategoryId?: number;
}

/** A page of the upcoming events. */
export default function useCommunityEvents(scope: EventScope) {
  const { page, pageSize, setPage, setPageSize } = useListFilters();
  const { data, loading, error, refetch } = useStableQuery<{
    communityEvents: { nodes: CommunityEvent[]; pageInfo: PageInfo };
  }>(GET_COMMUNITY_EVENTS, { variables: { ...scope, page, pageSize } });
  const { nodes: events = [], pageInfo } = data?.communityEvents ?? {};

  return { events, pageInfo, pageSize, setPage, setPageSize, loading, error, refetch };
}
