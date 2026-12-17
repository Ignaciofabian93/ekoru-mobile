// Mock i18next — must be before any imports that use it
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

// Mock useAppRouter.
// back() must invoke its onTransition callback — that's where setLoading(false)
// lives in the success path, so without it loading stays true.
const mockBack = jest.fn().mockImplementation(
  (_fallback: string, onTransition?: () => void) => onTransition?.(),
);
const mockNavigate = jest.fn();
const mockReplace = jest.fn();
jest.mock("@/hooks/useAppRouter", () => ({
  __esModule: true,
  default: () => ({
    back: mockBack,
    navigate: mockNavigate,
    replace: mockReplace,
    isPending: false,
  }),
}));

// Mock toast
const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
jest.mock("@/lib/toast", () => ({
  showError: (...args: unknown[]) => mockShowError(...args),
  showSuccess: (...args: unknown[]) => mockShowSuccess(...args),
}));

// Two-step verification (WEB-20): the gateway calls and this phone's trust.
const mockVerifyCode = jest.fn();
const mockVerifyDevice = jest.fn();
const mockResend = jest.fn();
jest.mock("@/api/auth/twoFactor", () => ({
  TWO_FACTOR_EXPIRED: "TWO_FACTOR_EXPIRED",
  verifyLoginCode: (...args: unknown[]) => mockVerifyCode(...args),
  verifyLoginDevice: (...args: unknown[]) => mockVerifyDevice(...args),
  resendLoginCode: (...args: unknown[]) => mockResend(...args),
  readGatewayError: (err: { response?: { data?: { message?: string; code?: string } } }) => ({
    message: err?.response?.data?.message,
    code: err?.response?.data?.code,
  }),
}));

const mockGetDeviceId = jest.fn();
const mockReadSecret = jest.fn();
const mockForgetDevice = jest.fn();
jest.mock("@/lib/trustedDevice", () => ({
  getTrustedDeviceId: () => mockGetDeviceId(),
  readTrustedDeviceSecret: (prompt: string) => mockReadSecret(prompt),
  forgetTrustedDevice: () => mockForgetDevice(),
}));

// Mock Apollo client
const mockQuery = jest.fn();
jest.mock("@apollo/client/react", () => ({
  useApolloClient: () => ({ query: mockQuery }),
}));

// Mock auth store
const mockSetSession = jest.fn();
jest.mock("@/store/useAuthStore", () => ({
  __esModule: true,
  default: jest.fn(
    (selector: (s: { setSession: typeof mockSetSession }) => unknown) =>
      selector({ setSession: mockSetSession }),
  ),
}));

// Mock logger — prevents @sentry/react-native from spinning up background
// workers/timers that would keep Jest alive after the test run completes.
jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock Login REST API
const mockLogin = jest.fn();
jest.mock("@/api/auth/login", () => ({
  Login: (...args: unknown[]) => mockLogin(...args),
}));

import { act, renderHook } from "@testing-library/react-native";
import useLogin from "../hooks/useLogin";

const VALID_EMAIL = "test@example.com";
const VALID_PASSWORD = "secret123";

