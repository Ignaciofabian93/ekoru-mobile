import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";

// Lets `className` reach components NativeWind doesn't know about.
cssInterop(LinearGradient, { className: "style" });
