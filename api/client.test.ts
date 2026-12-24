import { AxiosError, type AxiosAdapter } from "axios";

import { RefreshToken } from "@/api/auth/refresh";
import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import api from "./client";

jest.mock("@/api/auth/refresh", () => ({ RefreshToken: jest.fn() }));
jest.mock("expo-secure-store", () => ({ deleteItemAsync: jest.fn(() => Promise.resolve()) }));

const refuse: AxiosAdapter = (config) =>
  Promise.reject(
    new AxiosError("expired", undefined, config, null, {
      status: 401,
      statusText: "",
      data: null,
      headers: {},
      config,
    }),
  );
const isSignedIn = () => useAuthStore.getState().token !== null;

beforeEach(() => useAuthStore.setState({ token: "t", seller: { id: "ana" } as Seller }));

it("keeps the session when there is no connection to renew it", async () => {
  jest.mocked(RefreshToken).mockRejectedValueOnce(new Error("fetch failed: no connection"));
  await expect(api.get("/x", { adapter: refuse })).rejects.toThrow("fetch failed");
  expect(isSignedIn()).toBe(true);
});

it("signs out when the gateway refuses to renew it", async () => {
  jest.mocked(RefreshToken).mockResolvedValueOnce(null);
  await expect(api.get("/x", { adapter: refuse })).rejects.toThrow("expired");
  expect(isSignedIn()).toBe(false);
});
