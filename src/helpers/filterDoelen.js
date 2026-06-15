import { betekenisClusters } from "../data/betekenisClusters";
import { koppelDoelClusters } from "./koppelDoelClusters";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function maakMatchTekst(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "en")
    .replace(/\//g, " ")
    .replace(/-/g, " ")
    .replace(/,/g, " ")
    .replace(/\./g, " ")
    .replace(/\s+/g, " ");
}

function breidZoekwoordUit(woord) {
  const normaal = maakMatchTekst(woord);

  return [
    normaal,
    ...safeArray(betekenisClusters[normaal]).map(maakMatchTekst),
  ].filter(Boolean);
}

function tekstVanDoel(doel = {}) {
  return maakMatchTekst(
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
      doel.leerlingtaal,

      ...safeArray(doel.vaardigheden),
      ...safeArray(doel.skillCategorieen),
      ...safeArray(doel.basisvaardigheden),
      ...safeArray(doel.burgerschap),
      ...safeArray(doel.lob),
      ...safeArray(doel.contexten),
      ...safeArray(doel.werkvormen),
      ...safeArray(doel.leeractiviteiten),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

function telMatches(doelTekst, zoekwoorden, gewicht, label, matches) {
  let score = 0;

  safeArray(zoekwoorden)
    .filter(Boolean)
    .flatMap(breidZoekwoordUit)
    .forEach((woord) => {
      if (woord && doelTekst.includes(woord)) {
        score += gewicht;

        const matchLabel = `${label}: ${woord}`;

        if (!matches.includes(matchLabel)) {
          matches.push(matchLabel);
        }
      }
    });

  return score;
}

function heeftOntwerpkader(basisgegevens = {}) {
  return (
    safeArray(basisgegevens.vakken).length > 0 ||
    safeArray(basisgegevens.profielen).length > 0 ||
    safeArray(basisgegevens.profielmodules).length > 0
  );
}

function heeftOnderwijscontext(basisgegevens = {}) {
  return (
    Boolean(basisgegevens.vraagstuk) ||
    safeArray(basisgegevens.doelgroepen).length > 0 ||
    safeArray(basisgegevens.praktijkcontexten).length > 0 ||
    safeArray(basisgegevens.leeractiviteiten).length > 0 ||
    safeArray(basisgegevens.eindproducten).length > 0 ||
    Boolean(basisgegevens.andereDoelgroep) ||
    Boolean(basisgegevens.anderePraktijkcontext) ||
    Boolean(basisgegevens.andereLeeractiviteit) ||
    Boolean(basisgegevens.anderEindproduct)
  );
}

function onderwijscontextZoekwoorden(basisgegevens = {}) {
  return {
    vraagstuk: [basisgegevens.vraagstuk],

    doelgroepen: [
      ...safeArray(basisgegevens.doelgroepen),
      basisgegevens.andereDoelgroep,
    ],

    praktijkcontexten: [
      ...safeArray(basisgegevens.praktijkcontexten),
      basisgegevens.anderePraktijkcontext,
    ],

    leeractiviteiten: [
      ...safeArray(basisgegevens.leeractiviteiten),
      basisgegevens.andereLeeractiviteit,
    ],

    eindproducten: [
      ...safeArray(basisgegevens.eindproducten),
      basisgegevens.anderEindproduct,
    ],
  };
}

function hoortBijGekozenCurriculum(doel = {}, basisgegevens = {}) {
  const vakken = safeArray(basisgegevens.vakken);
  const profielen = safeArray(basisgegevens.profielen);
  const profielmodules = safeArray(basisgegevens.profielmodules);

  const doelVak = maakMatchTekst(doel.vak || doel.leergebied);
  const doelProfiel = maakMatchTekst(doel.profiel || doel.profielkern);
  const doelModule = maakMatchTekst(doel.module || doel.profielmodule);

  const vakMatch =
    vakken.length > 0 &&
    vakken.some((vak) => doelVak === maakMatchTekst(vak));

  const profielMatch =
    profielen.length > 0 &&
    profielen.some((profiel) => doelProfiel === maakMatchTekst(profiel));

  const moduleMatch =
    profielmodules.length > 0 &&
    profielmodules.some((module) => {
      const gekozenModule = maakMatchTekst(module);

      return (
        doelModule === gekozenModule ||
        doelModule.includes(gekozenModule) ||
        gekozenModule.includes(doelModule)
      );
    });

  return vakMatch || profielMatch || moduleMatch;
}

export function scoreDoel(doel = {}, basisgegevens = {}) {
  const doelTekst = tekstVanDoel(doel);

  let score = 0;
  const matches = [];

  const context = onderwijscontextZoekwoorden(basisgegevens);

  /*
    ROUTE A
    Ontwerpkader: vakken, profielen en modules.
    Dit geeft lichte tot middelzware relevantie.
  */

  score += telMatches(
    doelTekst,
    safeArray(basisgegevens.profielmodules),
    4,
    "profielmodule",
    matches
  );

  score += telMatches(
    doelTekst,
    safeArray(basisgegevens.profielen),
    3,
    "profiel",
    matches
  );

  score += telMatches(
    doelTekst,
    safeArray(basisgegevens.vakken),
    2,
    "vak",
    matches
  );

  /*
    ROUTE B
    Onderwijscontext: vraagstuk, doelgroep, context,
    leeractiviteiten en eindproduct.
    Deze route werkt ook zonder gekozen vak.
  */

  score += telMatches(
    doelTekst,
    context.vraagstuk,
    5,
    "vraagstuk",
    matches
  );

  score += telMatches(
    doelTekst,
    context.praktijkcontexten,
    4,
    "praktijkcontext",
    matches
  );

  score += telMatches(
    doelTekst,
    context.leeractiviteiten,
    4,
    "leeractiviteit",
    matches
  );

  score += telMatches(
    doelTekst,
    context.doelgroepen,
    3,
    "doelgroep",
    matches
  );

  score += telMatches(
    doelTekst,
    context.eindproducten,
    2,
    "eindproduct",
    matches
  );

  const contextMatches = matches.filter(
    (match) =>
      match.startsWith("vraagstuk") ||
      match.startsWith("praktijkcontext") ||
      match.startsWith("leeractiviteit") ||
      match.startsWith("doelgroep") ||
      match.startsWith("eindproduct")
  );

  const curriculumMatches = matches.filter(
    (match) =>
      match.startsWith("vak") ||
      match.startsWith("profiel") ||
      match.startsWith("profielmodule")
  );

  const heeftContext = heeftOnderwijscontext(basisgegevens);
  const heeftCurriculum = heeftOntwerpkader(basisgegevens);

  return {
    ...doel,

    relevantieScore: score,

    matches,

    sterkPassend:
      score >= 8 &&
      (
        contextMatches.length > 0 ||
        curriculumMatches.length > 1
      ),

    matchRoute:
      heeftCurriculum && heeftContext
        ? "ontwerpkader + onderwijscontext"
        : heeftCurriculum
        ? "ontwerpkader"
        : heeftContext
        ? "onderwijscontext"
        : "geen route",
  };
}

export function groepeerEnSorteerDoelen(doelen = [], basisgegevens = {}) {
  const alleDoelen = safeArray(doelen);

  const heeftCurriculum = heeftOntwerpkader(basisgegevens);
  const heeftContext = heeftOnderwijscontext(basisgegevens);

  if (!heeftCurriculum && !heeftContext) {
    return {};
  }

  /*
    Route A:
    Als er vakken/profielen/modules gekozen zijn,
    beperken we de doelen tot dat curriculum.

    Route B:
    Als er geen vakken/profielen/modules gekozen zijn,
    zoeken we breder op onderwijscontext.
  */

  const doelenVoorScoring = heeftCurriculum
    ? alleDoelen.filter((doel) =>
        hoortBijGekozenCurriculum(doel, basisgegevens)
      )
    : alleDoelen;

  const relevanteDoelen = koppelDoelClusters(doelenVoorScoring)
    .map((doel) => scoreDoel(doel, basisgegevens))
    .filter((doel) => {
      if (heeftCurriculum && !heeftContext) {
        return true;
      }

      return doel.relevantieScore > 0;
    })
    .sort((a, b) => b.relevantieScore - a.relevantieScore);

  return relevanteDoelen.reduce((groepen, doel) => {
    const groep =
      doel.vak ||
      doel.profielmodule ||
      doel.module ||
      doel.profiel ||
      doel.leergebied ||
      "Overig";

    if (!groepen[groep]) {
      groepen[groep] = [];
    }

    groepen[groep].push(doel);

    return groepen;
  }, {});
}