jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("../ui/settings/i18n", () => ({ NAMESPACE: "settings" }));

const mockUpdate = jest.fn();
jest.mock("@apollo/client/react", () => ({ useMutation: () => [mockUpdate] }));
const mockShowError = jest.fn();
jest.mock("@/lib/toast", () => ({ showError: (...args: unknown[]) => mockShowError(...args) }));

import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { act, renderHook } from "@testing-library/react-native";
import usePreferenceSwitch from "../hooks/usePreferenceSwitch";

const preferences = {
  enableEmailNotifications: true,
  enableTwoFactorAuth: true,
  showMySocials: false,
  showMyAddress: false,
};

describe("usePreferenceSwitch", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ seller: { id: "ana", preferences } as Seller });
  });

  it("shows the change while it saves and keeps the other preferences", async () => {
    let answer: (value: unknown) => void = () => undefined;
    mockUpdate.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { result } = await renderHook(() => usePreferenceSwitch("showMySocials", "Privacidad"));

    let saving: Promise<void> = Promise.resolve();
    await act(() => void (saving = result.current.onChange(true)));
    expect(result.current).toMatchObject({ value: true, loading: true, disabled: true });

    await act(async () => {
      answer({ data: { updateSellerPreferences: { ...preferences, showMySocials: true } } });
      await saving;
    });
    expect(mockUpdate).toHaveBeenCalledWith({ variables: { input: { showMySocials: true } } });
    expect(result.current).toMatchObject({ value: true, loading: false });
    expect(useAuthStore.getState().seller?.preferences).toEqual({ ...preferences, showMySocials: true });
  });

  it("goes back when it could not be saved", async () => {
    mockUpdate.mockRejectedValue(new Error("network"));
    const { result } = await renderHook(() => usePreferenceSwitch("showMyAddress", "Privacidad"));
    await act(() => result.current.onChange(true));
    expect(result.current).toMatchObject({ value: false, loading: false });
    expect(mockShowError).toHaveBeenCalledWith({ title: "Privacidad", message: "saveFailed" });
  });
});
