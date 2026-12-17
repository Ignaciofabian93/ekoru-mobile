import { spacing } from "@/design/tokens";
import { StyleSheet, View } from "react-native";

export default function VerticalView({ children }: { children: React.ReactNode }) {
  return <View style={styles.container}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[12],
    paddingHorizontal: spacing[2],
    paddingTop: spacing[8],
    paddingBottom: spacing[10],
  },
});
