import * as Sentry from "@sentry/react-native";

type LogLevel = "warn" | "error";

function log(level: LogLevel, context: string, detail?: unknown, extra?: Record<string, unknown>) {
  const print = level === "error" ? console.error : console.warn;
  print(`[${new Date().toISOString()}] [${level.toUpperCase()}] [${context}]`, detail, extra ?? "");

  if (level === "error" && detail instanceof Error) {
    Sentry.captureException(detail, { extra: { context, ...extra } });
  }
}

/** Every log goes through here; errors also reach Sentry. */
export const logger = {
  warn: (context: string, message?: unknown, extra?: Record<string, unknown>) =>
    log("warn", context, message, extra),
  error: (context: string, error?: unknown, extra?: Record<string, unknown>) =>
    log("error", context, error, extra),
};

/** What Sentry keeps of each step before an error: never what the person sent, tapped or looked for. */
export function withoutPersonalData({ message, data, ...step }: Sentry.Breadcrumb): Sentry.Breadcrumb {
  // Its data can be a whole failed request, with the password in it
  if (step.category === "console") return { ...step, message };
  if (step.type === "http") return { ...step, data: { ...data, url: String(data?.url).split("?")[0] } };
  return step;
}
