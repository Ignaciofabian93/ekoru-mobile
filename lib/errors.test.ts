import i18n from "@/i18n";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { AxiosError, type AxiosResponse } from "axios";
import { attempt, errorMessage } from "./errors";

const mockShowError = jest.fn();
jest.mock("./toast", () => ({ showError: (options: unknown) => mockShowError(options) }));
jest.mock("./logger", () => ({ logger: { warn: jest.fn() } }));

const apiError = (message: string) => new CombinedGraphQLErrors({ errors: [{ message }] });
const gatewayError = (data?: object) =>
  new AxiosError(
    "Request failed with status code 413",
    "ERR_BAD_REQUEST",
    undefined,
    undefined,
    data as AxiosResponse | undefined,
  );
const offline = new Error("fetch failed: no connection");
const lostHalfway = new Error("java.net.ProtocolException: unexpected end of stream");
const technical = new Error("Call to function 'ExpoWebBrowser.openBrowserAsync' has been rejected.");

const tryLater = i18n.t("common.tryLater");
const checkConnection = i18n.t("common.networkError");

describe("errorMessage", () => {
  it("repeats what the API or the gateway said", () => {
    expect(errorMessage(apiError("Sin stock"), "No pudimos")).toBe("Sin stock");
    expect(errorMessage(gatewayError({ data: { message: "Tu clave no coincide" } }))).toBe(
      "Tu clave no coincide",
    );
  });

  it("says in our words what the gateway only writes in English", () => {
    const refused = gatewayError({
      data: { code: "IMAGE_UNREADABLE", message: "The image could not be read" },
    });
    expect(errorMessage(refused)).toBe(i18n.t("common.photoRefused"));
    for (const status of [401, 429, 500])
      expect(errorMessage(gatewayError({ status, data: { message: "Too Many Requests" } }))).toBe(tryLater);
  });

  it("blames the connection only when nothing answered", () => {
    expect(errorMessage(offline, "No pudimos")).toBe(checkConnection);
    expect(errorMessage(lostHalfway, "No pudimos")).toBe(checkConnection);
    expect(errorMessage(gatewayError())).toBe(checkConnection);
    expect(errorMessage(gatewayError({ data: {} }))).toBe(tryLater);
  });

  it("never shows a technical text", () => {
    expect(errorMessage(technical, "No pudimos")).toBe("No pudimos");
    expect(errorMessage(technical)).toBe(tryLater);
    expect(errorMessage("odd")).toBe(tryLater);
  });
});

describe("attempt", () => {
  const failWith = async (error: unknown, message?: string) => {
    await attempt(() => Promise.reject(error), "No se guardó", message);
    return mockShowError.mock.lastCall?.[0];
  };

  it("tells whether it worked", async () => {
    await expect(attempt(() => Promise.resolve(), "x")).resolves.toBe(true);
    await expect(attempt(() => Promise.reject(technical), "x")).resolves.toBe(false);
  });

  it("gives the reason, or the message chosen for that action unless there is no connection", async () => {
    expect(await failWith(apiError("Ya existe"))).toEqual({ title: "No se guardó", message: "Ya existe" });
    expect(await failWith(apiError("Ya existe"), "Revisa tu clave")).toMatchObject({
      message: "Revisa tu clave",
    });
    expect(await failWith(offline, "Revisa tu clave")).toMatchObject({ message: checkConnection });
  });
});
