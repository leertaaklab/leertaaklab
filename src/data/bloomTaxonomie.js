export const bloomTaxonomie = {
  onthouden: [
    "benoemen",
    "noemen",
    "herkennen",
    "aanwijzen",
    "opsommen",
    "definiëren",
    "beschrijven wat"
  ],

  begrijpen: [
    "uitleggen",
    "beschrijven",
    "toelichten",
    "samenvatten",
    "in eigen woorden",
    "onderscheiden",
    "voorbeelden geven"
  ],

  toepassen: [
    "gebruiken",
    "toepassen",
    "uitvoeren",
    "oefenen",
    "maken",
    "invullen",
    "berekenen"
  ],

  analyseren: [
    "onderzoeken",
    "vergelijken",
    "ordenen",
    "analyseren",
    "verbanden leggen",
    "selecteren"
  ],

  evalueren: [
    "beoordelen",
    "beargumenteren",
    "reflecteren",
    "feedback geven",
    "evalueren",
    "afwegen"
  ],

  creëren: [
    "ontwerpen",
    "ontwikkelen",
    "bedenken",
    "samenstellen",
    "produceren",
    "presenteren",
    "organiseren"
  ]
};

export const kennisBloomNiveaus = [
  "onthouden",
  "begrijpen"
];

export const vaardigheidBloomNiveaus = [
  "toepassen",
  "analyseren",
  "evalueren",
  "creëren"
];

export function bepaalBloomNiveau(zin = "") {
  const tekst = zin.toLowerCase();

  for (const [niveau, werkwoorden] of Object.entries(bloomTaxonomie)) {
    if (werkwoorden.some((woord) => tekst.includes(woord))) {
      return niveau;
    }
  }

  return "onbekend";
}

export function isKennisZin(zin = "") {
  const niveau = bepaalBloomNiveau(zin);
  return kennisBloomNiveaus.includes(niveau);
}

export function isVaardigheidsZin(zin = "") {
  const niveau = bepaalBloomNiveau(zin);
  return vaardigheidBloomNiveaus.includes(niveau);
}