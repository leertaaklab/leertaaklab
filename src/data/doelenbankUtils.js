export function maakArray(waarde) {
  if (!waarde) return [];

  if (Array.isArray(waarde)) {
    return waarde
      .flat()
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  return String(waarde)
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normaliseerTag(tag) {
  return String(tag)
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .trim();
}

export function normaliseerDoel(doel) {
  const vaardigheden = maakArray(doel.vaardigheden).map(normaliseerTag);
  const skillCategorieen = maakArray(doel.skillCategorieen).map(normaliseerTag);
  const basisvaardigheden = maakArray(doel.basisvaardigheden).map(normaliseerTag);
  const burgerschap = maakArray(doel.burgerschap).map(normaliseerTag);
  const lob = maakArray(doel.lob).map(normaliseerTag);

  const contexten = maakArray(doel.contexten || doel.contextTags).map(normaliseerTag);
  const werkvormen = maakArray(doel.werkvormen).map(normaliseerTag);
  const bewijsvormen = maakArray(doel.bewijsvormen).map(normaliseerTag);

  const kernbegrippen = maakArray(doel.kennis?.kernbegrippen);
  const voorkennis = maakArray(doel.kennis?.voorkennis);
  const theorie = maakArray(doel.kennis?.theorie);
  const strategieen = maakArray(doel.kennis?.strategieen);
  const misconcepties = maakArray(doel.kennis?.misconcepties);

  return {
    ...doel,

    id:
      doel.id ||
      `${doel.profiel || doel.leergebied || "doel"}-${doel.module || ""}-${
        doel.kerndoel || ""
      }-${doel.officieelDoel || ""}`,

    leerroute: doel.leerroute || "vmbo",

    fase: doel.fase || "",
    bron: doel.bron || "",

    leergebied: doel.leergebied || "",
    vak: doel.vak || "",
    profiel: doel.profiel || "",
    module: doel.module || "",
    domein: doel.domein || "",
    kerndoel: doel.kerndoel || "",

    officieelDoel: doel.officieelDoel || "",
    leerlingtaal: doel.leerlingtaal || "",
    typeDoel: doel.typeDoel || "",
    bloom: doel.bloom || "",

    vaardigheden,
    skillCategorieen,
    basisvaardigheden,
    burgerschap,
    lob,

    contexten,
    contextTags: contexten,

    werkvormen,
    bewijsvormen,

    kennis: {
      kernbegrippen,
      voorkennis,
      theorie,
      strategieen,
      misconcepties,
    },

    focusTags: [
      ...new Set(
        [
          ...vaardigheden,
          ...skillCategorieen,
          ...basisvaardigheden,
          ...burgerschap,
          ...lob,
          ...contexten,
          ...werkvormen,
          ...bewijsvormen,
          ...kernbegrippen.map(normaliseerTag),
          doel.bloom ? normaliseerTag(doel.bloom) : "",
        ].filter(Boolean)
      ),
    ],
  };
}

export function normaliseerDoelenbank(doelenbank) {
  return doelenbank.map(normaliseerDoel);
}