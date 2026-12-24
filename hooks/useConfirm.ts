import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

interface ConfirmOptions {
  title: string;
  /** Without one Android leaves an empty space in its place. */
  message: string;
  confirmLabel: string;
  /** "Cancel" by default. */
  cancelLabel?: string;
  /** Marks in red what can't be undone. */
  destructive?: boolean;
}

/** Asks before going on, in a system dialog: `if (await confirm({ … }))`. */
export default function useConfirm() {
  const { t } = useTranslation();

  return ({ title, message, confirmLabel, cancelLabel, destructive = false }: ConfirmOptions) =>
    new Promise<boolean>((resolve) =>
      Alert.alert(
        title,
        message,
        [
          { text: cancelLabel ?? t("common.cancel"), style: "cancel", onPress: () => resolve(false) },
          {
            text: confirmLabel,
            style: destructive ? "destructive" : "default",
            onPress: () => resolve(true),
          },
        ],
        { cancelable: true, onDismiss: () => resolve(false) },
      ),
    );
}
