export function normalizeDoel(doel) {
  if (!doel) return null;

  // 🔵 alles verzamelen in één tekstbron (belangrijk voor detectie)
  const tekstBron = `
    ${doel.code || ""}
    ${doel.vak || ""}
    ${doel.leergebied || ""}
    ${doel.domein || ""}
    ${doel.module || ""}
    ${doel.officieelDoel || ""}
    ${doel.kerndoel || ""}
  `.toLowerCase();

  return {
    ...doel,

    // 🔵 CODE (MAXIMAAL ROBUUST)
    code: detectCode(doel),

    // 🔵 VAK
    vak: detectVak(tekstBron),

    // 🔵 PROFIEL
    profiel: detectProfiel(tekstBron),

    // 🔵 OFFICIËLE TEKST (geen leerlingtaal)
    tekst:
      doel.officieelDoel ||
      doel.kerndoel ||
      doel.omschrijving ||
      "Geen officiële tekst beschikbaar",
  };
}

//
// 🔵 CODE DETECTIE (BELANGRIJKSTE FIX)
//
function detectCode(doel) {
  return (
    doel.code ||
    doel.kerndoelcode ||
    doel.kerndoel_code ||
    doel.id ||
    doel.uuid ||
    null
  );
}

//
// 🔵 VAK DETECTIE (ROBUUSTER GEMAAKT)
//
function detectVak(t) {
  const text = t.toLowerCase();

  if (text.includes("engels")) return "Engels";
  if (text.includes("nederlands")) return "Nederlands";
  if (text.includes("wiskunde") || text.includes("rekenen")) return "Wiskunde";

  if (text.includes("burgerschap")) return "Burgerschap";
  if (text.includes("kunst")) return "Kunst & Cultuur";

  if (text.includes("mens") && text.includes("natuur")) return "Mens & Natuur";
  if (text.includes("mens") && text.includes("maatschappij")) return "Mens & Maatschappij";

  if (text.includes("zorg")) return "Zorg & Welzijn";
  if (text.includes("groen")) return "Groen";
  if (text.includes("dienst")) return "D&P";

  return "Overig";
}

//
// 🔵 PROFIEL DETECTIE (BETROUWBAARDER)
//
function detectProfiel(t) {
  const text = t.toLowerCase();

  if (text.includes("zorg")) return "Zorg & Welzijn";
  if (text.includes("groen")) return "Groen";
  if (text.includes("dienst")) return "Dienstverlening & Producten";

  return "Onderbouw";
}