import { MainLayout, PageBody } from "@/components/Layout";
import OptionCard from "@/components/Patterns/OptionCard/OptionCard";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import StepIndicator from "@/components/Patterns/StepIndicator/StepIndicator";
import StepTransition from "@/components/Patterns/StepIndicator/StepTransition";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { formatPrice } from "@/utils/formatPrice";
import { MapPin, PackageCheck, Wallet } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import {
  isComingSoon,
  isSelectable,
  PAYMENT_PROVIDERS,
  SHIPPING_METHODS,
} from "../constants/shippingMethods";
import useCheckout, { CHECKOUT_STEPS } from "../hooks/useCheckout";
import { NAMESPACE } from "../i18n";
import EmptyCart from "../ui/EmptyCart";
import OrderSummary from "../ui/OrderSummary";
import ShippingAddressForm from "../ui/ShippingAddressForm";

export default function CheckoutScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const checkout = useCheckout();
  const { group, step, stepIndex, isLastStep, provider, isPaying } = checkout;

  if (!group) return <EmptyCart />;

  const footer = (
    <ButtonRow>
      {stepIndex > 0 ? (
        <MainButton
          text={tCommon("common.back")}
          variant="outline"
          size="lg"
          fullWidth
          disabled={isPaying}
          onPress={checkout.back}
        />
      ) : null}
      <MainButton
        text={
          isLastStep ? t("checkout.pay", { amount: formatPrice(checkout.total) }) : tCommon("common.continue")
        }
        size="lg"
        fullWidth
        loading={isPaying}
        onPress={isLastStep ? () => void checkout.pay() : checkout.next}
      />
    </ButtonRow>
  );

  const paymentNotice = provider ? (
    <Text size="sm" color="secondary" className="leading-5">
      {t("checkout.payment.redirectNotice", { provider: t(`checkout.payment.providers.${provider}`) })}
    </Text>
  ) : null;

  return (
    <MainLayout footer={footer}>
      <PageBody>
        <StepIndicator
          current={stepIndex}
          total={CHECKOUT_STEPS.length}
          title={t(`checkout.steps.${step}`)}
        />
        {group.sellerName ? (
          <Text color="secondary">{t("checkout.sellerSubtitle", { seller: group.sellerName })}</Text>
        ) : null}

        <StepTransition step={stepIndex}>
          {step === "shipping" ? (
            <>
              <SectionCard icon={PackageCheck} title={t("checkout.shipping.methodTitle")}>
                {SHIPPING_METHODS.map((method) => (
                  <OptionCard
                    key={method.id}
                    icon={method.icon}
                    title={t(`checkout.shipping.methods.${method.id}`)}
                    description={t(`checkout.shipping.methods.${method.id}_desc`)}
                    selected={checkout.methodId === method.id}
                    disabled={!isSelectable(method)}
                    badge={isComingSoon(method) ? tCommon("common.comingSoon") : undefined}
                    onPress={() => checkout.setMethodId(method.id)}
                  />
                ))}
              </SectionCard>
              {checkout.requiresAddress ? (
                <SectionCard icon={MapPin} title={t("checkout.shipping.addressTitle")}>
                  <ShippingAddressForm value={checkout.address} onChange={checkout.updateAddress} />
                </SectionCard>
              ) : null}
            </>
          ) : null}

          {step === "payment" ? (
            <SectionCard icon={Wallet} title={t("checkout.payment.sectionTitle")}>
              {PAYMENT_PROVIDERS.map(({ id, icon }) => (
                <OptionCard
                  key={id}
                  icon={icon}
                  title={t(`checkout.payment.providers.${id}`)}
                  description={t(`checkout.payment.providers.${id}_desc`)}
                  selected={provider === id}
                  onPress={() => checkout.setProvider(id)}
                />
              ))}
              {paymentNotice}
            </SectionCard>
          ) : null}

          {step === "review" && provider ? (
            <SectionCard icon={Wallet} title={t(`checkout.payment.providers.${provider}`)}>
              {paymentNotice}
            </SectionCard>
          ) : null}
        </StepTransition>

        <OrderSummary
          items={group.items}
          subtotal={checkout.subtotal}
          methodId={checkout.methodId}
          shippingCost={checkout.shippingCost}
          total={checkout.total}
        />
      </PageBody>
    </MainLayout>
  );
}
