import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import Notice from "@/components/Feedback/Notice/Notice";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { ItemFallback } from "@/components/Patterns/ItemDetail";
import OptionCard from "@/components/Patterns/OptionCard/OptionCard";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import useProduct, { type ProductDetail } from "@/features/marketplace/hooks/useProduct";
import useAppRouter from "@/hooks/useAppRouter";
import { formatPrice } from "@/utils/formatPrice";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { Banknote, Layers, Repeat, Send } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useExchangeProposal from "../hooks/useExchangeProposal";
import { NAMESPACE } from "../i18n";
import DealProductRow from "../ui/DealProductRow";

/** The API keeps this much of the message. */
const MAX_MESSAGE = 500;

export default function ProposeExchangeScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { product, ...query } = useProduct(id ?? "");

  if (!product) return <ItemFallback query={query} title={t("swapForm.notFound")} />;
  return <SwapForm product={product} />;
}

function SwapForm({ product }: { product: ProductDetail }) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const requested = { ...product, id: Number(product.id) };
  const { offers, offered, offer, message, setMessage, settings, cash, isSending, send } =
    useExchangeProposal(requested);

  return (
    <MainLayout
      footer={
        <MainButton
          text={t("swapForm.send")}
          leftIcon={Send}
          size="lg"
          fullWidth
          disabled={!offered}
          loading={isSending}
          onPress={() => void send()}
        />
      }
    >
      <GradientHeader icon={Repeat} tone="purple" title={t("exchange")} subtitle={t("swapForm.title")} />
      <PageBody>
        <SectionCard title={t("swapForm.receive")}>
          <DealProductRow product={requested} />
          {product.interests.length > 0 ? (
            <Text size="sm" color="secondary">
              {t("swapForm.interests", { list: product.interests.join(", ") })}
            </Text>
          ) : null}
        </SectionCard>

        <SectionCard title={t("swapForm.offer")}>
          {offers.listings.length === 0 ? (
            <ListPlaceholder
              loading={offers.loading}
              error={offers.error}
              onRetry={offers.refetch}
              empty={{
                icon: Layers,
                title: t("swapForm.noProducts"),
                action: { label: t("swapForm.publish"), onPress: () => navigate(routes.publish("PRODUCT")) },
              }}
            />
          ) : null}
          {offers.listings.map(({ id, name, price, images }) => (
            <OptionCard
              key={id}
              leading={<RemoteImage path={images[0]} fallbackIconSize={20} className="size-12 rounded-md" />}
              title={name}
              description={formatPrice(price)}
              selected={id === offered?.id}
              onPress={() => offer(id)}
            />
          ))}
        </SectionCard>

        {offered && settings ? (
          <Notice
            icon={Banknote}
            tone={cash ? "amber" : "emerald"}
            description={
              cash
                ? t(cash.iPay ? "cashYouBring" : "cashTheyBring", { amount: formatPrice(cash.amount) })
                : t("swapForm.noCash")
            }
          />
        ) : null}

        <TextArea
          label={t("swapForm.message")}
          placeholder={t("swapForm.messagePlaceholder")}
          value={message}
          onChangeText={setMessage}
          maxLength={MAX_MESSAGE}
        />
        {settings ? (
          <Text size="sm" color="tertiary">
            {t("swapForm.points", { points: settings.completionPoints })}
          </Text>
        ) : null}
      </PageBody>
    </MainLayout>
  );
}
