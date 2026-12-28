import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { setContext, SetContextLink } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import { Observable } from "rxjs";

import { RefreshToken } from "@/api/auth/refresh";
import { GRAPHQL_URL } from "@/config/endpoints";
import { clientContextHeaders } from "@/lib/clientContext";
import useAuthStore from "@/store/useAuthStore";

// Who is asking; `context: { anonymous: true }` leaves out the install and session ids.
const clientContextLink = new SetContextLink((prevContext) => ({
  headers: {
    ...clientContextHeaders({ anonymous: prevContext.anonymous === true }),
    ...prevContext.headers,
  },
}));

const authLink = setContext((_, { headers }) => {
  const token = useAuthStore.getState().token;
  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
});

// On a 401, renews the session once and retries; signs out only if the gateway refuses.
const errorLink = onError(({ error, operation, forward }) => {
  const isUnauthenticated =
    (CombinedGraphQLErrors.is(error) &&
      error.errors.some(
        (e: { extensions?: Record<string, unknown> }) =>
          e.extensions?.code === "UNAUTHENTICATED" ||
          e.extensions?.code === "UNAUTHORIZED" ||
          e.extensions?.statusCode === 401 ||
          e.extensions?.status === 401,
      )) ||
    (!CombinedGraphQLErrors.is(error) &&
      "statusCode" in error &&
      (error as { statusCode: unknown }).statusCode === 401);

  // A retry that is refused again isn't renewed again: that would loop.
  if (!isUnauthenticated || operation.getContext().refreshAttempted) return;

  return new Observable((observer) => {
    let retry: { unsubscribe: () => void } | undefined;
    RefreshToken().then((renewed) => {
      if (!renewed) {
        void useAuthStore.getState().logout();
        observer.complete();
        return;
      }

      // RefreshToken saved the new tokens; authLink reads them on the retry.
      operation.setContext(({ headers = {} }: { headers: Record<string, string> }) => ({
        refreshAttempted: true,
        headers: { ...headers, Authorization: `Bearer ${renewed.token}` },
      }));
      retry = forward(operation).subscribe({
        next: observer.next.bind(observer),
        error: observer.error.bind(observer),
        complete: observer.complete.bind(observer),
      });
    }, observer.error.bind(observer));
    return () => retry?.unsubscribe();
  });
});

const httpLink = new HttpLink({ uri: GRAPHQL_URL });

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, clientContextLink, authLink, httpLink]),
  // A product and a service can share an id: kept by it, one hit would show the other's listing.
  cache: new InMemoryCache({ typePolicies: { SearchResultItem: { keyFields: false } } }),
});

/** Time for the screens of the last account to drop their queries: a reset asks again for the active ones. */
const RESET_DELAY_MS = 100;

// Nobody sees what the last account left in the cache.
useAuthStore.subscribe(({ seller }, { seller: last }) => {
  if (!last || last.id === seller?.id) return;
  setTimeout(() => void client.resetStore().catch(() => undefined), RESET_DELAY_MS);
});

export default client;
