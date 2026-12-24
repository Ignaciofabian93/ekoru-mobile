import { act, renderHook } from "@testing-library/react-native";
import { AppState, type AppStateStatus } from "react-native";
import usePaymentResult from "../hooks/usePaymentResult";

const mockQuery = {
  data: undefined as { payment: { status: string } } | undefined,
  loading: false,
  networkStatus: 7,
  refetch: jest.fn(() => Promise.resolve()),
  startPolling: jest.fn(),
  stopPolling: jest.fn(),
};
jest.mock("@apollo/client/react", () => ({ useQuery: () => mockQuery }));

const mockClearGroup = jest.fn();
jest.mock("@/store/useCartStore", () => ({
  __esModule: true,
  default: (selector: (s: unknown) => unknown) => selector({ clearGroup: mockClearGroup }),
}));

describe("usePaymentResult", () => {
  let changeTo: (state: AppStateStatus) => void = () => undefined;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockQuery.data = { payment: { status: "PENDING" } };
    jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
      changeTo = listener;
      return { remove: jest.fn() };
    });
  });
  afterEach(() => jest.useRealTimers());

  it("asks on its own for a while, then stops", async () => {
    const { result } = await renderHook(() => usePaymentResult("7", "ana"));
    expect(result.current.outcome).toBe("PENDING");
    expect(mockQuery.startPolling).toHaveBeenCalledTimes(1);
    expect(mockQuery.stopPolling).not.toHaveBeenCalled();
    await act(() => void jest.advanceTimersByTime(90_000));
    expect(mockQuery.stopPolling).toHaveBeenCalledTimes(1);
  });

  it("asks again when the person wants, and when they come back to the app", async () => {
    const { result } = await renderHook(() => usePaymentResult("7", "ana"));
    await act(() => void jest.advanceTimersByTime(90_000));

    await act(() => result.current.checkAgain());
    expect(mockQuery.refetch).toHaveBeenCalledTimes(1);
    expect(mockQuery.startPolling).toHaveBeenCalledTimes(2);

    await act(() => changeTo("background"));
    expect(mockQuery.refetch).toHaveBeenCalledTimes(1);
    await act(() => changeTo("active"));
    expect(mockQuery.refetch).toHaveBeenCalledTimes(2);
    expect(mockQuery.startPolling).toHaveBeenCalledTimes(3);
  });

  it("empties that part of the cart once it is paid, and asks no more", async () => {
    mockQuery.data = { payment: { status: "COMPLETED" } };
    const { result } = await renderHook(() => usePaymentResult("7", "ana"));
    expect(result.current.outcome).toBe("PAID");
    expect(mockClearGroup).toHaveBeenCalledWith("ana");
    expect(mockQuery.startPolling).not.toHaveBeenCalled();
  });

  it("keeps the cart when the payment failed", async () => {
    mockQuery.data = { payment: { status: "EXPIRED" } };
    const { result } = await renderHook(() => usePaymentResult("7", "ana"));
    expect(result.current.outcome).toBe("FAILED");
    expect(mockClearGroup).not.toHaveBeenCalled();
  });
});
