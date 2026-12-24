jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("../i18n", () => ({ NAMESPACE: "contact" }));

const mockReport = jest.fn();
jest.mock("@apollo/client/react", () => ({ useMutation: () => [mockReport] }));
const mockBack = jest.fn((_fallback: string, onTransition?: () => void) => onTransition?.());
jest.mock("@/hooks/useAppRouter", () => ({ __esModule: true, default: () => ({ back: mockBack }) }));
const mockShowError = jest.fn();
jest.mock("@/lib/toast", () => ({
  showError: (...args: unknown[]) => mockShowError(...args),
  showSuccess: jest.fn(),
}));

import { act, renderHook } from "@testing-library/react-native";
import useReport from "../hooks/useReport";

describe("useReport", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockReport.mockResolvedValue({});
  });

  it("sends the reason, with or without details", async () => {
    const { result } = await renderHook(() => useReport("PRODUCT", "12"));
    expect(result.current.canSend).toBe(false);
    await act(() => result.current.setReason("SCAM"));
    expect(result.current.canSend).toBe(true);

    await act(() => result.current.send());
    expect(mockReport).toHaveBeenCalledWith({
      variables: { input: { targetType: "PRODUCT", targetId: "12", reason: "SCAM", details: null } },
    });
    expect(mockBack).toHaveBeenCalled();
    expect(result.current.isSending).toBe(false);
  });

  it("asks for details when the reason is another one, and stays there if it fails", async () => {
    mockReport.mockRejectedValue(new Error("offline"));
    const { result } = await renderHook(() => useReport("SELLER", "seller-1"));
    await act(() => result.current.setReason("OTHER"));
    expect(result.current.canSend).toBe(false);
    await act(() => result.current.setDetails(" Usa mis fotos "));
    expect(result.current.canSend).toBe(true);

    await act(() => result.current.send());
    expect(mockReport).toHaveBeenCalledWith({
      variables: { input: expect.objectContaining({ details: "Usa mis fotos" }) },
    });
    expect(mockShowError).toHaveBeenCalled();
    expect(mockBack).not.toHaveBeenCalled();
  });
});
