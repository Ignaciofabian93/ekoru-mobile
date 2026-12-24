import { colors } from "@/design/tokens";
import { Switch as NativeSwitch, type SwitchProps } from "react-native";

/** The system switch in the app's colors. */
export default function Switch(props: SwitchProps) {
  return (
    <NativeSwitch
      trackColor={{ false: colors.borderStrong, true: colors.primary }}
      ios_backgroundColor={colors.borderStrong}
      thumbColor={colors.white}
      {...props}
    />
  );
}
