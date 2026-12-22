import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function valueOrNA(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? "NA" : value;
}
