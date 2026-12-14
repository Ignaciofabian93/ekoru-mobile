import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { SetContextLink, setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import { Observable } from "rxjs";

import { RefreshToken } from "@/api/auth/refresh";
import { GRAPHQL_URL } from "@/config/endpoints";
import { clientContextHeaders } from "@/lib/clientContext";
import useAuthStore from "@/store/useAuthStore";

// Who is asking (lib/clientContext), on every operation. An operation run with
// `context: { anonymous: true }` goes without the install and session ids.
// Headers the operation sets itself win.
const clientContextLink = new SetContextLink((prevContext) => ({
  headers: {
    ...clientContextHeaders({ anonymous: prevContext.anonymous === true }),
    ...prevContext.headers,
  },
}));

// Attaches the stored JWT to every GraphQL request as an Authorization header.
const authLink = setContext((_, { headers }) => {
  const token = useAuthStore.getState().token;
  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
});

// On UNAUTHENTICATED errors or HTTP 401, renew the session once and retry the
// failed operation once. Operations that fail together share one renewal
// (`RefreshToken`, GW-8), as does the REST client. If the renewal fails, log
// the user out.
export const errorLink = onError(({ error, operation, forward }) => {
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
    void RefreshToken().then((renewed) => {
      if (!renewed) {
        void useAuthStore.getState().logout();
        observer.complete();
        return;
      }

      // RefreshToken saved the new tokens; authLink reads them on the retry.
      operation.setContext(
        ({ headers = {} }: { headers: Record<string, string> }) => ({
          refreshAttempted: true,
          headers: { ...headers, Authorization: `Bearer ${renewed.token}` },
        }),
      );
      retry = forward(operation).subscribe({
        next: observer.next.bind(observer),
        error: observer.error.bind(observer),
        complete: observer.complete.bind(observer),
      });
    });
    return () => retry?.unsubscribe();
  });
});

const httpLink = new HttpLink({ uri: GRAPHQL_URL });

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, clientContextLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});

export default client;
