export type CommissionCalculationInput = {
  price: number | string | { toString(): string };
  commissionType?: "percentage" | "fixed" | null;
  commissionValue?: number | string | { toString(): string } | null;
};

export function calculateCommissionAmount(input: CommissionCalculationInput) {
  const price = Number(input.price ?? 0);
  const value = Number(input.commissionValue ?? 0);

  if (!input.commissionType || !Number.isFinite(value) || value <= 0 || !Number.isFinite(price) || price < 0) {
    return 0;
  }

  const raw = input.commissionType === "percentage" ? (price * value) / 100 : value;
  const normalized = Math.max(0, raw);
  return Math.round(normalized * 100) / 100;
}
