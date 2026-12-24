import { softGradient, softGradientBorderClass } from "@/design/gradient";
import type { Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import { LinearGradient, type LinearGradientProps } from "expo-linear-gradient";

interface SoftGradientProps extends Omit<LinearGradientProps, "colors"> {
  tone?: Tone;
}

/** The surface badges, chips, labels and icon tiles share; white content goes on top. */
export default function SoftGradient({ tone = "sage", className, ...props }: SoftGradientProps) {
  return (
    <LinearGradient
      {...softGradient(tone)}
      className={cn("overflow-hidden border", softGradientBorderClass[tone], className)}
      {...props}
    />
  );
}
