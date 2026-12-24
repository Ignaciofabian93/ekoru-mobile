import Notice from "@/components/Feedback/Notice/Notice";
import { MainLayout, PageBody } from "@/components/Layout";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Title } from "@/components/Primitives/Title/Title";
import useCartStore, { useCartGroups } from "@/store/useCartStore";
import { Info, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import CartGroupCard from "../ui/CartGroupCard";
import EmptyCart from "../ui/EmptyCart";

export default function CartScreen() {
  const { t } = useTranslation(NAMESPACE);
  const groups = useCartGroups();
  const clearCart = useCartStore((s) => s.clearCart);

  if (groups.length === 0) return <EmptyCart />;

  return (
    <MainLayout>
      <PageBody>
        <Title level="h1" size="h3">
          {t("title")}
        </Title>
        {groups.length > 1 ? (
          <Notice icon={Info} description={t("splitNotice", { count: groups.length })} />
        ) : null}
        {groups.map((group) => (
          <CartGroupCard key={group.id} group={group} />
        ))}
        <MainButton text={t("actions.clear")} leftIcon={Trash2} variant="ghost" onPress={clearCart} />
      </PageBody>
    </MainLayout>
  );
}
