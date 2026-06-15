import { doelenbankAlle } from "./doelenbankIndex";

function tekstNaarWoorden(waarde) {
  return String(waarde || "")
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .split(/\s+/)
    .map((woord) => woord.trim())
    .filter((woord) => woord.length > 3);
}

function scoreDoel(doel, basisgegevens) {
  let score = 0;

  const zoekWoorden = [
    ...tekstNaarWoorden(basisgegevens.thema),
    ...tekstNaarWoorden(basisgegevens.context),
    ...tekstNaarWoorden(basisgegevens.eigenContext),
    ...tekstNaarWoorden(basisgegevens.profiel),
    ...(basisgegevens.vakken || []).flatMap(tekstNaarWoorden),
    ...(basisgegevens.profielen || []).flatMap(tekstNaarWoorden),
    ...(basisgegevens.basisvaardigheden || []).flatMap(tekstNaarWoorden),
    ...(basisgegevens.bredeLeerlijnen || []).flatMap(tekstNaarWoorden),
    ...(basisgegevens.vaardigheden || []).flatMap(tekstNaarWoorden),
  ];

  const doelTags = [
    ...(doel.focusTags || []),
    ...(doel.contextTags || []),
    ...(doel.contexten || []),
    ...(doel.vaardigheden || []),
    ...(doel.skillCategorieen || []),
    ...(doel.basisvaardigheden || []),
    ...(doel.burgerschap || []),
    ...(doel.lob || []),
    doel.leergebied,
    doel.vak,
    doel.profiel,
    doel.module,
    doel.domein,
    doel.kerndoel,
  ]
    .join(" ")
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ");

  if (doel.leerroute === "vmbo") score += 1;

  if (basisgegevens.vakken?.includes(doel.leergebied)) score += 5;
  if (basisgegevens.vakken?.includes(doel.vak)) score += 5;

  if (basisgegevens.profiel && doel.profiel === basisgegevens.profiel) {
    score += 8;
  }

  if (basisgegevens.profielen?.includes(doel.profiel)) {
    score += 8;
  }

  if (basisgegevens.modules?.includes(doel.module)) {
    score += 10;
  }

  zoekWoorden.forEach((woord) => {
    if (doelTags.includes(woord)) {
      score += 2;
    }
  });

  return score;
}

export function adviseerDoelen(basisgegevens, maxAantal = 12) {
  return doelenbankAlle
    .map((doel) => ({
      ...doel,
      adviesScore: scoreDoel(doel, basisgegevens),
    }))
    .filter((doel) => doel.adviesScore > 0)
    .sort((a, b) => b.adviesScore - a.adviesScore)
    .slice(0, maxAantal);
}