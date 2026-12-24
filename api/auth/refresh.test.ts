jest.mock("@/config/endpoints", () => ({ REST_URL: "https://api.test/session" }));
jest.mock("@/lib/clientContext", () => ({
  clientContextHeaders: () => ({ "X-Ekoru-Session-Id": "session-1" }),
}));

const mockUpdateToken = jest.fn();
let mockStoredRefresh: string | null = "old-refresh";
jest.mock("@/store/useAuthStore", () => ({
  __esModule: true,
  default: {
    getState: () => ({ refreshToken: mockStoredRefresh, updateToken: mockUpdateToken }),
  },
}));

jest.mock("@/api/auth/logout", () => ({ Logout: jest.fn() }));

import { Logout } from "./logout";
import { RefreshToken } from "./refresh";

const answer = (status: number, body: unknown) =>
  new Promise((resolve) =>
    // Still running while the other callers ask.
    setTimeout(() => resolve({ ok: status < 400, status, json: async () => body }), 10),
  );

describe("RefreshToken (GW-8)", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockStoredRefresh = "old-refresh";
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it("renews once for callers that ask at the same time", async () => {
    fetchMock.mockReturnValue(
      answer(201, { token: "new-access", refreshToken: "new-refresh", success: true }),
    );

    const results = await Promise.all([RefreshToken(), RefreshToken(), RefreshToken()]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("https://api.test/session/refresh", {
      method: "POST",
      headers: { "X-Ekoru-Session-Id": "session-1", "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: "old-refresh" }),
    });
    expect(results.map((r) => r?.token)).toEqual(["new-access", "new-access", "new-access"]);
  });

  it("saves the rotated refresh token with the access token", async () => {
    fetchMock.mockReturnValue(
      answer(201, { token: "new-access", refreshToken: "new-refresh", success: true }),
    );

    await RefreshToken();

    // Keeping the old one made the next renewal fail and signed the person out.
    expect(mockUpdateToken).toHaveBeenCalledWith("new-access", "new-refresh");
  });

  it("answers null, without throwing, when the renewal is refused", async () => {
    fetchMock.mockReturnValue(answer(401, { message: "revoked" }));

    await expect(RefreshToken()).resolves.toBeNull();
    expect(mockUpdateToken).not.toHaveBeenCalled();
  });

  it("throws, instead of refusing, when the gateway is down or out of reach", async () => {
    fetchMock.mockReturnValueOnce(answer(503, {}));
    await expect(RefreshToken()).rejects.toThrow("503");

    fetchMock.mockRejectedValueOnce(new Error("fetch failed: no connection"));
    await expect(RefreshToken()).rejects.toThrow("fetch failed");
    expect(mockUpdateToken).not.toHaveBeenCalled();
  });

  it("drops a session that was signed out while it renewed", async () => {
    fetchMock.mockReturnValue(answer(201, { token: "new-access", refreshToken: "new-refresh" }));
    const renewal = RefreshToken();
    mockStoredRefresh = null;

    await expect(renewal).rejects.toThrow("changed");
    expect(mockUpdateToken).not.toHaveBeenCalled();
    expect(Logout).toHaveBeenCalledWith("new-refresh");
  });

  it("answers null without a call when there is no refresh token", async () => {
    mockStoredRefresh = null;

    await expect(RefreshToken()).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("starts a new renewal once the previous one finished", async () => {
    fetchMock.mockImplementation(() => answer(201, { token: "t", refreshToken: "r", success: true }));

    await RefreshToken();
    await RefreshToken();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