describe("useLogin", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Restore the back mock implementation after clearAllMocks resets it
    mockBack.mockImplementation(
      (_fallback: string, onTransition?: () => void) => onTransition?.(),
    );
    mockSetSession.mockResolvedValue(undefined);
    mockLogin.mockResolvedValue({
      token: "fake-token",
      refreshToken: "fake-refresh",
      message: "ok",
    });
    mockQuery.mockResolvedValue({ data: { me: { id: "seller-1" } } });
    mockGetDeviceId.mockResolvedValue(null);
    mockForgetDevice.mockResolvedValue(undefined);
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  it("initializes with empty fields and default state", () => {
    const { result } = renderHook(() => useLogin());

    expect(result.current.email).toBe("");
    expect(result.current.password).toBe("");
    expect(result.current.showPassword).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  // ── handleFieldChange ──────────────────────────────────────────────────────

  it("sanitizes email: trims whitespace and lowercases", () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: "  TEST@EXAMPLE.COM  " });
    });

    expect(result.current.email).toBe("test@example.com");
  });

  it("updates password unchanged via handleFieldChange", () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "password", value: "secret123" });
    });

    expect(result.current.password).toBe("secret123");
  });

  it("ignores unknown field names", () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "unknown", value: "something" });
    });

    expect(result.current.email).toBe("");
    expect(result.current.password).toBe("");
  });

  it("toggles showPassword via setShowPassword", () => {
    const { result } = renderHook(() => useLogin());

    act(() => { result.current.setShowPassword(true); });
    expect(result.current.showPassword).toBe(true);

    act(() => { result.current.setShowPassword(false); });
    expect(result.current.showPassword).toBe(false);
  });

  // ── Validation: empty fields ───────────────────────────────────────────────

  it("shows fieldsRequired error and does not call REST when email is empty", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "fieldsRequired",
    });
    expect(mockLogin).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  it("shows fieldsRequired error and does not call REST when password is empty", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "fieldsRequired",
    });
    expect(mockLogin).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  // ── REST error handling ────────────────────────────────────────────────────

  it("shows networkError when REST login throws", async () => {
    mockLogin.mockRejectedValueOnce(new Error("Network Error"));

    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "networkError",
    });
    expect(mockSetSession).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  it("shows invalidCredentials when REST login returns no token", async () => {
    mockLogin.mockResolvedValueOnce({ token: null, refreshToken: null, message: "bad" });

    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "invalidCredentials",
    });
    expect(mockSetSession).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  // ── GraphQL error handling ─────────────────────────────────────────────────

  it("shows networkError when GraphQL GET_ME throws", async () => {
    mockQuery.mockRejectedValueOnce(new Error("GraphQL error"));

    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "networkError",
    });
    expect(mockSetSession).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  it("shows userNotFound when GET_ME returns no seller", async () => {
    mockQuery.mockResolvedValueOnce({ data: { me: null } });

    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "userNotFound",
    });
    expect(mockSetSession).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  // ── setSession error handling ──────────────────────────────────────────────

  it("shows networkError when setSession throws", async () => {
    mockSetSession.mockRejectedValueOnce(new Error("Storage error"));

    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "networkError",
    });
    expect(result.current.loading).toBe(false);
  });

  // ── Happy path ─────────────────────────────────────────────────────────────

  it("calls setSession with token, seller, and refreshToken on success", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockSetSession).toHaveBeenCalledWith(
      "fake-token",
      { id: "seller-1" },
      "fake-refresh",
    );
    expect(mockShowError).not.toHaveBeenCalled();
  });

  it("calls back('/(tabs)') after a successful login", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockBack).toHaveBeenCalledWith("/(tabs)", expect.any(Function));
  });

  it("resets loading via the back() onTransition callback on success", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    // mockBack invokes its callback synchronously, so loading must be false
    expect(result.current.loading).toBe(false);
  });

  it("passes sanitized email to the REST API", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      // deliberately messy input — sanitizeEmail lowercases + strips spaces
      result.current.handleFieldChange({ name: "email", value: "  TEST@EXAMPLE.COM  " });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockLogin).toHaveBeenCalledWith(
      expect.objectContaining({ email: "test@example.com" }),
    );
  });

  it("does not show any error toast on a fully successful login", async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).not.toHaveBeenCalled();
  });

  it("shows the gateway's own words when it refuses the sign-in", async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { message: "Tu cuenta usa verificación en dos pasos. Actualiza la app" } },
    });
    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });

    await act(async () => { await result.current.handleLogin(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "Tu cuenta usa verificación en dos pasos. Actualiza la app",
    });
  });
});

