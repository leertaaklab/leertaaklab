import { doelClusters } from "../data/doelClusters";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function normaliseer(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "en")
    .replace(/_/g, " ")
    .replace(/\//g, " ")
    .replace(/-/g, " ")
    .replace(/,/g, " ")
    .replace(/\./g, " ")
    .replace(/\s+/g, " ");
}

function tekstVanDoel(doel = {}) {
  const kennis = doel.kennis || {};

  return normaliseer(
    [
      doel.vak,
      doel.leergebied,
      doel.profiel,
      doel.profielkern,
      doel.module,
      doel.profielmodule,
      doel.domein,
      doel.taak,
      doel.deeltaak,
      doel.kerndoel,
      doel.code,
      doel.titel,
      doel.officieelDoel,
      doel.beschrijving,
      doel.doel,
      doel.omschrijving,
      doel.leerlingtaal,

      ...safeArray(doel.vaardigheden),
      ...safeArray(doel.skillCategorieen),
      ...safeArray(doel.basisvaardigheden),
      ...safeArray(doel.burgerschap),
      ...safeArray(doel.lob),
      ...safeArray(doel.contexten),
      ...safeArray(doel.werkvormen),
      ...safeArray(doel.bewijsvormen),
      ...safeArray(doel.leeractiviteiten),

      ...safeArray(kennis.kernbegrippen),
      ...safeArray(kennis.voorkennis),
      ...safeArray(kennis.theorie),
      ...safeArray(kennis.strategieen),
      ...safeArray(kennis.misconcepties),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

export function bepaalClusters(doel = {}) {
  const doelTekst = tekstVanDoel(doel);

  const clusters = safeArray(doelClusters)
    .filter((cluster) =>
      safeArray(cluster.woorden).some((woord) =>
        doelTekst.includes(normaliseer(woord))
      )
    )
    .map((cluster) => cluster.naam);

  return clusters.length > 0
    ? clusters
    : ["Nog niet geclusterd"];
}

export function koppelDoelClusters(doelen = []) {
  return safeArray(doelen).map((doel) => {
    const clusters = bepaalClusters(doel);

    return {
      ...doel,
      cluster: clusters[0],
      doelClusters: clusters,
    };
  });
}