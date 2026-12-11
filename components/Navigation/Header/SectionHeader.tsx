import type { NativeStackHeaderProps } from "@react-navigation/native-stack";
import AppHeader from "./AppHeader";

/** Header for stack screens — a back button, and the logo leads home. */
export default function SectionHeader({ navigation, back }: NativeStackHeaderProps) {
  return (
    <AppHeader
      onBack={back ? () => navigation.goBack() : undefined}
      onLogoPress={() => navigation.replace("(tabs)")}
    />
  );
}
