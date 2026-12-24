import { CombinedGraphQLErrors } from "@apollo/client/errors";
import axios from "axios";
import i18n from "i18next";
import { logger } from "./logger";
import { showError } from "./toast";

/** The gateway's message and code on a refused request, when it sent one. */
export function readGatewayError(error: unknown): { message?: string; code?: string } {
  if (!axios.isAxiosError(error)) return {};
  const body = error.response?.data as { message?: unknown; code?: unknown } | undefined;
  return {
    message: typeof body?.message === "string" ? body.message : undefined,
    code: typeof body?.code === "string" ? body.code : undefined,
  };
}

/** No session, too many requests or a failure of the gateway: it answers those in English, for logs. */
const NOT_FOR_PEOPLE = [401, 429, 500];

/** What the gateway wrote for the person. Its texts about photos are for logs too. */
function gatewayAnswer(error: unknown): string | undefined {
  const { message, code } = readGatewayError(error);
  if (code?.startsWith("IMAGE_")) return i18n.t("common.photoRefused");
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  return status && NOT_FOR_PEOPLE.includes(status) ? undefined : message;
}

/** What `fetch` says without a connection, and what Android says when it is lost halfway. */
const NO_ANSWER = /^(fetch failed|javax?\.net\.|okhttp3\.)/;

/** Nothing answered: no connection, or a very slow one. */
const isOffline = (error: unknown): boolean =>
  axios.isAxiosError(error) ? !error.response : error instanceof Error && NO_ANSWER.test(error.message);

/** What to tell the person: what the API said, or a text of ours, never the technical one. */
export function errorMessage(error: unknown, fallback?: string): string {
  if (isOffline(error)) return i18n.t("common.networkError");
  const answer = CombinedGraphQLErrors.is(error) ? error.message : gatewayAnswer(error);
  return answer || fallback || i18n.t("common.tryLater");
}

/** Whether the API answered that it does not exist, instead of failing to answer. */
export const isNotFound = (error: unknown): boolean =>
  CombinedGraphQLErrors.is(error) && error.errors.some(({ extensions }) => extensions?.code === "NOT_FOUND");

/** Runs an action and tells whether it worked; when it fails, a toast gives the message or the reason. */
export async function attempt(
  action: () => Promise<unknown>,
  title: string,
  message?: string,
): Promise<boolean> {
  try {
    await action();
    return true;
  } catch (error) {
    logger.warn(title, error);
    showError({ title, message: message && !isOffline(error) ? message : errorMessage(error) });
    return false;
  }
}
