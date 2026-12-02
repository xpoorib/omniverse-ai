import { describe, it, expect } from "vitest";
import { detectLanguage, offlineTranslate } from "./translation";

describe("detectLanguage", () => {
  it("detects Persian", () => expect(detectLanguage("سلام دنیا")).toBe("fa"));
  it("detects Arabic", () => expect(detectLanguage("مرحبا بالعالم")).toBe("ar"));
  it("detects Chinese", () => expect(detectLanguage("你好世界")).toBe("zh"));
  it("detects Japanese", () => expect(detectLanguage("こんにちは")).toBe("ja"));
  it("detects Korean", () => expect(detectLanguage("안녕하세요")).toBe("ko"));
  it("detects Russian", () => expect(detectLanguage("Привет мир")).toBe("ru"));
  it("defaults to English", () => expect(detectLanguage("hello world")).toBe("en"));
});

describe("offlineTranslate", () => {
  it("translates en->fa core vocab", () => expect(offlineTranslate("hello world", "en", "fa")).toBe("سلام دنیا"));
  it("translates fa->en core vocab", () => expect(offlineTranslate("سلام", "fa", "en")).toBe("hello"));
  it("passes through unknown pairs unchanged", () => expect(offlineTranslate("hello", "en", "de")).toBe("hello"));
});
