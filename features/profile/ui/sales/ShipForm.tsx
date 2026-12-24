import { RecordActions } from "@/components/Cards/RecordCard/RecordCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { Truck } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";

interface ShipFormProps {
  busy: boolean;
  onShip: (tracking: string) => Promise<boolean>;
}

/** Marks an order as shipped, with its tracking number if there is one. */
export default function ShipForm({ busy, onShip }: ShipFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const [tracking, setTracking] = useState("");

  if (!isOpen) {
    return (
      <MainButton
        text={t("sales.actions.ship")}
        leftIcon={Truck}
        disabled={busy}
        onPress={() => setOpen(true)}
        fullWidth
      />
    );
  }

  const ship = async () => {
    if (await onShip(tracking)) setOpen(false);
  };

  return (
    <>
      <Text size="sm" color="secondary" className="leading-5">
        {t("sales.ship.description")}
      </Text>
      <Input
        label={t("sales.ship.trackingLabel")}
        placeholder={t("sales.ship.trackingPlaceholder")}
        value={tracking}
        onChangeText={setTracking}
        maxLength={200}
      />
      <RecordActions>
        <MainButton
          text={tCommon("common.cancel")}
          size="sm"
          variant="outline"
          disabled={busy}
          onPress={() => setOpen(false)}
        />
        <MainButton text={t("sales.ship.confirm")} size="sm" loading={busy} onPress={() => void ship()} />
      </RecordActions>
    </>
  );
}
