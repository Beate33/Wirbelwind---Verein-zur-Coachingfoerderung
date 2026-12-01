import { describe, expect, it } from "vitest";
import { betragInWorten } from "./betrag-in-worten";

describe("betragInWorten", () => {
  it("36 €", () => expect(betragInWorten(36)).toBe("sechsunddreißig Euro"));
  it("1.250,50 €", () =>
    expect(betragInWorten(1250.5)).toBe("eintausendzweihundertfünfzig Euro fünfzig Cent"));
  it("1 €", () => expect(betragInWorten(1)).toBe("ein Euro"));
  it("101,01 €", () => expect(betragInWorten(101.01)).toBe("einhundertein Euro ein Cent"));
});
