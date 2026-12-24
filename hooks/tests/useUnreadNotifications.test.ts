import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { renderHook } from "@testing-library/react-native";
import useUnreadNotifications from "../useUnreadNotifications";

const mockUseQuery = jest.fn((..._args: unknown[]) => ({ data: { unreadNotificationCount: 3 } }));
jest.mock("@apollo/client/react", () => ({ useQuery: (...args: unknown[]) => mockUseQuery(...args) }));
let mockIsFocused = true;
jest.mock("expo-router", () => ({ useIsFocused: () => mockIsFocused }));

const options = () => mockUseQuery.mock.lastCall?.[1];

beforeEach(() => {
  mockIsFocused = true;
  useAuthStore.setState({ token: "t", seller: { id: "ana" } as Seller });
});

it("counts, and asks again every 30 seconds", async () => {
  expect((await renderHook(() => useUnreadNotifications())).result.current).toBe(3);
  expect(options()).toMatchObject({ skip: false, pollInterval: 30_000 });
});

it("stops asking from a tab that is behind another", async () => {
  mockIsFocused = false;
  await renderHook(() => useUnreadNotifications());
  expect(options()).toMatchObject({ pollInterval: 0 });
});

it("has nothing for a visitor", async () => {
  useAuthStore.setState({ token: null, seller: null });
  expect((await renderHook(() => useUnreadNotifications())).result.current).toBe(0);
  expect(options()).toMatchObject({ skip: true, pollInterval: 0 });
});
