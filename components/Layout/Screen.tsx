import { colors } from "@/design/tokens";
import { ScrollView, StyleSheet } from "react-native";

export default function Screen({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
