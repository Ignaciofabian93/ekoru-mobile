import type { Seller } from "@/types/user";

const mockQuery = jest.fn();
jest.mock("@/lib/apollo", () => ({
  __esModule: true,
  default: { query: (...args: unknown[]) => mockQuery(...args) },
}));

import useAuthStore from "@/store/useAuthStore";
import refreshAccount from "./refreshAccount";

const ana = { id: "ana", points: 10 } as Seller;
const stored = () => useAuthStore.getState().seller;

beforeEach(() => {
  mockQuery.mockReset();
  useAuthStore.setState({ seller: ana, token: "token" });
});

it("brings the new points", async () => {
  mockQuery.mockResolvedValue({ data: { me: { ...ana, points: 25 } } });
  await refreshAccount();
  expect(stored()?.points).toBe(25);
});

it("leaves the account alone when nothing changed or the API doesn't answer", async () => {
  jest.spyOn(console, "warn").mockImplementation(() => {});
  mockQuery.mockResolvedValueOnce({ data: { me: { ...ana } } });
  await refreshAccount();
  expect(stored()).toBe(ana);
  mockQuery.mockRejectedValueOnce(new Error("offline"));
  await refreshAccount();
  expect(stored()).toBe(ana);
});

it("doesn't undo a sign-out or an edit made meanwhile", async () => {
  for (const seller of [null, { ...ana, points: 11 }]) {
    useAuthStore.setState({ seller: ana, token: "token" });
    mockQuery.mockImplementationOnce(async () => {
      useAuthStore.setState({ seller });
      return { data: { me: { ...ana, points: 25 } } };
    });
    await refreshAccount();
    expect(stored()).toBe(seller);
  }
});

it("asks nothing for a guest", async () => {
  useAuthStore.setState({ seller: null, token: null });
  await refreshAccount();
  expect(mockQuery).not.toHaveBeenCalled();
});
