import { gql } from "@apollo/client";

import { RefreshToken } from "@/api/auth/refresh";
import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import client from "./apollo";

jest.mock("@/api/auth/refresh", () => ({ RefreshToken: jest.fn() }));

const INBOX = gql`
  query Inbox {
    inbox
  }
`;

const signedInAs = (id: string) => ({ seller: { id } as Seller, token: "token" });
const cached = () => client.readQuery({ query: INBOX });
const settle = () => new Promise((resolve) => setTimeout(resolve, 150));

beforeEach(async () => {
  useAuthStore.setState(signedInAs("ana"));
  await settle();
  client.writeQuery({ query: INBOX, data: { inbox: "Ana's" } });
});

describe("the cache of the API", () => {
  it("is emptied when an account signs out", async () => {
    await useAuthStore.getState().logout();
    await settle();
    expect(cached()).toBeNull();
  });

  it("is emptied when another account takes over", async () => {
    useAuthStore.setState(signedInAs("benja"));
    await settle();
    expect(cached()).toBeNull();
  });

  it("stays while the same account goes on", async () => {
    await useAuthStore.getState().refreshSeller({ id: "ana", isVerified: true } as Seller);
    await settle();
    expect(cached()).toEqual({ inbox: "Ana's" });
  });

  it("stays when a guest signs in", async () => {
    await useAuthStore.getState().logout();
    await settle();
    client.writeQuery({ query: INBOX, data: { inbox: "public" } });

    useAuthStore.setState(signedInAs("ana"));
    await settle();
    expect(cached()).toEqual({ inbox: "public" });
  });
});

it("keeps apart two results of a search that share an id", () => {
  const query = gql`
    query Search {
      search {
        items {
          id
          type
          product {
            id
          }
          service {
            id
          }
        }
      }
    }
  `;
  const items = [
    {
      __typename: "SearchResultItem",
      id: 4,
      type: "PRODUCT",
      product: { __typename: "Product", id: 4 },
      service: null,
    },
    {
      __typename: "SearchResultItem",
      id: 4,
      type: "SERVICE",
      product: null,
      service: { __typename: "Service", id: 4 },
    },
  ];
  client.writeQuery({ query, data: { search: { __typename: "SearchResponse", items } } });
  expect(client.readQuery({ query })).toEqual({ search: { __typename: "SearchResponse", items } });
});

describe("a request with an expired token", () => {
  const ask = () => client.query({ query: INBOX, fetchPolicy: "network-only" });
  const answer = (body: unknown) =>
    Promise.resolve(new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } }));
  const expired = { errors: [{ message: "expired", extensions: { code: "UNAUTHENTICATED" } }] };
  const isSignedIn = () => useAuthStore.getState().token !== null;

  it("goes again once the session is renewed", async () => {
    global.fetch = jest
      .fn()
      .mockReturnValueOnce(answer(expired))
      .mockReturnValueOnce(answer({ data: { inbox: "new" } }));
    jest.mocked(RefreshToken).mockResolvedValueOnce({ token: "new" });

    await expect(ask()).resolves.toMatchObject({ data: { inbox: "new" } });
    expect(isSignedIn()).toBe(true);
  });

  it("fails without signing out when there is no connection to renew it", async () => {
    global.fetch = jest.fn().mockReturnValueOnce(answer(expired));
    jest.mocked(RefreshToken).mockRejectedValueOnce(new Error("fetch failed: no connection"));

    await expect(ask()).rejects.toThrow("fetch failed");
    expect(isSignedIn()).toBe(true);
  });

  it("signs out when the gateway refuses to renew it", async () => {
    global.fetch = jest.fn().mockReturnValueOnce(answer(expired));
    jest.mocked(RefreshToken).mockResolvedValueOnce(null);

    await ask().catch(() => undefined);
    await settle();
    expect(isSignedIn()).toBe(false);
  });
});
