import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { useSeller } from "@/store/useAuthStore";
import { BadgeCheck, Flag, Globe, MapPin, MapPinCheck, Phone, Pin } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useMyPlan from "../../hooks/useMyPlan";
import { NAMESPACE as PLANS } from "../subscription/i18n";
import { NAMESPACE } from "./i18n";

/** Only what the seller has filled in. */
export default function ProfileDetails() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tPlan } = useTranslation(PLANS);
  const seller = useSeller();
  const { myPlan } = useMyPlan();

  const details = [
    { icon: BadgeCheck, name: "subscription", value: myPlan ? tPlan(`names.${myPlan.plan}`) : undefined },
    { icon: Phone, name: "phone", value: seller?.phone },
    { icon: Pin, name: "address", value: seller?.address },
    { icon: MapPin, name: "county", value: seller?.county?.county },
    { icon: MapPinCheck, name: "city", value: seller?.city?.city },
    { icon: Flag, name: "region", value: seller?.region?.region },
    { icon: Globe, name: "country", value: seller?.country?.country },
  ].filter(({ value }) => value);

  if (details.length === 0) return null;

  return (
    <ListGroup title={t("details")}>
      {details.map(({ icon, name, value }) => (
        <ListRow key={name} icon={icon} title={t(name)} description={value} />
      ))}
    </ListGroup>
  );
}
