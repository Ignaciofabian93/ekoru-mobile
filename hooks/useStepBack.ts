import { useNavigationContainerRef, usePreventRemove } from "expo-router";
import { useState } from "react";

/** What the header's arrow, Android's Back and the iPhone's gesture send. */
const BACK_ACTIONS = ["GO_BACK", "POP"];

/** Past the first step, going back returns to the previous one instead of leaving and losing it all. */
export default function useStepBack(isActive: boolean, onBack: () => void) {
  const root = useNavigationContainerRef();
  const [isLeaving, setLeaving] = useState(false);

  const letLeave = usePreventRemove(isActive && !isLeaving, ({ data }) => {
    if (BACK_ACTIONS.includes(data.action.type)) return onBack();
    setLeaving(true);
    letLeave();
    // From the root, as it came: a screen marks what it repeats as its own, and "back to home" gets lost
    root.dispatch(data.action);
  });
}
