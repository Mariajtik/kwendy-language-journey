import { describe, expect, it } from "vitest";
import { ITENS_LOJA } from "@/data/loja";
import { balanceAfterServerApprovedPurchase } from "@/hooks/useLoja";

describe("server-validated streak shield purchase", () => {
  it("charges the listed 80 diamonds only after server approval", () => {
    const shield = ITENS_LOJA.find((item) => item.id === "manter-chama");
    expect(shield?.preco).toBe(80);
    if (!shield) throw new Error("Streak shield is missing from the shop catalog.");

    expect(balanceAfterServerApprovedPurchase(100, shield.preco, true)).toBe(20);
  });

  it("does not debit when the server rejects the purchase", () => {
    expect(balanceAfterServerApprovedPurchase(100, 80, false)).toBeNull();
  });

  it("rejects a purchase when the balance is below the listed price", () => {
    expect(balanceAfterServerApprovedPurchase(79, 80, true)).toBeNull();
  });
});