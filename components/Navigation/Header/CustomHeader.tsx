import type { BottomTabHeaderProps } from "@react-navigation/bottom-tabs";
import AppHeader from "./AppHeader";

/** Header for the tab screens — no back button, already home. */
export default function CustomHeader(_props: BottomTabHeaderProps) {
  return <AppHeader />;
}
