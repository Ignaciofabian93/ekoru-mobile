import Notice from "@/components/Feedback/Notice/Notice";
import MainButton from "@/components/Primitives/Button/MainButton";
import useRequireAuth from "@/hooks/useRequireAuth";
import { CalendarPlus, FileText, Info } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ServiceDetail } from "../hooks/useService";
import { NAMESPACE } from "../i18n";
import BookingForm from "./BookingForm";
import QuoteForm from "./QuoteForm";

/** A priced service can be booked and quoted; one priced by quote can only be quoted. */
export default function ServiceActions({ service }: { service: ServiceDetail }) {
  const { t } = useTranslation(NAMESPACE);
  const { requireAuth } = useRequireAuth();
  const [form, setForm] = useState<"booking" | "quote" | null>(null);
  const canBook = service.pricingType !== "QUOTATION";
  // A quote is paid through EKORU, so the provider has to be able to receive it.
  const canQuote = service.seller?.canReceivePayments !== false;

  const open = (next: "booking" | "quote") => () => {
    if (requireAuth()) setForm(next);
  };
  const formProps = { serviceId: service.id, serviceName: service.name, onClose: () => setForm(null) };

  return (
    <>
      {form === "booking" ? (
        <BookingForm {...formProps} advanceBookingDays={service.advanceBookingDays} />
      ) : canBook ? (
        <MainButton
          text={t("detail.actions.book")}
          leftIcon={CalendarPlus}
          size="lg"
          fullWidth
          onPress={open("booking")}
        />
      ) : null}
      {form === "quote" ? (
        <QuoteForm {...formProps} />
      ) : canQuote ? (
        <MainButton
          text={t("detail.actions.requestQuote")}
          leftIcon={FileText}
          variant={canBook ? "outline" : "primary"}
          size="lg"
          fullWidth
          onPress={open("quote")}
        />
      ) : null}
      {!canBook && !canQuote ? (
        <Notice icon={Info} tone="amber" description={t("detail.actions.quotesUnavailable")} />
      ) : null}
    </>
  );
}
