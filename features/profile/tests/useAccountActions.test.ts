jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "es-CL" } }),
}));
jest.mock("../ui/settings/i18n", () => ({ NAMESPACE: "settings" }));

const mockDeactivate = jest.fn();
const mockReactivate = jest.fn();
const mockDelete = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useMutation: (document: { definitions: { name?: { value: string } }[] }) => {
    const name = document.definitions[0]?.name?.value;
    return [
      { DeactivateAccount: mockDeactivate, ReactivateAccount: mockReactivate }[name ?? ""] ?? mockDelete,
    ];
  },
}));

const mockConfirm = jest.fn();
jest.mock("@/hooks/useConfirm", () => ({ __esModule: true, default: () => mockConfirm }));
const mockGoToTab = jest.fn((_tab: string, onTransition?: () => void) => onTransition?.());
jest.mock("@/hooks/useAppRouter", () => ({
  __esModule: true,
  default: () => ({ goToTab: mockGoToTab }),
}));
const mockSignOut = jest.fn();
jest.mock("@/hooks/useSignOut", () => ({ __esModule: true, default: () => ({ signOut: mockSignOut }) }));
const mockForgetDevice = jest.fn();
jest.mock("@/lib/trustedDevice", () => ({ forgetTrustedDevice: () => mockForgetDevice() }));
const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
jest.mock("@/lib/toast", () => ({
  showError: (...args: unknown[]) => mockShowError(...args),
  showSuccess: (...args: unknown[]) => mockShowSuccess(...args),
}));

import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { act, renderHook } from "@testing-library/react-native";
import useAccountActions from "../hooks/useAccountActions";

const seller = { id: "ana", isActive: true } as Seller;

describe("useAccountActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ seller });
    mockConfirm.mockResolvedValue(true);
    mockDeactivate.mockResolvedValue({});
    mockReactivate.mockResolvedValue({});
    mockDelete.mockResolvedValue({});
  });

  it("pauses the account and brings it back, on the phone too", async () => {
    const { result } = await renderHook(() => useAccountActions());
    expect(result.current.isPaused).toBe(false);

    await act(() => result.current.pause());
    expect(mockDeactivate).toHaveBeenCalledTimes(1);
    expect(result.current.isPaused).toBe(true);

    await act(() => result.current.resume());
    expect(mockReactivate).toHaveBeenCalledTimes(1);
    expect(result.current.isPaused).toBe(false);
  });

  it("does nothing until the person confirms", async () => {
    mockConfirm.mockResolvedValue(false);
    const { result } = await renderHook(() => useAccountActions());
    await act(() => result.current.pause());
    await act(() => result.current.remove());
    expect(mockDeactivate).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes the account, forgets the phone and signs out", async () => {
    const { result } = await renderHook(() => useAccountActions());
    await act(() => result.current.remove());
    expect(mockConfirm).toHaveBeenCalledWith(expect.objectContaining({ destructive: true }));
    expect(mockForgetDevice).toHaveBeenCalled();
    expect(mockSignOut).toHaveBeenCalled();
    expect(mockGoToTab).toHaveBeenCalled();
    expect(result.current.busy).toBeNull();
  });

  it("stays signed in and says why when the API refuses", async () => {
    mockDelete.mockRejectedValue(
      new CombinedGraphQLErrors({ errors: [{ message: "Tienes un pedido en curso" }] }),
    );
    const { result } = await renderHook(() => useAccountActions());
    await act(() => result.current.remove());
    expect(mockShowError).toHaveBeenCalledWith({
      title: "account.deleteFailed",
      message: "Tienes un pedido en curso",
    });
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(result.current.busy).toBeNull();
  });
});
