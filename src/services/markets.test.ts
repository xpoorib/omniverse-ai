import { describe, it, expect } from "vitest";
import { convert } from "./markets";

describe("convert", () => {
  const rates = { EUR: 0.92, GBP: 0.79, JPY: 155.0 };
  it("same currency", () => expect(convert(100, "USD", "USD", rates)).toBe(100));
  it("USD->EUR", () => expect(convert(100, "USD", "EUR", rates)).toBeCloseTo(92));
  it("EUR->USD", () => expect(convert(92, "EUR", "USD", rates)).toBeCloseTo(100));
  it("unknown currency -> NaN", () => expect(convert(100, "USD", "XXX", rates)).toBeNaN());
});
