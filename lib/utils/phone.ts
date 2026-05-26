export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D+/g, "");
  if (digits.startsWith("55") && digits.length > 11) {
    return digits;
  }
  return digits;
}
