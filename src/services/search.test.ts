import { describe, it, expect } from "vitest";
import { buildSearchUrl, isValidTemplate, DEFAULT_ENGINES } from "./search";

describe("search", () => {
  it("builds URL", () => {
    const g = DEFAULT_ENGINES.find((e) => e.id === "google")!;
    expect(buildSearchUrl(g, "hello world")).toBe("https://www.google.com/search?q=hello%20world");
  });
  it("validates template", () => {
    expect(isValidTemplate("https://x.com/?q={q}")).toBe(true);
    expect(isValidTemplate("https://x.com/")).toBe(false);
  });
});
