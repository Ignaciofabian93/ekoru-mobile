import SectionStack from "@/components/Navigation/SectionStack";
import { Stack } from "expo-router";

export default function CartLayout() {
  return (
    <SectionStack>
      {/* Once paid there is no going back to the checkout. */}
      <Stack.Screen name="confirmation" options={{ headerBackVisible: false }} />
    </SectionStack>
  );
}
