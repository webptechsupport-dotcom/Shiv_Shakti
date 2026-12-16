import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SHIV_SHAKTI_LOGO_PATHS = {
  mountain: "M6 27L14.5 13L20.5 21.5L26.5 11L34 27H6Z",
  road: "M5 31C14 27 26 27 35 31",
} as const;
