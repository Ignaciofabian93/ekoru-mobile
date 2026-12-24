import { act, renderHook } from "@testing-library/react-native";
import { AppState } from "react-native";
import useConversationThread from "../hooks/useConversationThread";

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("@/lib/toast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));

let mockIsFocused = true;
jest.mock("expo-router", () => ({ useIsFocused: () => mockIsFocused }));

const mockAsk = jest.fn();
const mockClient = { query: (options: { variables: { after?: number } }) => mockAsk(options.variables) };
const mockMarkRead = jest.fn(() => Promise.resolve({}));
jest.mock("@apollo/client/react", () => ({
  useApolloClient: () => mockClient,
  useQuery: () => ({ data: { conversation: { id: 1 } }, refetch: jest.fn() }),
  useMutation: () => [mockMarkRead, { loading: false }],
}));

const message = (id: number, mine = false) => ({ id, mine, body: `m${id}`, kind: "TEXT" });
const answer = (...nodes: ReturnType<typeof message>[]) => ({
  data: { conversationMessages: { nodes, hasMore: false } },
});

describe("useConversationThread", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    AppState.currentState = "active";
    mockIsFocused = true;
    mockAsk.mockResolvedValue(answer());
  });
  afterEach(() => jest.useRealTimers());

  it("brings new messages and marks them read while it is on screen", async () => {
    mockAsk.mockResolvedValueOnce(answer(message(1, true)));
    const { result } = await renderHook(() => useConversationThread(1));
    await act(() => jest.advanceTimersByTimeAsync(0));
    expect(mockMarkRead).toHaveBeenCalledTimes(1);

    mockAsk.mockResolvedValueOnce(answer(message(2)));
    await act(() => jest.advanceTimersByTimeAsync(4000));
    expect(mockAsk).toHaveBeenLastCalledWith(expect.objectContaining({ after: 1 }));
    expect(result.current.messages.map(({ id }) => id)).toEqual([1, 2]);
    expect(mockMarkRead).toHaveBeenCalledTimes(2);
  });

  it("leaves them unread under another screen, and asks at once on the way back", async () => {
    mockAsk.mockResolvedValueOnce(answer(message(1, true)));
    const { rerender } = await renderHook(() => useConversationThread(1));
    await act(() => jest.advanceTimersByTimeAsync(0));
    mockAsk.mockClear();
    mockMarkRead.mockClear();

    mockIsFocused = false;
    await rerender(undefined);
    await act(() => jest.advanceTimersByTimeAsync(60_000));
    expect(mockAsk).not.toHaveBeenCalled();
    expect(mockMarkRead).not.toHaveBeenCalled();

    mockAsk.mockResolvedValueOnce(answer(message(2)));
    mockIsFocused = true;
    await rerender(undefined);
    await act(() => jest.advanceTimersByTimeAsync(0));
    expect(mockAsk).toHaveBeenCalledTimes(1);
    expect(mockMarkRead).toHaveBeenCalledTimes(1);
  });
});
