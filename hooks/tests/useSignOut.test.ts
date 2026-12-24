import { Logout } from "@/api/auth/logout";
import useAuthStore from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";
import type { Seller } from "@/types/user";
import { act, renderHook } from "@testing-library/react-native";
import useSignOut from "../useSignOut";

jest.mock("@/api/auth/logout", () => ({ Logout: jest.fn() }));
jest.mock("@/lib/storage", () => ({
  storage: { getString: () => undefined, set: () => undefined, remove: () => undefined },
}));
jest.mock("expo-secure-store", () => ({ deleteItemAsync: jest.fn(() => Promise.resolve()) }));

beforeEach(() => {
  useAuthStore.setState({ token: "t", refreshToken: "r", seller: { id: "ana" } as Seller });
  useCartStore.getState().addItem({
    productId: 1,
    name: "Botella",
    unitPrice: 1000,
    currency: "CLP",
    sellerId: "s1",
  });
});

it("ends the session here and on the server, and empties the cart", async () => {
  const { result } = await renderHook(() => useSignOut());
  await act(() => result.current.signOut());

  expect(Logout).toHaveBeenCalledWith("r");
  expect(useAuthStore.getState()).toMatchObject({ token: null, refreshToken: null, seller: null });
  expect(useCartStore.getState().items).toEqual([]);
  expect(result.current.isSigningOut).toBe(false);
});

it("doesn't wait for a server that doesn't answer", async () => {
  jest.mocked(Logout).mockReturnValueOnce(new Promise(() => undefined));
  const { result } = await renderHook(() => useSignOut());
  await act(() => result.current.signOut());
  expect(useAuthStore.getState().token).toBeNull();
});
