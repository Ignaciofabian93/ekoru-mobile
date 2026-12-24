import { GATEWAY_BASE_URL } from "@/config/endpoints";
import { openBrowser } from "@/lib/browser";
import type { PaymentProviderId, PaymentRedirect } from "@/types/checkout";

/** Where the provider sends the buyer back: the gateway, which commits the payment. */
export const paymentReturnUrl = (provider: PaymentProviderId): string =>
  `${GATEWAY_BASE_URL}/payments/return/${provider.toLowerCase()}`;

/** Opens the provider until the buyer comes back, which never means "paid": ask the API afterwards. */
export async function openPaymentHandoff(redirect: PaymentRedirect): Promise<void> {
  // Webpay only takes a form POST, so the gateway serves a page that sends it
  const url =
    redirect.kind === "WEBPAY_FORM"
      ? `${GATEWAY_BASE_URL}/payments/webpay/redirect?url=${encodeURIComponent(
          redirect.url,
        )}&token=${encodeURIComponent(redirect.token)}`
      : redirect.url;
  await openBrowser(url);
}
