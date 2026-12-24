import { ApolloClient, ApolloLink, gql, InMemoryCache, Observable } from "@apollo/client";
import { ApolloProvider, useQuery } from "@apollo/client/react";
import { act, renderHook } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { askEvery } from "./polling";

const COUNT = gql`
  query Count {
    count
  }
`;

const ask = jest.fn(
  () =>
    new Observable<ApolloLink.Result>((observer) => {
      observer.next({ data: { count: 1 } });
      observer.complete();
    }),
);
const client = new ApolloClient({ cache: new InMemoryCache(), link: new ApolloLink(ask) });
const wrapper = ({ children }: { children: ReactNode }) => (
  <ApolloProvider client={client}>{children}</ApolloProvider>
);

jest.useFakeTimers();
const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

it("asks again only while it isn't skipped", async () => {
  const { rerender } = await renderHook(
    ({ skip }: { skip: boolean }) => useQuery(COUNT, askEvery(1000, skip)),
    { wrapper, initialProps: { skip: true } },
  );
  await wait(5000);
  expect(ask).not.toHaveBeenCalled();

  await rerender({ skip: false });
  await wait(3100);
  expect(ask.mock.calls.length).toBeGreaterThanOrEqual(3);

  await rerender({ skip: true });
  ask.mockClear();
  await wait(5000);
  expect(ask).not.toHaveBeenCalled();
});
