import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const icon = (name: string) => readFileSync(resolve("src-tauri/icons", name));
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("Tauri bundle icons", () => {
  it("provides a Windows ICO containing valid image entries", () => {
    const bytes = icon("icon.ico");
    expect(bytes.readUInt16LE(0)).toBe(0);
    expect(bytes.readUInt16LE(2)).toBe(1);
    const count = bytes.readUInt16LE(4);
    expect(count).toBeGreaterThan(0);
    expect(bytes.length).toBeGreaterThanOrEqual(6 + count * 16);
    for (let i = 0; i < count; i++) {
      const entry = 6 + i * 16;
      const size = bytes.readUInt32LE(entry + 8);
      const offset = bytes.readUInt32LE(entry + 12);
      expect(offset).toBeGreaterThanOrEqual(6 + count * 16);
      expect(offset + size).toBeLessThanOrEqual(bytes.length);
      expect(bytes.subarray(offset, offset + 8)).toEqual(pngSignature);
    }
  });

  it.each([["32x32.png", 32], ["128x128.png", 128]])(
    "%s is a PNG of the expected size", (name, size) => {
      const bytes = icon(name as string);
      expect(bytes.subarray(0, 8)).toEqual(pngSignature);
      expect(bytes.readUInt32BE(16)).toBe(size);
      expect(bytes.readUInt32BE(20)).toBe(size);
    },
  );

  it("provides a macOS ICNS file", () => {
    const bytes = icon("icon.icns");
    expect(bytes.toString("ascii", 0, 4)).toBe("icns");
    expect(bytes.readUInt32BE(4)).toBe(bytes.length);
  });
});
