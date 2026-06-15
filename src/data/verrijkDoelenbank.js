const vakCodes = {
  Nederlands: "NL",
  Engels: "EN",
  Wiskunde: "WI",
  "Mens & Natuur": "MN",
  "Mens & Maatschappij": "MM",
  Burgerschap: "BU",
  "Digitale geletterdheid": "DG",
  LOB: "LOB",
  "Kunst & Cultuur": "KC",
  "Bewegen en sport": "BS",
};

export function verrijkDoelenbank(doelen = []) {
  return doelen.map((doel) => {
    const vakCode = doel.vakCode || vakCodes[doel.vak] || "ONB";

    const kerndoelZonderVakcode = String(doel.kerndoel || "");

    const heeftVakCode =
      kerndoelZonderVakcode.startsWith(vakCode);

    return {
      ...doel,
      vakCode,
      kerndoelId: heeftVakCode
        ? kerndoelZonderVakcode
        : `${vakCode}${kerndoelZonderVakcode}`,
    };
  });
}