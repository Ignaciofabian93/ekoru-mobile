import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { ClipboardList, PackageSearch } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useMyOrders from "../hooks/useMyOrders";
import useOrderPayment from "../hooks/useOrderPayment";
import { NAMESPACE } from "../ui/orderHistory/i18n";
import OrderCard from "../ui/orderHistory/OrderCard";

export default function OrderHistoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { items, loading, refreshing, error, refetch } = useMyOrders();
  const { pay, payingId } = useOrderPayment();

  return (
    <MainLayout refresh={{ refreshing, onRefresh: refetch }}>
      <GradientHeader
        icon={ClipboardList}
        tone="ocean"
        title={t("header.title")}
        subtitle={t("header.subtitle")}
      />
      <PageBody className="gap-3">
        {items.length === 0 ? (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("error")}
            onRetry={refetch}
            empty={{ icon: PackageSearch, title: t("empty.title"), description: t("empty.subtitle") }}
          />
        ) : null}
        {items.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onPay={() => void pay(order)}
            isPaying={payingId === order.id}
            isPayDisabled={payingId !== null}
          />
        ))}
      </PageBody>
    </MainLayout>
  );
}
