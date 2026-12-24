import Modal from "@/components/Overlays/Modal/Modal";
import MainButton from "@/components/Primitives/Button/MainButton";
import Field from "@/components/Primitives/Field/Field";
import { Text } from "@/components/Primitives/Text/Text";
import { inputFrameClass, inputIconSize, inputSizeClass } from "@/design/input";
import { colors } from "@/design/tokens";
import { formatDate, toDate, toDateInput } from "@/utils/formatDate";
import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import clsx from "clsx";
import { Calendar } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable } from "react-native";

interface DatePickerProps {
  label: string;
  /** "YYYY-MM-DD", an ISO string, or empty. */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** The iOS sheet's confirm button. */
  confirmLabel?: string;
  maximumDate?: Date;
  minimumDate?: Date;
}

export default function DatePicker({
  label,
  value,
  onChange,
  placeholder,
  confirmLabel,
  maximumDate,
  minimumDate,
}: DatePickerProps) {
  const { t, i18n } = useTranslation();
  // The day on the picker while it is open; iOS commits it on confirm.
  const [draft, setDraft] = useState<Date | null>(null);
  // Only the day counts: an ISO time would shift it across time zones.
  const day = value.split("T")[0];

  const open = () => setDraft(day ? toDate(day) : new Date());
  const close = () => setDraft(null);

  const commit = (date: Date) => {
    onChange(toDateInput(date));
    close();
  };

  const handleAndroidChange = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === "set" && date) commit(date);
    else close();
  };

  const picker = { mode: "date", maximumDate, minimumDate } as const;

  return (
    <Field label={label}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={label}
        className={clsx(
          "flex flex-row items-center gap-2",
          inputFrameClass[draft ? "focused" : "idle"],
          inputSizeClass.md,
        )}
      >
        <Calendar size={inputIconSize.md} color={colors.foregroundTertiary} strokeWidth={2} />
        <Text className={clsx("flex-1", day ? "text-input-text" : "text-input-placeholder")}>
          {day ? formatDate(day, i18n.language, "long") : placeholder}
        </Text>
      </Pressable>

      {Platform.OS === "android" && draft ? (
        <DateTimePicker {...picker} value={draft} display="calendar" onChange={handleAndroidChange} />
      ) : null}

      {Platform.OS === "ios" ? (
        <Modal isOpen={draft !== null} onClose={close} title={label} size="sm">
          <DateTimePicker
            {...picker}
            value={draft ?? new Date()}
            display="spinner"
            onChange={(_event, date) => date && setDraft(date)}
            style={{ width: "100%" }}
          />
          <MainButton
            text={confirmLabel ?? t("common.confirm")}
            onPress={() => draft && commit(draft)}
            fullWidth
            className="mt-4"
          />
        </Modal>
      ) : null}
    </Field>
  );
}
