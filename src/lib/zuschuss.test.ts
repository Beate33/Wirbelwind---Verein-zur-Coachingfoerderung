import { describe, expect, it } from "vitest";
import { berechneZuschuss, istGueltigeIban, neuesAktenzeichen } from "./zuschuss";
import { erzeugeSepaXml } from "./sepa";

describe("Zuschuss", () => {
  it("Verein zahlt 60 %, Familie 40 %", () => {
    expect(berechneZuschuss(100, 60)).toEqual({ zuschuss: 60, eigenanteil: 40 });
    expect(berechneZuschuss(85.5, 60)).toEqual({ zuschuss: 51.3, eigenanteil: 34.2 });
    expect(berechneZuschuss(250, 60)).toEqual({ zuschuss: 150, eigenanteil: 100 });
  });

  it("Aktenzeichen hat das Format WW-XXXXXX", () => {
    expect(neuesAktenzeichen()).toMatch(/^WW-[A-Z0-9]{6}$/);
  });

  it("prüft IBANs", () => {
    expect(istGueltigeIban("DE20 1101 0101 5288 1000 51")).toBe(true);
    expect(istGueltigeIban("DE21 1101 0101 5288 1000 51")).toBe(false);
  });

  it("Sammelüberweisung summiert alle Zuschüsse", () => {
    const x = erzeugeSepaXml([
      { id: "a", empfaenger: "Jörg Müller", iban: "DE20110101015288100051", betrag: 60, verwendungszweck: "Zuschuss" },
      { id: "b", empfaenger: "Anna", iban: "DE20110101015288100051", betrag: 30.5, verwendungszweck: "Zuschuss" },
    ]);
    expect(x).toContain("<CtrlSum>90.50</CtrlSum>");
    expect(x).toContain("Joerg Mueller");
  });
});
