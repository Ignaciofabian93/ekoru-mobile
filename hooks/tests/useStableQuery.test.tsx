import { ApolloClient, ApolloLink, gql, InMemoryCache, Observable } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";

import useStableQuery from "../useStableQuery";

const LIST = gql`
  query List($page: Int) {
    list(page: $page) {
      id
    }
  }
`;

/** Long enough for a test to see that it is still loading. */
const ANSWER_MS = 50;

let isOffline = false;

function renderList() {
  const link = new ApolloLink(
    ({ variables }) =>
      new Observable((observer) => {
        const timer = setTimeout(() => {
          if (isOffline) return observer.error(new Error("fetch failed: no connection"));
          observer.next({ data: { list: [{ __typename: "Item", id: `page-${variables.page}` }] } });
          observer.complete();
        }, ANSWER_MS);
        return () => clearTimeout(timer);
      }),
  );
  const client = new ApolloClient({ cache: new InMemoryCache(), link });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ApolloProvider client={client}>{children}</ApolloProvider>
  );
  return renderHook(
    ({ page }: { page: number }) => useStableQuery<{ list: { id: string }[] }>(LIST, { variables: { page } }),
    { wrapper, initialProps: { page: 1 } },
  );
}

const firstId = (result: Awaited<ReturnType<typeof renderList>>["result"]) => result.current.data?.list[0].id;

beforeEach(() => {
  isOffline = false;
});

describe("useStableQuery", () => {
  it("keeps the page on screen while the next one loads", async () => {
    const { result, rerender } = await renderList();
    await waitFor(() => expect(firstId(result)).toBe("page-1"));

    await rerender({ page: 2 });
    expect(result.current).toMatchObject({ loading: true, isPrevious: true });
    expect(firstId(result)).toBe("page-1");

    await waitFor(() => expect(firstId(result)).toBe("page-2"));
    expect(result.current.isPrevious).toBe(false);

    // One it already had is there at once, while it asks again.
    await rerender({ page: 1 });
    expect(result.current).toMatchObject({ loading: true, isPrevious: false });
    expect(firstId(result)).toBe("page-1");
  });

  it("does not pass the previous page off as the one that failed", async () => {
    const { result, rerender } = await renderList();
    await waitFor(() => expect(firstId(result)).toBe("page-1"));

    isOffline = true;
    await rerender({ page: 2 });
    await waitFor(() => expect(result.current.error).toBeDefined());
    expect(result.current.data).toBeUndefined();
  });

  it("keeps what it has when asking for it again fails", async () => {
    const { result } = await renderList();
    await waitFor(() => expect(firstId(result)).toBe("page-1"));

    isOffline = true;
    void result.current.refetch();
    await waitFor(() => expect(result.current.error).toBeDefined());
    expect(firstId(result)).toBe("page-1");
  });
});
