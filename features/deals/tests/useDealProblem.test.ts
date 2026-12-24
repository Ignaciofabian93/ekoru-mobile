jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("../i18n", () => ({ NAMESPACE: "deals" }));

const mockCancel = jest.fn();
const mockDispute = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useMutation: (document: { definitions: { name?: { value: string } }[] }) => [
    document.definitions.some(({ name }) => name?.value === "CancelDeal") ? mockCancel : mockDispute,
  ],
}));
const mockBack = jest.fn((_fallback: string, onTransition?: () => void) => onTransition?.());
jest.mock("@/hooks/useAppRouter", () => ({ __esModule: true, default: () => ({ back: mockBack }) }));
const mockShowError = jest.fn();
jest.mock("@/lib/toast", () => ({
  showError: (...args: unknown[]) => mockShowError(...args),
  showSuccess: jest.fn(),
}));

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { act, renderHook } from "@testing-library/react-native";
import useDealProblem from "../hooks/useDealProblem";

describe("useDealProblem", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCancel.mockResolvedValue({});
    mockDispute.mockResolvedValue({});
  });

  it("needs a reason, and sends it without the spaces around", async () => {
    const { result } = await renderHook(() => useDealProblem(7));
    await act(() => result.current.setReason("   "));
    expect(result.current.canSend).toBe(false);
    await act(() => result.current.setReason(" Está roto "));
    expect(result.current.canSend).toBe(true);

    await act(() => result.current.send());
    expect(mockCancel).toHaveBeenCalledWith({ variables: { id: 7, reason: "Está roto" } });
    expect(mockDispute).not.toHaveBeenCalled();
    expect(mockBack).toHaveBeenCalled();
    expect(result.current.isSending).toBe(false);
  });

  it("asks EKORU for help instead, and stays there if it fails", async () => {
    mockDispute.mockRejectedValue(
      new CombinedGraphQLErrors({ errors: [{ message: "Solo un trato en curso puede disputarse" }] }),
    );
    const { result } = await renderHook(() => useDealProblem(7));
    await act(() => {
      result.current.setSolution("dispute");
      result.current.setReason("No llegó");
    });
    await act(() => result.current.send());
    expect(mockCancel).not.toHaveBeenCalled();
    expect(mockShowError).toHaveBeenCalledWith({
      title: "genericError",
      message: "Solo un trato en curso puede disputarse",
    });
    expect(mockBack).not.toHaveBeenCalled();
    expect(result.current.isSending).toBe(false);
  });
});
