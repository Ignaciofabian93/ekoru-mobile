// Mock i18next — must come before any imports that use it
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: "3rdParty", init: jest.fn() },
}));

jest.mock("@/i18n", () => ({
  __esModule: true,
  default: {
    use: () => ({ init: jest.fn() }),
  },
  registerTranslations: jest.fn(),
}));

// Mock toast helpers
const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
jest.mock("@/lib/toast", () => ({
  showError: (...args: unknown[]) => mockShowError(...args),
  showSuccess: (...args: unknown[]) => mockShowSuccess(...args),
}));

// Mock Apollo mutation
const mockUpdateSellerPreferences = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useMutation: () => [mockUpdateSellerPreferences, { loading: false }],
}));

// The gateway's trusted-phone calls
const mockEnroll = jest.fn();
const mockRemove = jest.fn();
jest.mock("@/api/auth/twoFactor", () => ({
  enrollTrustedDevice: (...args: unknown[]) => mockEnroll(...args),
  removeTrustedDevice: (...args: unknown[]) => mockRemove(...args),
}));

// This phone's keychain
const mockGetDeviceId = jest.fn();
const mockSaveDevice = jest.fn();
const mockForgetDevice = jest.fn();
let mockBiometricsAvailable = true;
jest.mock("@/lib/trustedDevice", () => ({
  canUseBiometrics: () => mockBiometricsAvailable,
  getTrustedDeviceId: () => mockGetDeviceId(),
  saveTrustedDevice: (...args: unknown[]) => mockSaveDevice(...args),
  forgetTrustedDevice: () => mockForgetDevice(),
}));

// Mock auth store
const mockRefreshSeller = jest.fn();
let mockTwoFactorOn = false;
jest.mock("@/store/useAuthStore", () => ({
  __esModule: true,
  default: jest.fn((selector?: (s: unknown) => unknown) => {
    const state = {
      seller: { id: "seller-1", preferences: { enableTwoFactorAuth: mockTwoFactorOn } },
      refreshSeller: mockRefreshSeller,
    };
    return selector ? selector(state) : state;
  }),
}));

import { act, renderHook, waitFor } from "@testing-library/react-native";
import useTwoFactorAuth from "../hooks/useTwoFactorAuth";

describe("useTwoFactorAuth (WEB-20)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTwoFactorOn = false;
    mockBiometricsAvailable = true;
    mockGetDeviceId.mockResolvedValue(null);
    mockUpdateSellerPreferences.mockResolvedValue({});
    mockForgetDevice.mockResolvedValue(undefined);
    mockSaveDevice.mockResolvedValue(undefined);
    mockRefreshSeller.mockResolvedValue(undefined);
    mockEnroll.mockResolvedValue({ deviceId: "device-1", deviceSecret: "secret-1" });
    mockRemove.mockResolvedValue({ success: true });
  });

  it("starts from the account setting and this phone's trust", async () => {
    mockTwoFactorOn = true;
    mockGetDeviceId.mockResolvedValue("device-1");
    const { result } = await renderHook(() => useTwoFactorAuth());

    expect(result.current.enabled).toBe(true);
    await waitFor(() => expect(result.current.biometric).toBe(true));
    expect(result.current.biometricsAvailable).toBe(true);
  });

  it("saves only the setting the API declares", async () => {
    const { result } = await renderHook(() => useTwoFactorAuth());

    await act(async () => {
      await result.current.toggleTwoFactor(true);
    });

    expect(mockUpdateSellerPreferences).toHaveBeenCalledWith({
      variables: { input: { enableTwoFactorAuth: true } },
    });
    expect(result.current.enabled).toBe(true);
    expect(mockRefreshSeller).toHaveBeenCalledWith({
      id: "seller-1",
      preferences: { enableTwoFactorAuth: true },
    });
    expect(mockShowSuccess).toHaveBeenCalledWith({
      title: "security.twoFactorOn",
      message: "security.twoFactorOnMessage",
    });
  });

  it("forgets this phone when the setting is turned off", async () => {
    mockTwoFactorOn = true;
    mockGetDeviceId.mockResolvedValue("device-1");
    const { result } = await renderHook(() => useTwoFactorAuth());
    await waitFor(() => expect(result.current.biometric).toBe(true));

    await act(async () => {
      await result.current.toggleTwoFactor(false);
    });

    expect(mockForgetDevice).toHaveBeenCalled();
    expect(result.current.biometric).toBe(false);
    expect(result.current.enabled).toBe(false);
  });

  it("puts the switch back when the save fails", async () => {
    mockUpdateSellerPreferences.mockRejectedValue(new Error("network"));
    const { result } = await renderHook(() => useTwoFactorAuth());

    await act(async () => {
      await result.current.toggleTwoFactor(true);
    });

    expect(result.current.enabled).toBe(false);
    expect(mockShowError).toHaveBeenCalledWith({
      title: "security.title",
      message: "saveFailed",
    });
  });

  it("trusts this phone and keeps the secret behind biometrics", async () => {
    mockTwoFactorOn = true;
    const { result } = await renderHook(() => useTwoFactorAuth());

    await act(async () => {
      await result.current.toggleBiometric(true);
    });

    expect(mockEnroll).toHaveBeenCalled();
    expect(mockSaveDevice).toHaveBeenCalledWith({
      deviceId: "device-1",
      deviceSecret: "secret-1",
      prompt: "security.biometricPrompt",
    });
    expect(result.current.biometric).toBe(true);
  });

  it("removes the enrollment when the biometric prompt is cancelled", async () => {
    mockTwoFactorOn = true;
    mockSaveDevice.mockRejectedValue(new Error("cancelled"));
    const { result } = await renderHook(() => useTwoFactorAuth());

    await act(async () => {
      await result.current.toggleBiometric(true);
    });

    expect(mockRemove).toHaveBeenCalledWith("device-1");
    expect(result.current.biometric).toBe(false);
    expect(mockShowError).toHaveBeenCalledWith({
      title: "security.title",
      message: "security.biometricFailed",
    });
  });

  it("stops trusting this phone, even when the server can't be reached", async () => {
    mockTwoFactorOn = true;
    mockGetDeviceId.mockResolvedValue("device-1");
    mockRemove.mockRejectedValue(new Error("offline"));
    const { result } = await renderHook(() => useTwoFactorAuth());
    await waitFor(() => expect(result.current.biometric).toBe(true));

    await act(async () => {
      await result.current.toggleBiometric(false);
    });

    expect(mockRemove).toHaveBeenCalledWith("device-1");
    expect(mockForgetDevice).toHaveBeenCalled();
    expect(result.current.biometric).toBe(false);
    expect(mockShowError).not.toHaveBeenCalled();
  });
});