describe("useLogin: two-step verification (WEB-20)", () => {
  const emailChallenge = {
    twoFactorRequired: true,
    challengeToken: "challenge-1",
    methods: ["EMAIL"],
    codeSent: true,
    expiresInSeconds: 600,
    resendAfterSeconds: 60,
    message: "Te enviamos un código",
  };
  const biometricChallenge = {
    ...emailChallenge,
    methods: ["BIOMETRIC", "EMAIL"],
    codeSent: false,
    resendAfterSeconds: 0,
  };
  const session = { token: "fake-token", refreshToken: "fake-refresh", message: "ok" };

  async function submitPassword(result: { current: ReturnType<typeof useLogin> }) {
    act(() => {
      result.current.handleFieldChange({ name: "email", value: VALID_EMAIL });
      result.current.handleFieldChange({ name: "password", value: VALID_PASSWORD });
    });
    await act(async () => { await result.current.handleLogin(); });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    mockBack.mockImplementation(
      (_fallback: string, onTransition?: () => void) => onTransition?.(),
    );
    mockSetSession.mockResolvedValue(undefined);
    mockQuery.mockResolvedValue({ data: { me: { id: "seller-1" } } });
    mockGetDeviceId.mockResolvedValue(null);
    mockForgetDevice.mockResolvedValue(undefined);
    mockResend.mockResolvedValue({
      codeSent: true,
      expiresInSeconds: 600,
      resendAfterSeconds: 60,
      message: "Te enviamos un código",
    });
  });

  it("tells the gateway it can show the step, with this phone's id", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(session);
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockLogin).toHaveBeenCalledWith({
      email: VALID_EMAIL,
      password: VALID_PASSWORD,
      deviceId: "device-1",
    });
  });

  it("shows the code step when an emailed code is due, without signing in", async () => {
    mockLogin.mockResolvedValue(emailChallenge);
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(result.current.step).toBe("code");
    expect(result.current.notice).toBe("Te enviamos un código");
    expect(result.current.resendIn).toBe(60);
    expect(result.current.loading).toBe(false);
    expect(mockSetSession).not.toHaveBeenCalled();
  });

  it("signs in with the code", async () => {
    mockLogin.mockResolvedValue(emailChallenge);
    mockVerifyCode.mockResolvedValue(session);
    const { result } = renderHook(() => useLogin());
    await submitPassword(result);

    act(() => { result.current.setCode("123-456"); });
    expect(result.current.code).toBe("123456");
    await act(async () => { await result.current.handleVerifyCode(); });

    expect(mockVerifyCode).toHaveBeenCalledWith({ challengeToken: "challenge-1", code: "123456" });
    expect(mockSetSession).toHaveBeenCalledWith("fake-token", { id: "seller-1" }, "fake-refresh");
  });

  it("goes back to the password when the challenge is gone", async () => {
    mockLogin.mockResolvedValue(emailChallenge);
    mockVerifyCode.mockRejectedValue({
      response: { data: { message: "Inicia sesión de nuevo.", code: "TWO_FACTOR_EXPIRED" } },
    });
    const { result } = renderHook(() => useLogin());
    await submitPassword(result);

    act(() => { result.current.setCode("123456"); });
    await act(async () => { await result.current.handleVerifyCode(); });

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "Inicia sesión de nuevo.",
    });
    expect(result.current.step).toBe("password");
  });

  it("signs in with the fingerprint or face on a trusted phone, with no email", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(biometricChallenge);
    mockReadSecret.mockResolvedValue({ status: "ok", secret: "phone-secret" });
    mockVerifyDevice.mockResolvedValue(session);
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockReadSecret).toHaveBeenCalledWith("twoFactor.biometricPrompt");
    expect(mockVerifyDevice).toHaveBeenCalledWith({
      challengeToken: "challenge-1",
      deviceId: "device-1",
      deviceSecret: "phone-secret",
    });
    expect(mockResend).not.toHaveBeenCalled();
    expect(mockSetSession).toHaveBeenCalled();
  });

  it("asks for an email code when the biometric prompt is cancelled, and keeps the phone", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(biometricChallenge);
    mockReadSecret.mockResolvedValue({ status: "cancelled" });
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockResend).toHaveBeenCalledWith({ challengeToken: "challenge-1" });
    expect(result.current.step).toBe("code");
    expect(mockForgetDevice).not.toHaveBeenCalled();
  });

  it("forgets a phone the gateway no longer trusts and falls back to the code", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(biometricChallenge);
    mockReadSecret.mockResolvedValue({ status: "ok", secret: "phone-secret" });
    mockVerifyDevice.mockRejectedValue({
      response: { data: { message: "x", code: "TWO_FACTOR_DEVICE_REFUSED" } },
    });
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockForgetDevice).toHaveBeenCalled();
    expect(mockResend).toHaveBeenCalled();
    expect(result.current.step).toBe("code");
  });

  it("forgets a phone whose biometrics changed", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(biometricChallenge);
    mockReadSecret.mockResolvedValue({ status: "gone" });
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockForgetDevice).toHaveBeenCalled();
    expect(mockVerifyDevice).not.toHaveBeenCalled();
    expect(result.current.step).toBe("code");
  });

  it("forgets a local trust the gateway didn't offer", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(emailChallenge);
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockForgetDevice).toHaveBeenCalled();
    expect(mockReadSecret).not.toHaveBeenCalled();
  });

  it("stops on a lock instead of falling back to the code", async () => {
    mockGetDeviceId.mockResolvedValue("device-1");
    mockLogin.mockResolvedValue(biometricChallenge);
    mockReadSecret.mockResolvedValue({ status: "ok", secret: "phone-secret" });
    mockVerifyDevice.mockRejectedValue({
      response: { data: { message: "La cuenta está bloqueada" } },
    });
    const { result } = renderHook(() => useLogin());

    await submitPassword(result);

    expect(mockShowError).toHaveBeenCalledWith({
      title: "errorTitle",
      message: "La cuenta está bloqueada",
    });
    expect(mockResend).not.toHaveBeenCalled();
    expect(mockForgetDevice).not.toHaveBeenCalled();
    expect(result.current.step).toBe("password");
    expect(result.current.loading).toBe(false);
  });
});
