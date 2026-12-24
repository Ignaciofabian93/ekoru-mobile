import { Stack } from "expo-router";
import type { ReactNode } from "react";
import StackHeader from "./Header/StackHeader";

/** The stack of a section, with the header they all share. */
export default function SectionStack({ children }: { children?: ReactNode }) {
  return <Stack screenOptions={{ header: (props) => <StackHeader {...props} /> }}>{children}</Stack>;
}
