import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins classes and lets the last one win, so a `className` prop overrides a component's own. */
export const cn = (...classes: ClassValue[]): string => twMerge(clsx(classes));
