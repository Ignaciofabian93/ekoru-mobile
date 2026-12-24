import * as Sentry from "@sentry/react-native";
import { AxiosError, AxiosHeaders } from "axios";
import { logger, withoutPersonalData } from "./logger";

const failedLogin = () =>
  new AxiosError("Request failed with status code 500", AxiosError.ERR_BAD_RESPONSE, {
    headers: new AxiosHeaders(),
    data: JSON.stringify({ email: "persona@example.test", password: "Prueba123" }),
  });

describe("logger", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation();
    jest.spyOn(console, "warn").mockImplementation();
  });

  afterEach(() => jest.restoreAllMocks());

  it("sends errors to Sentry, and warnings only to the console", () => {
    const error = failedLogin();
    logger.warn("photos", error);
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(Sentry.captureException).not.toHaveBeenCalled();

    logger.error("login", error);
    expect(Sentry.captureException).toHaveBeenCalledWith(error, { extra: { context: "login" } });
  });
});

describe("withoutPersonalData", () => {
  it("keeps the text of a log, not the request that failed", () => {
    const step = {
      category: "console",
      level: "error" as const,
      message: "[login] AxiosError: Request failed with status code 500",
      data: { logger: "console", arguments: ["[login]", failedLogin()] },
    };

    expect(withoutPersonalData(step)).toEqual({
      category: "console",
      level: "error",
      message: "[login] AxiosError: Request failed with status code 500",
    });
  });

  it("keeps where a request went, not what it looked for", () => {
    const data = { method: "GET", status_code: 200, url: "https://example.test/points?lat=-33.4489" };

    expect(withoutPersonalData({ type: "http", category: "fetch", data }).data).toEqual({
      method: "GET",
      status_code: 200,
      url: "https://example.test/points",
    });
  });

  it("keeps that something was tapped, not its text", () => {
    const step = {
      type: "user",
      category: "touch",
      message: "Touch event within element: Ana Rojas",
      data: { path: [{ name: "Pressable", label: "Ana Rojas" }] },
    };

    expect(withoutPersonalData(step)).toEqual({ type: "user", category: "touch" });
  });
});
