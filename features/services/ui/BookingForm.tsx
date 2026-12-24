import DatePicker from "@/components/Primitives/DatePicker/DatePicker";
import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { useTranslation } from "react-i18next";
import useBookService from "../hooks/useBookService";
import { NAMESPACE } from "../i18n";
import { earliestBookingDate } from "../utils/booking";
import RequestCard from "./RequestCard";

interface BookingFormProps {
  serviceId: string;
  serviceName: string;
  advanceBookingDays: number | null;
  onClose: () => void;
}

export default function BookingForm({ serviceId, advanceBookingDays, ...card }: BookingFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const { draft, update, submit, ...status } = useBookService(serviceId);

  return (
    <RequestCard kind="booking" {...card} {...status} onSubmit={() => void submit()}>
      <DatePicker
        label={t("detail.booking.date")}
        placeholder={t("detail.booking.datePlaceholder")}
        confirmLabel={t("detail.booking.confirmDate")}
        value={draft.date}
        onChange={(date) => update("date", date)}
        minimumDate={earliestBookingDate(advanceBookingDays)}
      />
      <Input
        label={t("detail.booking.timeSlot")}
        placeholder={t("detail.booking.timeSlotPlaceholder")}
        value={draft.timeSlot}
        onChangeText={(timeSlot) => update("timeSlot", timeSlot)}
      />
      <TextArea
        label={t("detail.booking.notes")}
        placeholder={t("detail.booking.notesPlaceholder")}
        value={draft.notes}
        onChangeText={(notes) => update("notes", notes)}
        maxLength={500}
      />
    </RequestCard>
  );
}
