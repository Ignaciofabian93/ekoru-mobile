import { act, renderHook } from "@testing-library/react-native";
import useNotifications from "../hooks/useNotifications";

let mockVisit: () => void = () => undefined;
jest.mock("expo-router", () => ({ useFocusEffect: (effect: () => void) => (mockVisit = effect) }));

let mockIsAuthenticated = true;
jest.mock("@/store/useAuthStore", () => ({ useIsAuthenticated: () => mockIsAuthenticated }));

const mockClient = { query: jest.fn((_options: unknown) => Promise.resolve({})) };
jest.mock("@apollo/client/react", () => ({
  useApolloClient: () => mockClient,
  useQuery: () => ({ data: undefined, loading: false, networkStatus: 7, refetch: jest.fn() }),
  useMutation: () => [jest.fn(() => Promise.resolve({})), { loading: false }],
}));

describe("useNotifications", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsAuthenticated = true;
  });

  it("asks again on every visit to the tab, for the list on screen", async () => {
    const { result } = await renderHook(() => useNotifications());
    await act(() => mockVisit());
    await act(() => result.current.changeFilter("unread"));
    await act(() => mockVisit());
    const asked = mockClient.query.mock.calls.map(([options]) => options);
    expect(asked).toEqual([
      expect.objectContaining({ variables: { page: 1, pageSize: 20, onlyUnread: false } }),
      expect.objectContaining({ variables: { page: 1, pageSize: 20, onlyUnread: true } }),
    ]);
  });

  it("asks nothing for a guest", async () => {
    mockIsAuthenticated = false;
    await renderHook(() => useNotifications());
    await act(() => mockVisit());
    expect(mockClient.query).not.toHaveBeenCalled();
  });
});
