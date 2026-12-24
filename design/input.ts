import { iconSize } from "@/design/tokens";
import { single } from "@/design/variants";

/** Frame of every form control; the states replace each other. */
export const inputFrameClass = single("w-full rounded-md border-2", {
  idle: "border-input-border bg-input-bg",
  focused: "border-input-border-focus bg-input-bg",
  error: "border-danger bg-input-bg",
});

export const inputTextClass = "font-normal text-input-text";

export const inputSizeClass = {
  sm: "h-9 px-2.5 text-xs",
  md: "h-11 px-3 text-base",
} as const;

export type InputState = keyof typeof inputFrameClass;
export type InputSize = keyof typeof inputSizeClass;

export const inputIconSize: Record<InputSize, number> = { sm: iconSize.xs, md: iconSize.sm };
