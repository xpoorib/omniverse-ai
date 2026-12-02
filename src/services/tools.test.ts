import { describe, it, expect } from "vitest";
import { generatePassword, convertUnit } from "./tools";

describe("generatePassword", () => {
  it("generates correct length", () => expect(generatePassword(20)).toHaveLength(20));
  it("generates unique passwords", () => expect(generatePassword(16)).not.toBe(generatePassword(16)));
});

describe("convertUnit", () => {
  it("km->mi", () => expect(convertUnit(1, "km", "mi")).toBeCloseTo(0.621371));
  it("c->f", () => expect(convertUnit(100, "c", "f")).toBe(212));
  it("f->c", () => expect(convertUnit(32, "f", "c")).toBe(0));
  it("unknown -> NaN", () => expect(convertUnit(1, "km", "zzz")).toBeNaN());
});
