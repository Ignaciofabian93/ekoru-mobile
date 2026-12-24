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

const mockBack = jest.fn();
const mockReplace = jest.fn();
jest.mock("@/hooks/useAppRouter", () => ({
  __esModule: true,
  default: () => ({ back: mockBack, replace: mockReplace }),
}));

// Sign-in again after the change (USR-17)
const mockLogin = jest.fn();
jest.mock("@/api/auth/login", () => ({
  Login: (...args: unknown[]) => mockLogin(...args),
}));

const mockSignOut = jest.fn();
jest.mock("@/hooks/useSignOut", () => ({
  __esModule: true,
  default: () => ({ signOut: mockSignOut, isSigningOut: false }),
}));

const mockSetSession = jest.fn();
const mockSeller = { id: "seller-1", email: "ana@example.com" };
jest.mock("@/store/useAuthStore", () => ({
  __esModule: true,
  default: (selector: (s: unknown) => unknown) =>
    selector({ seller: mockSeller, setSession: mockSetSession }),
}));

// Mock toast helpers
const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
jest.mock("@/lib/toast", () => ({
  showError: (...args: unknown[]) => mockShowError(...args),
  showSuccess: (...args: unknown[]) => mockShowSuccess(...args),
}));

// Mock Apollo mutation
const mockUpdatePassword = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useMutation: () => [mockUpdatePassword, { loading: false }],
}));

jest.mock("@/hooks/useApiLanguage", () => ({ __esModule: true, default: () => "ES" }));

import { act, renderHook } from "@testing-library/react-native";
import useChangePassword from "../hooks/useChangePassword";

describe("useChangePassword", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdatePassword.mockResolvedValue({});
    mockLogin.mockResolvedValue({ token: "new-access", refreshToken: "new-refresh" });
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  it("initialises with empty fields", async () => {
    const { result } = await renderHook(() => useChangePassword());

    expect(result.current.currentPassword).toBe("");
    expect(result.current.newPassword).toBe("");
    expect(result.current.confirmPassword).toBe("");
    expect(result.current.loading).toBe(false);
  });

  // ── Field setters ──────────────────────────────────────────────────────────

  it("updates currentPassword", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => result.current.setCurrentPassword("old123"));
    expect(result.current.currentPassword).toBe("old123");
  });

  it("updates newPassword", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => result.current.setNewPassword("new456"));
    expect(result.current.newPassword).toBe("new456");
  });

  it("updates confirmPassword", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => result.current.setConfirmPassword("new456"));
    expect(result.current.confirmPassword).toBe("new456");
  });

  // ── Validation: empty fields ───────────────────────────────────────────────

  it("shows error when currentPassword is empty", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => {
      result.current.setNewPassword("new456");
      result.current.setConfirmPassword("new456");
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "error_fillFields",
    });
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it("shows error when newPassword is empty", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => {
      result.current.setCurrentPassword("old123");
      result.current.setConfirmPassword("new456");
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "error_fillFields",
    });
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it("shows error when confirmPassword is empty", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => {
      result.current.setCurrentPassword("old123");
      result.current.setNewPassword("new456");
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "error_fillFields",
    });
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  // ── Validation: password mismatch ──────────────────────────────────────────

  it("shows error when newPassword and confirmPassword do not match", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => {
      result.current.setCurrentPassword("old123");
      result.current.setNewPassword("new456");
      result.current.setConfirmPassword("different789");
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "error_passwordMismatch",
    });
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  // ── Happy path ─────────────────────────────────────────────────────────────

  it("calls updatePassword mutation with correct variables when all fields are valid", async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => {
      result.current.setCurrentPassword("old123");
      result.current.setNewPassword("new456");
      result.current.setConfirmPassword("new456");
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(mockUpdatePassword).toHaveBeenCalledWith({
      variables: { currentPassword: "old123", newPassword: "new456", language: "ES" },
    });
    expect(mockShowError).not.toHaveBeenCalled();
  });

  // ── Staying signed in after the change (USR-17) ────────────────────────────

  const submitValid = async () => {
    const { result } = await renderHook(() => useChangePassword());
    await act(() => {
      result.current.setCurrentPassword("old12345");
      result.current.setNewPassword("new45678");
      result.current.setConfirmPassword("new45678");
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    return result;
  };

  it("signs in again with the new password and keeps this device signed in", async () => {
    await submitValid();
    expect(mockLogin).toHaveBeenCalledWith({ email: "ana@example.com", password: "new45678" });
    expect(mockSetSession).toHaveBeenCalledWith("new-access", mockSeller, "new-refresh");
    expect(mockShowSuccess).toHaveBeenCalled();
    expect(mockBack).toHaveBeenCalled();
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it("sends the person to sign in when signing in again fails", async () => {
    mockLogin.mockRejectedValue(new Error("network"));
    await submitValid();
    expect(mockSetSession).not.toHaveBeenCalled();
    expect(mockSignOut).toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith("/(auth)");
  });

  it("shows the error and stays put when the change is refused", async () => {
    mockUpdatePassword.mockRejectedValue(new Error("wrong current password"));
    const result = await submitValid();
    expect(mockShowError).toHaveBeenCalledWith({ title: "errorTitle", message: "errorMessage" });
    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(result.current.newPassword).toBe("new45678");
  });
});
