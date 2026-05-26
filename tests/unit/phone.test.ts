import { describe, expect, it } from "vitest";
import { normalizePhone } from "@/lib/utils/phone";

describe("normalizePhone", () => {
  it("keeps only digits", () => {
    expect(normalizePhone("(11) 98888-7777")).toBe("11988887777");
  });

  it("handles country code without formatting", () => {
    expect(normalizePhone("+55 (21) 91234-5678")).toBe("5521912345678");
  });
});
