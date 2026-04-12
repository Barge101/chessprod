export function normalizePhoneNumberInput(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}
