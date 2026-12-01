/** Erzeugt eine SEPA-Sammelüberweisung (pain.001.001.09) zum Hochladen ins Online-Banking. */

export const VEREIN_KONTO = {
  name: "Wirbelwind - Verein fuer Coachingfoerderung",
  iban: "DE20110101015288100051",
};

export interface SepaPosten {
  id: string;
  empfaenger: string;
  iban: string;
  betrag: number;
  verwendungszweck: string;
}

function xml(text: string): string {
  // SEPA erlaubt nur einen eingeschränkten Zeichensatz
  const ersetzt = text
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss")
    .replace(/[^A-Za-z0-9 /\-?:().,'+]/g, " ");
  return ersetzt.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function erzeugeSepaXml(posten: SepaPosten[], ausfuehrung: Date = new Date()): string {
  if (posten.length === 0) throw new Error("Keine Posten für die Sammelüberweisung.");
  const summe = posten.reduce((s, p) => s + Math.round(p.betrag * 100), 0) / 100;
  const msgId = `WW${ausfuehrung.getTime()}`;
  const datum = ausfuehrung.toISOString().slice(0, 10);

  const transaktionen = posten
    .map(
      (p) => `      <CdtTrfTxInf>
        <PmtId><EndToEndId>${xml(p.id.replace(/-/g, "").slice(0, 35))}</EndToEndId></PmtId>
        <Amt><InstdAmt Ccy="EUR">${p.betrag.toFixed(2)}</InstdAmt></Amt>
        <Cdtr><Nm>${xml(p.empfaenger).slice(0, 70)}</Nm></Cdtr>
        <CdtrAcct><Id><IBAN>${p.iban}</IBAN></Id></CdtrAcct>
        <RmtInf><Ustrd>${xml(p.verwendungszweck).slice(0, 140)}</Ustrd></RmtInf>
      </CdtTrfTxInf>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>${msgId}</MsgId>
      <CreDtTm>${ausfuehrung.toISOString().slice(0, 19)}</CreDtTm>
      <NbOfTxs>${posten.length}</NbOfTxs>
      <CtrlSum>${summe.toFixed(2)}</CtrlSum>
      <InitgPty><Nm>${VEREIN_KONTO.name}</Nm></InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>${msgId}-1</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <NbOfTxs>${posten.length}</NbOfTxs>
      <CtrlSum>${summe.toFixed(2)}</CtrlSum>
      <PmtTpInf><SvcLvl><Cd>SEPA</Cd></SvcLvl></PmtTpInf>
      <ReqdExctnDt><Dt>${datum}</Dt></ReqdExctnDt>
      <Dbtr><Nm>${VEREIN_KONTO.name}</Nm></Dbtr>
      <DbtrAcct><Id><IBAN>${VEREIN_KONTO.iban}</IBAN></Id></DbtrAcct>
      <DbtrAgt><FinInstnId><Othr><Id>NOTPROVIDED</Id></Othr></FinInstnId></DbtrAgt>
      <ChrgBr>SLEV</ChrgBr>
${transaktionen}
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>
`;
}
