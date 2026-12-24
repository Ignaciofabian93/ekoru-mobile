import StatusBarBackdrop from "@/components/Layout/StatusBarBackdrop";
import MainButton from "@/components/Primitives/Button/MainButton";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import useAppRouter from "@/hooks/useAppRouter";
import useBiometricAuth from "@/hooks/useBiometricAuth";
import useSignOut from "@/hooks/useSignOut";
import useAuthStore, { useDisplayName } from "@/store/useAuthStore";
import { Fingerprint, LockKeyhole, ScanFace } from "lucide-react-native";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Platform, View } from "react-native";
import { FullWindowOverlay } from "react-native-screens";
import { NAMESPACE } from "../i18n";

/** Covers the app until the person proves who they are. */
export default function AppLockScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { replace } = useAppRouter();
  const displayName = useDisplayName();
  const unlock = useAuthStore((state) => state.unlock);
  const { hasFace, authenticate } = useBiometricAuth();
  const { signOut, isSigningOut } = useSignOut();
  const [hasFailed, setHasFailed] = useState(false);

  const verify = useCallback(async () => {
    setHasFailed(false);
    if (await authenticate(t("lock.prompt"))) unlock();
    else setHasFailed(true);
  }, [authenticate, t, unlock]);

  // Asks right away, without waiting for a tap
  useEffect(() => void verify(), [verify]);

  const enterPassword = async () => {
    await signOut();
    replace("/(auth)");
  };

  return (
    <Cover>
      <View className="flex flex-1 flex-col justify-center bg-background-tertiary p-6">
        <View className="flex flex-col items-center gap-3 rounded-2xl bg-surface p-8 shadow-xl">
          <IconTile icon={LockKeyhole} size="xl" />
          <Text size="sm" color="secondary">
            {t("lock.welcome")}
          </Text>
          <Title level="h1" size="h4" align="center">
            {displayName}
          </Title>
          <Text size="sm" color="secondary" align="center" className="mb-2">
            {t(hasFailed ? "lock.failed" : "lock.body")}
          </Text>
          <MainButton
            text={t("lock.unlock")}
            leftIcon={hasFace ? ScanFace : Fingerprint}
            onPress={() => void verify()}
            disabled={isSigningOut}
            fullWidth
          />
          <MainButton
            text={t("lock.usePassword")}
            variant="ghost"
            onPress={() => void enterPassword()}
            loading={isSigningOut}
            fullWidth
          />
        </View>
      </View>
      <StatusBarBackdrop />
    </Cover>
  );
}

/** Over everything, open modals included; iOS only does that in a window of its own. */
function Cover({ children }: { children: ReactNode }) {
  return Platform.OS === "ios" ? (
    <FullWindowOverlay>{children}</FullWindowOverlay>
  ) : (
    <Modal visible statusBarTranslucent navigationBarTranslucent onRequestClose={() => undefined}>
      {children}
    </Modal>
  );
}
