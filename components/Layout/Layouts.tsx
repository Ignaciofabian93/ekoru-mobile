import { colors, spacing } from "@/design/tokens";
import { ScrollView, StyleSheet, View } from "react-native";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView style={styles.main} showsVerticalScrollIndicator={true}>
      {children}
    </ScrollView>
  );
}
export function VerticalScroll({ children }: { children: React.ReactNode }) {
  return <View style={styles.vertical}>{children}</View>;
}
export function HorizontalScroll({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}
export function ScreenSection({
  children,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  accessibilityLabel?: string;
}) {
  return (
    <View style={styles.section} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}
export function SectionHeader({ children }: { children: React.ReactNode }) {
  return <View style={styles.header}>{children}</View>;
}
export function SectionContent({ children }: { children: React.ReactNode }) {
  return <View style={styles.content}>{children}</View>;
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: colors.background,
  },
  vertical: {
    gap: spacing[12],
    paddingHorizontal: spacing[2],
    paddingTop: spacing[8],
    paddingBottom: spacing[10],
  },
  horizontal: {},
  section: {
    gap: spacing[4],
  },
  header: {
    marginHorizontal: spacing[2],
    gap: spacing[1],
  },
  content: {
    marginVertical: spacing[2],
    gap: spacing[4],
  },
});
