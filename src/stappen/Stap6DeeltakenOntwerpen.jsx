import React from "react";
import DeeltaakEditor from "../components/DeeltaakEditor";
function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function maakId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function maakSlug(tekst = "") {
  return String(tekst)
    .toLowerCase()
    .replace(/[^\w\sÀ-ÿ-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

function eerstePraktijkcontext(basisgegevens) {
  if (safeArray(basisgegevens?.praktijkcontexten).length > 0) {
    return basisgegevens.praktijkcontexten[0];
  }

  return (
    basisgegevens?.praktijkcontext ||
    basisgegevens?.context ||
    "de praktijkcontext"
  );
}

function doelCode(doel = {}) {
  return doel.kerndoel || doel.code || doel.id || doel.key || "Geen code";
}

function doelTekst(doel = {}) {
  return (
    doel.leerlingtaal ||
    doel.leerlingDoel ||
    doel.officieelDoel ||
    doel.beschrijving ||
    doel.doel ||
    doel.tekst ||
    doel.titel ||
    "Leerdoel"
  );
}

function vakNaam(doel = {}) {
  return (
    doel.vak ||
    doel.leergebied ||
    doel.profielmodule ||
    doel.profiel ||
    "Algemeen"
  );
}

function doelKey(doel = {}) {
  return (
    doel.id ||
    doel.key ||
    `${vakNaam(doel)}-${doelCode(doel)}-${doelTekst(doel)}`
  );
}

function uniekeLeerdoelen(doelen = []) {
  const gezien = new Set();

  return safeArray(doelen).filter((doel) => {
    const key = doelKey(doel);
    if (gezien.has(key)) return false;

    gezien.add(key);
    return true;
  });
}

function alleLeerdoelenUitClusters(clusters = []) {
  return uniekeLeerdoelen(
    safeArray(clusters).flatMap((cluster) =>
      safeArray(cluster.leerdoelen).map((doel) => ({
        ...doel,
        cluster: cluster.cluster,
        clusterId: cluster.id,
      }))
    )
  );
}

function checkTypeLabel(type = "") {
  const labels = {
    Kennischeck: "Begrippen en basiskennis",
    Uitlegcheck: "Uitleggen in eigen woorden",
    Rekencheck: "Rekenen of meten",
    Analysecheck: "Informatie onderzoeken en ordenen",
    Casuscheck: "Situatie of doelgroep begrijpen",
    Praktijkcheck: "Handelen in de praktijk",
    Ontwerpcheck: "Iets ontwerpen of voorbereiden",
    Reflectiecheck: "Terugkijken en verbeteren",
  };

  return labels[type] || type || "Check";
}

function leidCheckTypeAf(doel = {}, clusterNaam = "") {
  const tekst = `${clusterNaam} ${vakNaam(doel)} ${doelTekst(doel)} ${
    doel.officieelDoel || ""
  } ${doel.beschrijving || ""}`.toLowerCase();

  if (
    /\b(reken|bereken|berekenen|berekening|meet|meten|meting|wiskunde|tabel|grafiek|percentage|procent|verhouding|schaal|omrekenen)\b/.test(
      tekst
    )
  ) {
    return "Rekencheck";
  }

  if (
    /\b(reflect|reflecteer|reflecteren|evalueer|evalueren|verbeter|verbeteren|terugkijk|feedback)\b/.test(
      tekst
    )
  ) {
    return "Reflectiecheck";
  }

  if (
    /\b(onderzoek|onderzoeken|analyse|analyseren|vergelijk|vergelijken|interpreteer|interpreteren|concludeer|concluderen|gegevens|informatie verzamelen|ordenen)\b/.test(
      tekst
    )
  ) {
    return "Analysecheck";
  }

  if (
    /\b(bewoner|klant|cliënt|doelgroep|zorg|begeleid|begeleiden|gevoelens|wensen|behoeften|respect|contact|gesprek)\b/.test(
      tekst
    )
  ) {
    return "Casuscheck";
  }

  if (
    /\b(ontwerp|ontwerpen|maak|maken|ontwikkel|ontwikkelen|samenstel|samenstellen|creëer|vormgeef|inrichten|voorbereiden)\b/.test(
      tekst
    )
  ) {
    return "Ontwerpcheck";
  }

  if (
    /\b(uitvoer|uitvoeren|gebruik|gebruiken|pas toe|toepassen|handel|handelen|demonstreer|praktijk|verrichten)\b/.test(
      tekst
    )
  ) {
    return "Praktijkcheck";
  }

  if (
    /\b(benoem|benoemen|herken|herkennen|noem|noemen|beschrijf|beschrijven|uitleggen|verklaren)\b/.test(
      tekst
    )
  ) {
    return "Kennischeck";
  }

  return "Uitlegcheck";
}

function effectiefCheckType(doel = {}, clusterNaam = "") {
  const bestaand = doel.checkType;
  const afgeleid = leidCheckTypeAf(doel, clusterNaam);

  if (!bestaand) return afgeleid;

  if (bestaand === "Uitlegcheck" && afgeleid !== "Uitlegcheck") {
    return afgeleid;
  }

  return bestaand;
}

function onderdeelKey(onderdeel = {}) {
  return onderdeel.id || `${onderdeel.cluster}-${onderdeel.vak}`;
}

function uniekeOnderdelen(onderdelen = []) {
  const gezien = new Set();

  return safeArray(onderdelen).filter((onderdeel) => {
    const key = onderdeelKey(onderdeel);
    if (gezien.has(key)) return false;

    gezien.add(key);
    return true;
  });
}

function maakOnderdelenUitClusters(clusters = []) {
  const onderdelen = [];

  safeArray(clusters).forEach((cluster, clusterIndex) => {
    const groepen = {};

    safeArray(cluster.leerdoelen).forEach((doel) => {
      const vak = vakNaam(doel);
      const key = `${cluster.id || cluster.cluster}-${vak}`;

      if (!groepen[key]) {
        groepen[key] = {
          id: `onderdeel-${cluster.id || clusterIndex}-${maakSlug(vak)}`,
          clusterId: cluster.id || `cluster-${clusterIndex}`,
          cluster: cluster.cluster || "Handelingscluster",
          vak,
          leerdoelen: [],
          checkTypes: [],
        };
      }

      const type = effectiefCheckType(doel, cluster.cluster);

      groepen[key].leerdoelen.push({
        ...doel,
        cluster: cluster.cluster,
        clusterId: cluster.id,
        checkType: type,
      });

      groepen[key].checkTypes.push(type);
    });

    Object.values(groepen).forEach((groep) => {
      const leerdoelen = uniekeLeerdoelen(groep.leerdoelen);
      const checkTypes = [...new Set(groep.checkTypes.filter(Boolean))];

      onderdelen.push({
        ...groep,
        leerdoelen,
        checkTypes,
        checkLabels: checkTypes.map(checkTypeLabel),
        aantalLeerdoelen: leerdoelen.length,
        titel: `${groep.cluster} · ${groep.vak}`,
      });
    });
  });

  return onderdelen;
}

function vakkenUitOnderdelen(onderdelen = []) {
  return [
    ...new Set(
      safeArray(onderdelen)
        .map((onderdeel) => onderdeel.vak)
        .filter(Boolean)
    ),
  ];
}

function clustersUitOnderdelen(onderdelen = []) {
  return [
    ...new Set(
      safeArray(onderdelen)
        .map((onderdeel) => onderdeel.cluster)
        .filter(Boolean)
    ),
  ];
}

function leerdoelenUitOnderdelen(onderdelen = []) {
  return uniekeLeerdoelen(
    safeArray(onderdelen).flatMap((onderdeel) =>
      safeArray(onderdeel.leerdoelen)
    )
  );
}

function aantalLeerdoelenInOnderdelen(onderdelen = []) {
  return leerdoelenUitOnderdelen(onderdelen).length;
}

function clusterMatch(clusterNaam = "", woorden = []) {
  const tekst = clusterNaam.toLowerCase();
  return woorden.some((woord) => tekst.includes(woord.toLowerCase()));
}

function selecteerOnderdelenOpClusters(onderdelen = [], woorden = []) {
  return uniekeOnderdelen(
    safeArray(onderdelen).filter((onderdeel) =>
      clusterMatch(onderdeel.cluster, woorden)
    )
  );
}

function maakLeerlingUitleg(titel, waarom, basisgegevens) {
  const context = eerstePraktijkcontext(basisgegevens);
  const vraagstuk = basisgegevens?.vraagstuk || "het gekozen vraagstuk";

  return `In deze deeltaak werk je binnen ${context} aan het vraagstuk: "${vraagstuk}". ${waarom}`;
}

function maakBetekenisvolleVoorstellen(onderdelen, basisgegevens) {
  const voorstellen = [];

  function voegVoorstelToe(titel, waarom, clusterWoorden) {
    const passendeOnderdelen = selecteerOnderdelenOpClusters(
      onderdelen,
      clusterWoorden
    );

    if (passendeOnderdelen.length === 0) return;

    voorstellen.push({
      id: `voorstel-${maakSlug(titel)}`,
      titel,
      waarom,
      leerlingUitleg: maakLeerlingUitleg(titel, waarom, basisgegevens),
      onderdelen: passendeOnderdelen,
      handelingsclusters: clustersUitOnderdelen(passendeOnderdelen),
      vakken: vakkenUitOnderdelen(passendeOnderdelen),
    });
  }

  voegVoorstelToe(
    "Bewoners en hun wensen leren kennen",
    "Leerlingen verkennen de doelgroep, verzamelen informatie en leren kijken naar wensen, behoeften en signalen.",
    ["onderzoek", "analyse", "zorg", "begeleid", "burgerschap", "samenleving"]
  );

  voegVoorstelToe(
    "Een passende activiteit ontwerpen",
    "Leerlingen bedenken een activiteit of aanpak die past bij de doelgroep, de context en het doel van de complexe leertaak.",
    ["ontwerp", "maak", "uitvoer", "duurzaamheid", "leefomgeving"]
  );

  voegVoorstelToe(
    "De uitvoering voorbereiden en afstemmen",
    "Leerlingen maken afspraken, verdelen taken, bereiden communicatie voor en zorgen dat de uitvoering haalbaar wordt.",
    ["organiseer", "samenwerk", "advies", "informeer", "present", "digitaal", "media"]
  );

  voegVoorstelToe(
    "Uitvoeren in de praktijk",
    "Leerlingen passen hun kennis en vaardigheden toe in de praktijkcontext en handelen passend bij de doelgroep.",
    ["zorg", "begeleid", "organiseer", "samenwerk", "uitvoer"]
  );

  voegVoorstelToe(
    "Terugkijken en verbeteren",
    "Leerlingen verzamelen feedback, kijken terug op hun aanpak en formuleren verbeterpunten voor een volgende keer.",
    ["reflect", "evalueer", "verbeter", "burgerschap", "samenleving"]
  );

  if (voorstellen.length === 0 && onderdelen.length > 0) {
    voorstellen.push({
      id: "voorstel-algemeen",
      titel: "Werk aan de complexe leertaak",
      waarom:
        "Leerlingen werken stap voor stap aan de belangrijkste onderdelen uit stap 5.",
      leerlingUitleg: maakLeerlingUitleg(
        "Werk aan de complexe leertaak",
        "Je werkt stap voor stap aan de bouwstenen uit stap 5.",
        basisgegevens
      ),
      onderdelen: onderdelen.slice(0, 6),
      handelingsclusters: clustersUitOnderdelen(onderdelen),
      vakken: vakkenUitOnderdelen(onderdelen),
    });
  }

  return voorstellen;
}

function bevatContextZorg(tekst = "") {
  return /\b(zorg|zorgcentrum|zorgerf|bewoner|bewoners|ouderen|dementie|cliënt|client|verzorging)\b/i.test(
    tekst
  );
}

function contextLabel(basisgegevens, titel = "") {
  const context = eerstePraktijkcontext(basisgegevens);
  const totaal = `${context} ${basisgegevens?.vraagstuk || ""} ${titel}`;

  if (bevatContextZorg(totaal)) return "bewoner";
  return "de doelgroep";
}

function kernKey(tekst = "") {
  const lower = tekst.toLowerCase();

  if (/wens|behoeft|prettig/.test(lower)) return "wensen-behoeften";
  if (/vraag|vragen|interview/.test(lower)) return "vragen-stellen";
  if (/luister|doorvraag|gesprek/.test(lower)) return "luisteren-doorvragen";
  if (/contact|vriendelijk|respect/.test(lower)) return "contact-maken";
  if (/orden|opschrijf|verwerk|informatie/.test(lower)) return "informatie-ordenen";
  if (/ontwerp|activiteit|passend/.test(lower)) return "ontwerpen";
  if (/uitvoer|doe|praktijk/.test(lower)) return "uitvoeren";
  if (/presenteer|uitleg|informeer/.test(lower)) return "informeren";
  if (/reflect|terugkijk|verbeter/.test(lower)) return "reflecteren";
  if (/reken|bereken|meet/.test(lower)) return "rekenen";

  return maakSlug(lower).slice(0, 30);
}

function maakCheckInKandidaten(onderdelen = [], basisgegevens = {}, titel = "") {
  const clusters = clustersUitOnderdelen(onderdelen).join(" ").toLowerCase();
  const vakken = vakkenUitOnderdelen(onderdelen).join(" ").toLowerCase();
  const leerdoelTeksten = leerdoelenUitOnderdelen(onderdelen)
    .map(doelTekst)
    .join(" ")
    .toLowerCase();

    const bron = `${clusters} ${vakken} ${leerdoelTeksten} ${
      basisgegevens?.vraagstuk || ""
    } ${basisgegevens?.extraCheckInContext || ""} ${titel}`;
  const persoon = contextLabel(basisgegevens, titel);
  const context = eerstePraktijkcontext(basisgegevens);

  const kandidaten = [];

  function voegToe(kern, tekst, zoekwoorden = []) {
    const matcht =
      zoekwoorden.length === 0 ||
      zoekwoorden.some((woord) => bron.includes(woord.toLowerCase()));

    if (!matcht) return;

    const gekoppeldeLeerdoelen = uniekeLeerdoelen(
      leerdoelenUitOnderdelen(onderdelen).filter((doel) => {
        const doeltekst = `${doelTekst(doel)} ${doel.cluster || ""} ${vakNaam(doel)}`.toLowerCase();
        return zoekwoorden.some((woord) =>
          doeltekst.includes(woord.toLowerCase())
        );
      })
    );

    kandidaten.push({
      id: maakId("ikkan"),
      kern,
      tekst,
      context,
      onderliggendeLeerdoelen:
        gekoppeldeLeerdoelen.length > 0
          ? gekoppeldeLeerdoelen
          : leerdoelenUitOnderdelen(onderdelen).slice(0, 4),
    });
  }

  voegToe(
    "contact-maken",
    `Ik kan contact maken met een ${persoon} op een vriendelijke en respectvolle manier.`,
    ["contact", "respect", "vriendelijk", "zorg", "begeleid", "burgerschap"]
  );

  voegToe(
    "vragen-stellen",
    `Ik kan goede vragen stellen om een ${persoon} beter te leren kennen.`,
    ["vraag", "vragen", "interview", "gesprek", "informatie", "onderzoek"]
  );
  voegToe(
    "engels-begroeten",
    `Ik kan eenvoudige Engelse woorden gebruiken om een ${persoon} welkom te heten.`,
    ["engels", "english", "welkom", "welcome", "begroeten", "greet"]
  );
  
  voegToe(
    "engels-vragen",
    `Ik kan in het Engels vragen wat een ${persoon} leuk vindt.`,
    ["engels", "english", "vraag", "vragen", "like", "likes", "enjoy", "leuk"]
  );
  
  voegToe(
    "engels-uitleggen",
    `Ik kan een korte Engelse zin gebruiken om een activiteit uit te leggen.`,
    ["engels", "english", "uitleg", "uitleggen", "activity", "activiteit"]
  );
  voegToe(
    "luisteren-doorvragen",
    `Ik kan luisteren naar wat een ${persoon} vertelt en daarop doorvragen.`,
    ["luister", "doorvraag", "gesprek", "contact", "communicatie", "zorg"]
  );

  voegToe(
    "wensen-behoeften",
    `Ik kan onderzoeken welke wensen en behoeften een ${persoon} heeft.`,
    ["wens", "wensen", "behoefte", "behoeften", "prettig", "zorg", "doelgroep"]
  );

  voegToe(
    "informatie-ordenen",
    `Ik kan informatie uit een gesprek of bron overzichtelijk opschrijven.`,
    ["informatie", "ordenen", "opschrijven", "aantekening", "verwerken", "analyse"]
  );

  voegToe(
    "ontwerpen",
    `Ik kan een passende activiteit of oplossing bedenken voor ${context}.`,
    ["ontwerp", "ontwerpen", "maak", "maken", "activiteit", "oplossing", "duurzaamheid"]
  );

  voegToe(
    "voorbereiden",
    `Ik kan afspraken maken en taken verdelen om de uitvoering goed voor te bereiden.`,
    ["organiseer", "samenwerk", "planning", "afspraak", "voorbereid", "taken"]
  );

  voegToe(
    "uitvoeren",
    `Ik kan een activiteit of handeling uitvoeren op een veilige en zorgvuldige manier.`,
    ["uitvoer", "uitvoeren", "praktijk", "handeling", "veilig", "zorgvuldig"]
  );

  voegToe(
    "informeren",
    `Ik kan duidelijk uitleg geven aan anderen over wat belangrijk is.`,
    ["informeer", "informeren", "advies", "present", "uitleg", "communicatie"]
  );

  voegToe(
    "rekenen",
    `Ik kan gegevens gebruiken om een berekening of inschatting te maken.`,
    ["reken", "bereken", "meten", "wiskunde", "percentage", "verhouding", "tabel"]
  );

  voegToe(
    "reflecteren",
    `Ik kan terugkijken op mijn werk en een verbeterpunt noemen.`,
    ["reflect", "terugkijk", "evalueer", "feedback", "verbeter"]
  );

  if (kandidaten.length === 0) {
    voegToe(
      "starten",
      `Ik kan uitleggen wat ik in deze deeltaak ga doen en waarom dat belangrijk is.`,
      []
    );
    voegToe(
      "toepassen",
      `Ik kan de belangrijkste kennis gebruiken in ${context}.`,
      []
    );
  }

  return kandidaten;
}

function voorkomDubbeleIkKanItems(items = []) {
  const gezien = new Set();
  const resultaat = [];

  safeArray(items).forEach((item) => {
    const key = item.kern || kernKey(item.tekst);
    if (gezien.has(key)) return;

    gezien.add(key);
    resultaat.push(item);
  });

  return resultaat.slice(0, 6);
}
function tekstKey(tekst = "") {
  return String(tekst)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function voegUniekToe(bestaand = [], nieuw = [], keyFn = (item) => item.id) {
  const gezien = new Set(safeArray(bestaand).map(keyFn));

  return [
    ...safeArray(bestaand),
    ...safeArray(nieuw).filter((item) => {
      const key = keyFn(item);
      if (!key || gezien.has(key)) return false;
      gezien.add(key);
      return true;
    }),
  ];
}

function ikKanKey(item = {}) {
  return item.kern || tekstKey(item.tekst);
}

function startcheckKey(vraag = {}) {
  return tekstKey(vraag.vraag);
}
function verdeelLeerdoelenOverIkKanItems(items = [], onderdelen = []) {
  const alleDoelen = leerdoelenUitOnderdelen(onderdelen);
  if (alleDoelen.length === 0 || items.length === 0) return items;

  return items.map((item, index) => {
    const bestaande = safeArray(item.onderliggendeLeerdoelen);
    const extra = alleDoelen.filter((_, doelIndex) => doelIndex % items.length === index);

    return {
      ...item,
      onderliggendeLeerdoelen: uniekeLeerdoelen([...bestaande, ...extra]),
    };
  });
}

function maakIkKanItems(onderdelen = [], basisgegevens = {}, titel = "") {
  const kandidaten = maakCheckInKandidaten(onderdelen, basisgegevens, titel);
  const zonderDubbelingen = voorkomDubbeleIkKanItems(kandidaten);
  return verdeelLeerdoelenOverIkKanItems(zonderDubbelingen, onderdelen);
}

function startcheckVraagVoorKern(kern = "", context = "de praktijkcontext") {
  const vragen = {
    "contact-maken": {
      vraag:
        "Noem twee dingen die je kunt doen om vriendelijk en respectvol contact te maken.",
      antwoordmodel:
        "Bijvoorbeeld: groeten, oogcontact maken, rustig praten, luisteren, iemand bij de naam noemen.",
    },
    "vragen-stellen": {
      vraag:
        "Maak van deze gesloten vraag een open vraag: ‘Vindt u muziek leuk?’",
      antwoordmodel:
        "Bijvoorbeeld: ‘Welke muziek vindt u leuk?’ of ‘Wat voor muziek luistert u graag?’",
    },
    "luisteren-doorvragen": {
      vraag:
        "Wat kun je doen als je een antwoord van iemand niet goed begrijpt?",
      antwoordmodel:
        "Bijvoorbeeld: doorvragen, samenvatten, vragen of je het goed begrepen hebt.",
    },
    "wensen-behoeften": {
      vraag: "Wat is het verschil tussen een wens en een behoefte?",
      antwoordmodel:
        "Een wens is iets wat iemand graag wil. Een behoefte is iets wat iemand nodig heeft om zich prettig, veilig of gezien te voelen.",
    },
    "informatie-ordenen": {
      vraag:
        "Je hebt drie antwoorden uit een gesprek. Hoe kun je die overzichtelijk opschrijven?",
      antwoordmodel:
        "Bijvoorbeeld in een tabel, met kopjes, in steekwoorden of door hoofdpunten te markeren.",
    },
    ontwerpen: {
      vraag:
        `Waar moet je rekening mee houden als je iets ontwerpt voor ${context}?`,
      antwoordmodel:
        "Bijvoorbeeld: doelgroep, doel, veiligheid, materialen, tijd, wensen en mogelijkheden.",
    },
    voorbereiden: {
      vraag: "Waarom is het handig om taken te verdelen voordat je begint?",
      antwoordmodel:
        "Dan weet iedereen wat hij moet doen en kun je beter samenwerken en plannen.",
    },
    uitvoeren: {
      vraag: "Noem twee dingen waarop je let als je veilig en zorgvuldig werkt.",
      antwoordmodel:
        "Bijvoorbeeld: stappenplan volgen, materialen goed gebruiken, rustig werken, hulp vragen bij twijfel.",
    },
    informeren: {
      vraag: "Wat maakt uitleg duidelijk voor iemand anders?",
      antwoordmodel:
        "Bijvoorbeeld: korte zinnen, rustig praten, voorbeelden geven, controleren of de ander het begrijpt.",
    },
    rekenen: {
      vraag: "Welke gegevens heb je nodig voordat je een berekening maakt?",
      antwoordmodel:
        "Bijvoorbeeld: getallen, maten, eenheden, wat gevraagd wordt en welke rekenstap nodig is.",
    },
    reflecteren: {
      vraag: "Noem één vraag die je kunt gebruiken om terug te kijken op je werk.",
      antwoordmodel:
        "Bijvoorbeeld: wat ging goed, wat kan beter, wat heb ik geleerd, wat doe ik de volgende keer anders?",
    },
  };

  return vragen[kern] || {
    vraag: "Leg in je eigen woorden uit waar deze deeltaak over gaat.",
    antwoordmodel:
      "De leerling kan de kern van de deeltaak in eigen woorden uitleggen.",
  };
}

function maakStartcheck(items = [], context = "de praktijkcontext") {
  return safeArray(items).slice(0, 5).map((item) => {
    const voorstel = startcheckVraagVoorKern(item.kern, context);

    return {
      id: maakId("startcheck"),
      gekoppeldIkKanId: item.id,
      type: "Startcheck",
      vraag: voorstel.vraag,
      antwoordmodel: voorstel.antwoordmodel,
    };
  });
}

function maakRouteVoorstel() {
  return {
    extraHulp:
      "Kies deze route als je vaak ‘Nog niet’ hebt aangekruist of als de Startcheck nog lastig is. Je krijgt meer uitleg, voorbeelden en kleine stappen.",
    basis:
      "Kies deze route als je vaak ‘Met hulp’ hebt aangekruist. Je maakt de oefeningen en gebruikt hulp wanneer je die nodig hebt.",
    uitdaging:
      "Kies deze route als je vaak ‘Zelfstandig’ hebt aangekruist en de Startcheck goed ging. Je werkt zelfstandiger of krijgt een moeilijkere toepassing.",
  };
}

function maakCheckInVoorstel(
  onderdelen = [],
  basisgegevens = {},
  titel = "",
  extraContext = ""
) {
  const items = maakIkKanItems(
    onderdelen,
    {
      ...basisgegevens,
      extraCheckInContext: extraContext,
    },
    titel
  );

  const context = eerstePraktijkcontext(basisgegevens);

  return {
    schaal: ["Nog niet", "Met hulp", "Zelfstandig"],
    items,
    startcheck: maakStartcheck(items, context),
    route: maakRouteVoorstel(),
  };
}

function normaliseerCheckIn(
  checkIn,
  onderdelen = [],
  basisgegevens = {},
  titel = "",
  extraContext = ""
) {
  const voorstel = maakCheckInVoorstel(
    onderdelen,
    basisgegevens,
    titel,
    extraContext
  );

  return {
    schaal: ["Nog niet", "Met hulp", "Zelfstandig"],
    items: safeArray(checkIn?.items).length ? checkIn.items : voorstel.items,
    startcheck: safeArray(checkIn?.startcheck).length
      ? checkIn.startcheck
      : voorstel.startcheck,
    route: {
      extraHulp: checkIn?.route?.extraHulp || voorstel.route.extraHulp,
      basis: checkIn?.route?.basis || voorstel.route.basis,
      uitdaging: checkIn?.route?.uitdaging || voorstel.route.uitdaging,
    },
  };
}

function voorstelNaarDeeltaak(voorstel, volgnummer, basisgegevens) {
  return {
    id: maakId("deeltaak"),
    titel: `Deeltaak ${volgnummer} · ${voorstel.titel}`,
    leerlingUitleg: voorstel.leerlingUitleg,
    waarom: voorstel.waarom,
    handelingsclusters: safeArray(voorstel.handelingsclusters),
    vakken: safeArray(voorstel.vakken),
    onderdelen: safeArray(voorstel.onderdelen),
    extraCheckInContext: "",
    checkIn: maakCheckInVoorstel(
      safeArray(voorstel.onderdelen),
      basisgegevens,
      voorstel.titel,
      ""
    ),
    oefenVoorstellen: [],
    oefeningen: [],
  };
}

function onderdelenUitLeerdoelenFallback(leerdoelen = []) {
  const groepen = {};

  uniekeLeerdoelen(leerdoelen).forEach((doel) => {
    const cluster = doel.cluster || "Algemeen";
    const vak = vakNaam(doel);
    const key = `${cluster}-${vak}`;

    if (!groepen[key]) {
      groepen[key] = {
        id: `onderdeel-${maakSlug(cluster)}-${maakSlug(vak)}`,
        cluster,
        clusterId: doel.clusterId || maakSlug(cluster),
        vak,
        leerdoelen: [],
        checkTypes: [],
      };
    }

    const type = effectiefCheckType(doel, cluster);

    groepen[key].leerdoelen.push({
      ...doel,
      checkType: type,
    });

    groepen[key].checkTypes.push(type);
  });

  return Object.values(groepen).map((groep) => {
    const leerdoelen = uniekeLeerdoelen(groep.leerdoelen);
    const checkTypes = [...new Set(groep.checkTypes.filter(Boolean))];

    return {
      ...groep,
      leerdoelen,
      checkTypes,
      checkLabels: checkTypes.map(checkTypeLabel),
      aantalLeerdoelen: leerdoelen.length,
      titel: `${groep.cluster} · ${groep.vak}`,
    };
  });
}

function normaliseerOnderdeel(onderdeel = {}) {
  const leerdoelen = uniekeLeerdoelen(onderdeel.leerdoelen);
  const checkTypes = safeArray(onderdeel.checkTypes).length
    ? onderdeel.checkTypes
    : [
        ...new Set(
          leerdoelen.map((doel) =>
            effectiefCheckType(doel, onderdeel.cluster)
          )
        ),
      ];

  return {
    ...onderdeel,
    id:
      onderdeel.id ||
      `onderdeel-${maakSlug(onderdeel.cluster)}-${maakSlug(onderdeel.vak)}`,
    leerdoelen,
    checkTypes,
    checkLabels: checkTypes.map(checkTypeLabel),
    aantalLeerdoelen: onderdeel.aantalLeerdoelen || leerdoelen.length,
    titel:
      onderdeel.titel ||
      `${onderdeel.cluster || "Handelingscluster"} · ${
        onderdeel.vak || "Vak"
      }`,
  };
}

function normaliseerOudNaarOnderdelen(items = []) {
  return safeArray(items).map((item) => normaliseerOnderdeel(item));
}

function normaliseerOefening(oefening = {}) {
  return {
    ...oefening,
    ikKanIds: safeArray(oefening.ikKanIds),
    begrippensteun: safeArray(oefening.begrippensteun),
    leeskaarten: safeArray(oefening.leeskaarten),
    invulvragen: safeArray(oefening.invulvragen),
  };
}

function normaliseerDeeltaken(deeltaken = [], basisgegevens = {}) {
  return safeArray(deeltaken).map((deeltaak) => {
    const onderdelen = safeArray(deeltaak.onderdelen).length
      ? safeArray(deeltaak.onderdelen).map(normaliseerOnderdeel)
      : safeArray(deeltaak.bouwstenen).length
        ? normaliseerOudNaarOnderdelen(deeltaak.bouwstenen)
        : safeArray(deeltaak.doelsets).length
          ? normaliseerOudNaarOnderdelen(deeltaak.doelsets)
          : onderdelenUitLeerdoelenFallback(
              deeltaak.leerdoelenBeschikbaar || deeltaak.leerdoelen
            );

            const checkIn = normaliseerCheckIn(
              deeltaak.checkIn,
              onderdelen,
              basisgegevens,
              deeltaak.titel,
              deeltaak.extraCheckInContext || ""
            );

    return {
      ...deeltaak,
      onderdelen,
      vakken: safeArray(deeltaak.vakken).length
        ? deeltaak.vakken
        : vakkenUitOnderdelen(onderdelen),
      checkIn,
      oefeningen: safeArray(deeltaak.oefeningen).map(normaliseerOefening),
    };
  });
}

function begrippenVoorKern(kern = "") {
  const sets = {
    "wensen-behoeften": [
      {
        begrip: "Wens",
        uitleg: "Iets wat iemand graag wil of fijn zou vinden.",
        voorbeeld: "Een bewoner wil graag rustige muziek luisteren.",
      },
      {
        begrip: "Behoefte",
        uitleg:
          "Iets wat iemand nodig heeft om zich prettig, veilig of gezien te voelen.",
        voorbeeld: "Een bewoner heeft behoefte aan rust of duidelijke uitleg.",
      },
      {
        begrip: "Signaal",
        uitleg: "Iets wat je hoort, ziet of merkt waaruit je iets kunt afleiden.",
        voorbeeld:
          "Een bewoner zegt dat hij niet lang kan staan. Dat is een signaal dat de activiteit zittend moet kunnen.",
      },
    ],
    "vragen-stellen": [
      {
        begrip: "Open vraag",
        uitleg: "Een vraag waarop iemand meer kan vertellen dan ja of nee.",
        voorbeeld: "Welke muziek vindt u prettig?",
      },
      {
        begrip: "Gesloten vraag",
        uitleg: "Een vraag waarop iemand meestal kort antwoordt, zoals ja of nee.",
        voorbeeld: "Vindt u muziek leuk?",
      },
      {
        begrip: "Doorvragen",
        uitleg: "Verder vragen op een antwoord om meer informatie te krijgen.",
        voorbeeld: "Kunt u daar iets meer over vertellen?",
      },
    ],
    "luisteren-doorvragen": [
      {
        begrip: "Actief luisteren",
        uitleg: "Laten merken dat je goed luistert naar de ander.",
        voorbeeld: "Je knikt, kijkt iemand aan en vat kort samen wat iemand zegt.",
      },
      {
        begrip: "Samenvatten",
        uitleg: "Kort herhalen wat de ander heeft verteld.",
        voorbeeld: "Dus u vindt vooral rustige activiteiten fijn?",
      },
    ],
    "contact-maken": [
      {
        begrip: "Respectvol",
        uitleg: "Je houdt rekening met de ander en behandelt iemand netjes.",
        voorbeeld: "Je spreekt rustig, luistert en onderbreekt niet.",
      },
      {
        begrip: "Non-verbaal",
        uitleg: "Communicatie zonder woorden.",
        voorbeeld: "Je houding, gezichtsuitdrukking en oogcontact.",
      },
    ],
    "informatie-ordenen": [
      {
        begrip: "Hoofdpunt",
        uitleg: "Het belangrijkste stukje informatie.",
        voorbeeld: "De bewoner wil liever een rustige activiteit.",
      },
      {
        begrip: "Ordenen",
        uitleg: "Informatie netjes bij elkaar zetten zodat je overzicht krijgt.",
        voorbeeld: "Je zet wensen, behoeften en aandachtspunten in een tabel.",
      },
    ],
    ontwerpen: [
      {
        begrip: "Doelgroep",
        uitleg: "De groep mensen voor wie je iets maakt of organiseert.",
        voorbeeld: "Bewoners van een zorgcentrum.",
      },
      {
        begrip: "Eis",
        uitleg: "Iets waar je ontwerp of activiteit aan moet voldoen.",
        voorbeeld: "De activiteit moet zittend kunnen worden gedaan.",
      },
    ],
    uitvoeren: [
      {
        begrip: "Stappenplan",
        uitleg: "Een volgorde van stappen die je helpt om iets goed uit te voeren.",
        voorbeeld: "Eerst klaarzetten, dan uitleggen, daarna uitvoeren en opruimen.",
      },
      {
        begrip: "Veilig werken",
        uitleg: "Zo werken dat niemand gevaar loopt.",
        voorbeeld: "Materialen goed gebruiken en rekening houden met de bewoner.",
      },
    ],
    reflecteren: [
      {
        begrip: "Feedback",
        uitleg: "Reactie van iemand anders op wat je hebt gedaan.",
        voorbeeld: "De begeleider zegt wat goed ging en wat beter kan.",
      },
      {
        begrip: "Verbeterpunt",
        uitleg: "Iets wat je de volgende keer beter wilt doen.",
        voorbeeld: "Volgende keer stel ik meer open vragen.",
      },
    ],
    rekenen: [
      {
        begrip: "Gegevens",
        uitleg: "De informatie die je nodig hebt om iets uit te rekenen.",
        voorbeeld: "Aantal bewoners, tijd, kosten of afmetingen.",
      },
      {
        begrip: "Verhouding",
        uitleg: "Hoe twee hoeveelheden met elkaar te maken hebben.",
        voorbeeld: "Voor 4 bewoners heb je 1 pak nodig, voor 8 bewoners 2 pakken.",
      },
    ],
  };

  return sets[kern] || [
    {
      begrip: "Begrip",
      uitleg: "Een belangrijk woord dat je nodig hebt bij deze oefening.",
      voorbeeld: "Bespreek met je docent welk voorbeeld bij deze oefening past.",
    },
  ];
}

function leeskaartenVoorKern(kern = "") {
  if (kern === "wensen-behoeften") {
    return [
      {
        id: maakId("leeskaart"),
        titel: "Leeskaart 1 – Bewoner 1",
        tekst:
          "Ik vind het fijn als er iets rustigs te doen is. Ik hoef niet zo nodig in een grote groep te zitten.",
      },
      {
        id: maakId("leeskaart"),
        titel: "Leeskaart 2 – Bewoner 2",
        tekst:
          "Ik vind het leuk als er muziek is van vroeger. Dan komen er vaak herinneringen boven.",
      },
      {
        id: maakId("leeskaart"),
        titel: "Leeskaart 3 – Bewoner 3",
        tekst:
          "Ik wil wel meedoen, maar ik kan niet lang staan en ik hoor niet alles goed.",
      },
    ];
  }

  if (kern === "vragen-stellen") {
    return [
      {
        id: maakId("leeskaart"),
        titel: "Situatie",
        tekst:
          "Je gaat een bewoner beter leren kennen. Je wilt ontdekken wat de bewoner prettig vindt en waar je rekening mee moet houden.",
      },
    ];
  }

  return [
    {
      id: maakId("leeskaart"),
      titel: "Bronkaart",
      tekst:
        "Plaats hier een korte situatie, bron, casus, afbeelding of tekst die leerlingen gebruiken bij de oefening.",
    },
  ];
}

function invulvragenVoorKern(kern = "") {
  if (kern === "wensen-behoeften") {
    return [
      "Wat vindt deze bewoner prettig?",
      "Welke wens of behoefte herken je?",
      "Welk signaal lees je?",
      "Wat betekent dit voor jullie activiteit?",
    ];
  }

  if (kern === "vragen-stellen") {
    return [
      "Schrijf twee open vragen op.",
      "Schrijf één vraag op waarmee je kunt doorvragen.",
      "Welke vraag stel je als je iets niet goed begrijpt?",
    ];
  }

  if (kern === "informatie-ordenen") {
    return [
      "Welke informatie is belangrijk?",
      "Welke informatie hoort bij elkaar?",
      "Welke conclusie kun je trekken?",
    ];
  }

  return [
    "Wat valt je op?",
    "Welke informatie is belangrijk?",
    "Wat betekent dit voor de praktijkcontext?",
  ];
}

function maakOefeningVanIkKan(item, deeltaak, basisgegevens) {
  const context = eerstePraktijkcontext(basisgegevens);
  const kern = item?.kern || "algemeen";

  const titelMap = {
    "contact-maken": "Contact maken met een bewoner",
    "vragen-stellen": "Goede vragen voorbereiden",
    "luisteren-doorvragen": "Luisteren en doorvragen",
    "wensen-behoeften": "Wensen en behoeften herkennen",
    "informatie-ordenen": "Informatie overzichtelijk ordenen",
    ontwerpen: "Een passende activiteit ontwerpen",
    voorbereiden: "De uitvoering voorbereiden",
    uitvoeren: "Uitvoeren in de praktijk",
    informeren: "Duidelijk informeren",
    rekenen: "Gegevens gebruiken en berekenen",
    reflecteren: "Terugkijken en verbeteren",
  };

  const titel = titelMap[kern] || "Oefenen met deze deeltaak";

  const opdrachtTekst =
    kern === "wensen-behoeften"
      ? "Lees drie bewonerssituaties. Noteer per bewoner wat hij of zij prettig vindt, welke wens of behoefte je herkent en welk signaal belangrijk is."
      : "Maak een korte oefenopdracht waarin leerlingen deze vaardigheid oefenen voordat zij dit toepassen in de praktijkcontext.";

  const werkvorm =
    kern === "wensen-behoeften"
      ? "Casus + invultabel"
      : kern === "vragen-stellen"
        ? "Vragenkaart maken"
        : kern === "ontwerpen"
          ? "Ontwerpopdracht"
          : kern === "reflecteren"
            ? "Reflectiekaart"
            : "Oefenopdracht";

  const bewijsTekst =
    kern === "wensen-behoeften"
      ? "Ingevuld werkblad met per bewoner: wat vindt de bewoner prettig, welke wens of behoefte herken je, welk signaal is belangrijk en wat betekent dit voor jullie activiteit?"
      : "Ingevuld werkblad of leerlingproduct waarmee de leerling laat zien wat hij of zij heeft geoefend.";

      return {
        id: maakId("oefening"),
        titel: `Oefening ${safeArray(deeltaak.oefeningen).length + 1} · ${titel}`,
        ikKanIds: item?.id ? [item.id] : [],
      
        ditOefenIk: item?.tekst
          ? item.tekst
          : "Ik kan een onderdeel van deze deeltaak uitvoeren.",
      
        ditGaIkLeren: item?.tekst
          ? item.tekst
          : "Ik kan een onderdeel van deze deeltaak uitvoeren.",
      
        watMoetIkWeten:
  "Bestudeer de belangrijkste begrippen en kennis die bij deze oefening horen.",
      
        opdracht: opdrachtTekst,
        watGaIkOefenen: opdrachtTekst,
      
        werkvorm,
      
        hulpbronnen: [
          "Begrippenkaart",
          "Voorbeeld",
          "Werkblad",
        ],
      
        waarGebruikIkDitVoor:
          `Je gebruikt dit in ${context} om de deeltaak goed en zelfstandig uit te voeren.`,

    bewijs: bewijsTekst,

    begrippensteun: begrippenVoorKern(kern).map((begrip) => ({
      id: maakId("begrip"),
      toepassing: `Schrijf in je eigen woorden op wat ${begrip.begrip.toLowerCase()} betekent.`,
      ...begrip,
    })),

    justInTime:
      "Werk stap voor stap. Gebruik de voorbeelden en vraag hulp als je vastloopt.",

    leeskaarten: leeskaartenVoorKern(kern),
    invulvragen: invulvragenVoorKern(kern),
  };
}

function maakLegeOefening(deeltaak) {
  return {
    id: maakId("oefening"),
    titel: `Oefening ${safeArray(deeltaak.oefeningen).length + 1}`,
    ikKanIds: [],
    ditOefenIk: "",
    watMoetIkWeten: "",
    begrippensteun: [],
    justInTime: "",
    watGaIkOefenen: "",
    leeskaarten: [],
    invulvragen: [],
    waarGebruikIkDitVoor: "",
    bewijs: "",
  };
}

function alleGeoefendeLeerdoelen(deeltaken = []) {
  return uniekeLeerdoelen(
    safeArray(deeltaken).flatMap((deeltaak) => {
      const checkItems = safeArray(deeltaak.checkIn?.items);

      return safeArray(deeltaak.oefeningen).flatMap((oefening) => {
        const gekoppeldeItems = checkItems.filter((item) =>
          safeArray(oefening.ikKanIds).includes(item.id)
        );

        return gekoppeldeItems.flatMap((item) =>
          safeArray(item.onderliggendeLeerdoelen)
        );
      });
    })
  );
}

function korteTitel(titel = "") {
  return titel.replace(/^Deeltaak\s+\d+\s+·\s+/i, "");
}
const clusterIconen = {
  "Onderzoeken & analyseren": "/icons/analyse.svg",
  "Adviseren, informeren & presenteren": "/icons/message-square-refresh.svg",
  "Organiseren & samenwerken": "/icons/users-alt.svg",
  "Ontwerpen, maken & uitvoeren": "/icons/pencil-ruler.svg",
  "Zorgen & begeleiden": "/icons/heart-partner-handshake.svg",
  "Reflecteren & verbeteren": "/icons/message-circle-refresh.svg",
  "Burgerschap & samenleving": "/icons/population-globe.svg",
  "Duurzaamheid & leefomgeving": "/icons/bio-leaves.svg",
  "Digitaal handelen & media": "/icons/screen-share.svg",
};
function voorstelIcoon(voorstel = {}) {
  const eersteCluster = safeArray(voorstel.handelingsclusters)[0];
  return clusterIconen[eersteCluster] || "/icons/flask.svg";
}
export default function Stap6DeeltakenOntwerpen({
  basisgegevens,
  handelingsclusters,
  deeltaken,
  setDeeltaken,
  gaNaarStap5,
}) {
  const [actieveDeeltaakId, setActieveDeeltaakId] = React.useState(null);
  const [deeltaakVoorstellen, setDeeltaakVoorstellen] = React.useState([]);
  const [actiefOntwerpOnderdeel, setActiefOntwerpOnderdeel] =
  React.useState("inleiding");
const [actiefVoorstelId, setActiefVoorstelId] = React.useState(null);

  const stap5Clusters = safeArray(handelingsclusters);
  const onderdelen = maakOnderdelenUitClusters(stap5Clusters);
  const alleLeerdoelen = alleLeerdoelenUitClusters(stap5Clusters);
  
  const totaalLeerdoelKoppelingen = stap5Clusters.reduce(
    (totaal, cluster) => totaal + safeArray(cluster.leerdoelen).length,
    0
  );
  
  const deeltaakOntwerpen = normaliseerDeeltaken(deeltaken, basisgegevens);

  const heeftClusters = stap5Clusters.length > 0;
  const heeftVoorstellen = deeltaakVoorstellen.length > 0;
  const heeftDeeltaken = deeltaakOntwerpen.length > 0;

  const geoefendeLeerdoelen = alleGeoefendeLeerdoelen(deeltaakOntwerpen);
  const geoefendeKeys = new Set(geoefendeLeerdoelen.map(doelKey));
  const nogNietGeoefend = alleLeerdoelen.filter(
    (doel) => !geoefendeKeys.has(doelKey(doel))
  );

  const actieveDeeltaak = deeltaakOntwerpen.find(
    (deeltaak) => deeltaak.id === actieveDeeltaakId
  );

 
  const actiefVoorstel =
  deeltaakVoorstellen.find((voorstel) => voorstel.id === actiefVoorstelId) ||
  deeltaakVoorstellen[0] ||
  null;

  const ontwerpTabs = [
    { id: "inleiding", label: "Inleiding", icon: "/icons/clip-file.svg" },
  
    {
      id: "zelfanalyse",
      label: "Zelfanalyse",
      icon: "/icons/task-checklist.svg"
    },
  
    {
      id: "checkin",
      label: "Kennischeck",
      icon: "/icons/assessment.svg"
    },
  
    {
      id: "route",
      label: "Mijn route",
      icon: "/icons/compass-alt.svg"
    },
  
    {
      id: "oefeningen",
      label: "Oefeningen",
      icon: "/icons/blood-test-tube-alt.svg"
    },
  ];

function maakVoorstellen() {
  if (!heeftClusters) return;

  const voorstellen = maakBetekenisvolleVoorstellen(onderdelen, basisgegevens);

  setDeeltaakVoorstellen(voorstellen);
  setActiefVoorstelId(voorstellen[0]?.id || null);
}

  function gebruikVoorstel(voorstel) {
    const nieuweDeeltaak = voorstelNaarDeeltaak(
      voorstel,
      deeltaakOntwerpen.length + 1,
      basisgegevens
    );

    setDeeltaken([...deeltaakOntwerpen, nieuweDeeltaak]);
    setActieveDeeltaakId(nieuweDeeltaak.id);
  }

  function gebruikAlleVoorstellen() {
    const nieuweDeeltaken = deeltaakVoorstellen.map((voorstel, index) =>
      voorstelNaarDeeltaak(
        voorstel,
        deeltaakOntwerpen.length + index + 1,
        basisgegevens
      )
    );

    setDeeltaken([...deeltaakOntwerpen, ...nieuweDeeltaken]);
    setActieveDeeltaakId(nieuweDeeltaken[0]?.id || null);
  }

  function voegDeeltaakToe() {
    const nieuweDeeltaak = {
      id: maakId("deeltaak"),
      titel: `Deeltaak ${deeltaakOntwerpen.length + 1} · Nieuwe deeltaak`,
      leerlingUitleg: "Beschrijf kort wat leerlingen in deze deeltaak gaan doen.",
      waarom: "",
      handelingsclusters: [],
      vakken: [],
      onderdelen: [],
      extraCheckInContext: "",
checkIn: maakCheckInVoorstel([], basisgegevens, "Nieuwe deeltaak", ""),
oefeningen: [],
    };

    setDeeltaken([...deeltaakOntwerpen, nieuweDeeltaak]);
    setActieveDeeltaakId(nieuweDeeltaak.id);
  }

  function updateDeeltaak(deeltaakId, updates) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) =>
        deeltaak.id === deeltaakId ? { ...deeltaak, ...updates } : deeltaak
      )
    );
  }
  function koppelHandelingsclusterLosUitDeeltaak(deeltaakId, clusterNaam) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;
  
        const nieuweOnderdelen = safeArray(deeltaak.onderdelen).filter(
          (onderdeel) => onderdeel.cluster !== clusterNaam
        );
  
        return {
          ...deeltaak,
          onderdelen: nieuweOnderdelen,
          handelingsclusters: clustersUitOnderdelen(nieuweOnderdelen),
          vakken: vakkenUitOnderdelen(nieuweOnderdelen),
          checkIn: maakCheckInVoorstel(
            nieuweOnderdelen,
            basisgegevens,
            deeltaak.titel,
            deeltaak.extraCheckInContext || ""
          ),
        };
      })
    );
  }
  function verwijderDeeltaak(deeltaakId) {
    const nieuweDeeltaken = deeltaakOntwerpen.filter(
      (deeltaak) => deeltaak.id !== deeltaakId
    );

    setDeeltaken(nieuweDeeltaken);
    setActieveDeeltaakId(nieuweDeeltaken[0]?.id || null);
  }

  function genereerCheckIn(deeltaakId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) =>
        deeltaak.id === deeltaakId
          ? {
              ...deeltaak,
              checkIn: maakCheckInVoorstel(
                deeltaak.onderdelen,
                basisgegevens,
                deeltaak.titel,
                deeltaak.extraCheckInContext || ""
              ),
            }
          : deeltaak
      )
    );
  }
  function verrijkCheckInMetBron(deeltaakId, bronItems = []) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;
  
        const bestaandeItems = safeArray(deeltaak.checkIn?.items);
  
        const bestaandeTeksten = new Set(
          bestaandeItems.map((item) => tekstKey(item.tekst))
        );
  
        const nieuweItems = safeArray(bronItems)
          .map((item) => ({
            id: item.id || maakId("ikkan"),
            kern: `bron-${tekstKey(item.tekst || item)}`,
            tekst: item.tekst || item,
            context: eerstePraktijkcontext(basisgegevens),
            bron: "bronanalyse",
            onderliggendeLeerdoelen: safeArray(item.onderliggendeLeerdoelen),
          }))
          .filter((item) => {
            const key = tekstKey(item.tekst);
            if (!key || bestaandeTeksten.has(key)) return false;
  
            bestaandeTeksten.add(key);
            return true;
          });
  
        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            items: [...bestaandeItems, ...nieuweItems],
          },
        };
      })
    );
  }
  function updateIkKanItem(deeltaakId, itemId, updates) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;
  
        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            items: safeArray(deeltaak.checkIn?.items).map((item) =>
              item.id === itemId ? { ...item, ...updates } : item
            ),
          },
        };
      })
    );
  }
  function voegIkKanItemToe(deeltaakId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            items: [
              ...safeArray(deeltaak.checkIn?.items),
              {
                id: maakId("ikkan"),
                kern: "eigen",
                tekst: "zelfstandig werken aan een onderdeel van deze deeltaak.",
                context: eerstePraktijkcontext(basisgegevens),
                onderliggendeLeerdoelen: [],
              },
            ],
          },
        };
      })
    );
  }

  function verwijderIkKanItem(deeltaakId, itemId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            items: safeArray(deeltaak.checkIn?.items).filter(
              (item) => item.id !== itemId
            ),
            startcheck: safeArray(deeltaak.checkIn?.startcheck).filter(
              (vraag) => vraag.gekoppeldIkKanId !== itemId
            ),
          },
        };
      })
    );
  }

  function genereerStartcheck(deeltaakId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) =>
        deeltaak.id === deeltaakId
          ? {
              ...deeltaak,
              checkIn: {
                ...deeltaak.checkIn,
                startcheck: maakStartcheck(
                  safeArray(deeltaak.checkIn?.items),
                  eerstePraktijkcontext(basisgegevens)
                ),
              },
            }
          : deeltaak
      )
    );
  }
function verrijkStartcheckMetBron(deeltaakId, bronVragen = []) {
  setDeeltaken(
    deeltaakOntwerpen.map((deeltaak) => {
      if (deeltaak.id !== deeltaakId) return deeltaak;

      const nieuweVragen = safeArray(bronVragen).map((vraag) => ({
        id: vraag.id || maakId("startcheck"),
        gekoppeldIkKanId: null,
        type: "Startcheck",
        vraag: vraag.vraag || vraag,
        antwoordmodel:
          vraag.antwoordmodel ||
          "De leerling legt de kern in eigen woorden uit en geeft waar mogelijk een voorbeeld uit de praktijk.",
        bron: "bronanalyse",
      }));

      return {
        ...deeltaak,
        checkIn: {
          ...deeltaak.checkIn,
          startcheck: voegUniekToe(
            safeArray(deeltaak.checkIn?.startcheck),
            nieuweVragen,
            startcheckKey
          ),
        },
      };
    })
  );
}
  function updateStartcheckVraag(deeltaakId, vraagId, updates) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            startcheck: safeArray(deeltaak.checkIn?.startcheck).map((vraag) =>
              vraag.id === vraagId ? { ...vraag, ...updates } : vraag
            ),
          },
        };
      })
    );
  }

  function voegStartcheckVraagToe(deeltaakId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            startcheck: [
              ...safeArray(deeltaak.checkIn?.startcheck),
              {
                id: maakId("startcheck"),
                gekoppeldIkKanId: null,
                type: "Startcheck",
                vraag: "Welke kennis heb je nodig om met deze deeltaak te starten?",
                antwoordmodel:
                  "De leerling noemt passende begrippen, stappen of aandachtspunten.",
              },
            ],
          },
        };
      })
    );
  }

  function verwijderStartcheckVraag(deeltaakId, vraagId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            startcheck: safeArray(deeltaak.checkIn?.startcheck).filter(
              (vraag) => vraag.id !== vraagId
            ),
          },
        };
      })
    );
  }

  function updateRoute(deeltaakId, veld, waarde) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          checkIn: {
            ...deeltaak.checkIn,
            route: {
              ...deeltaak.checkIn.route,
              [veld]: waarde,
            },
          },
        };
      })
    );
  }

  function maakOefening(deeltaakId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        const gebruikteIds = new Set(
          safeArray(deeltaak.oefeningen).flatMap((oefening) =>
            safeArray(oefening.ikKanIds)
          )
        );

        const item =
          safeArray(deeltaak.checkIn?.items).find(
            (checkItem) => !gebruikteIds.has(checkItem.id)
          ) || safeArray(deeltaak.checkIn?.items)[0];

        return {
          ...deeltaak,
          oefeningen: [
            ...safeArray(deeltaak.oefeningen),
            maakOefeningVanIkKan(item, deeltaak, basisgegevens),
          ],
        };
      })
    );
  }

  function voegOefeningToe(deeltaakId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) =>
        deeltaak.id === deeltaakId
          ? {
              ...deeltaak,
              oefeningen: [
                ...safeArray(deeltaak.oefeningen),
                maakLegeOefening(deeltaak),
              ],
            }
          : deeltaak
      )
    );
  }

  function updateOefening(deeltaakId, oefeningId, updates) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId ? { ...oefening, ...updates } : oefening
          ),
        };
      })
    );
  }

  function verwijderOefening(deeltaakId, oefeningId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).filter(
            (oefening) => oefening.id !== oefeningId
          ),
        };
      })
    );
  }

  function toggleIkKanInOefening(deeltaakId, oefeningId, itemId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) => {
            if (oefening.id !== oefeningId) return oefening;

            const actief = safeArray(oefening.ikKanIds).includes(itemId);

            return {
              ...oefening,
              ikKanIds: actief
                ? safeArray(oefening.ikKanIds).filter((id) => id !== itemId)
                : [...safeArray(oefening.ikKanIds), itemId],
            };
          }),
        };
      })
    );
  }

  function updateBegrip(deeltaakId, oefeningId, begripId, updates) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) => {
            if (oefening.id !== oefeningId) return oefening;

            return {
              ...oefening,
              begrippensteun: safeArray(oefening.begrippensteun).map((begrip) =>
                begrip.id === begripId ? { ...begrip, ...updates } : begrip
              ),
            };
          }),
        };
      })
    );
  }

  function voegBegripToe(deeltaakId, oefeningId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId
              ? {
                  ...oefening,
                  begrippensteun: [
                    ...safeArray(oefening.begrippensteun),
                    {
                      id: maakId("begrip"),
                      begrip: "Nieuw begrip",
                      uitleg: "Korte uitleg voor de leerling.",
                      voorbeeld: "Voorbeeld uit de praktijkcontext.",
                      toepassing:
                        "Schrijf in je eigen woorden op wat dit begrip betekent.",
                    },
                  ],
                }
              : oefening
          ),
        };
      })
    );
  }

  function verwijderBegrip(deeltaakId, oefeningId, begripId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId
              ? {
                  ...oefening,
                  begrippensteun: safeArray(oefening.begrippensteun).filter(
                    (begrip) => begrip.id !== begripId
                  ),
                }
              : oefening
          ),
        };
      })
    );
  }

  function updateLeeskaart(deeltaakId, oefeningId, kaartId, updates) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) => {
            if (oefening.id !== oefeningId) return oefening;

            return {
              ...oefening,
              leeskaarten: safeArray(oefening.leeskaarten).map((kaart) =>
                kaart.id === kaartId ? { ...kaart, ...updates } : kaart
              ),
            };
          }),
        };
      })
    );
  }

  function voegLeeskaartToe(deeltaakId, oefeningId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId
              ? {
                  ...oefening,
                  leeskaarten: [
                    ...safeArray(oefening.leeskaarten),
                    {
                      id: maakId("leeskaart"),
                      titel: "Nieuwe leeskaart",
                      tekst: "Plaats hier een korte bron, casus of reactie.",
                    },
                  ],
                }
              : oefening
          ),
        };
      })
    );
  }

  function verwijderLeeskaart(deeltaakId, oefeningId, kaartId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId
              ? {
                  ...oefening,
                  leeskaarten: safeArray(oefening.leeskaarten).filter(
                    (kaart) => kaart.id !== kaartId
                  ),
                }
              : oefening
          ),
        };
      })
    );
  }

  function updateInvulvraag(deeltaakId, oefeningId, index, waarde) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) => {
            if (oefening.id !== oefeningId) return oefening;

            return {
              ...oefening,
              invulvragen: safeArray(oefening.invulvragen).map((vraag, i) =>
                i === index ? waarde : vraag
              ),
            };
          }),
        };
      })
    );
  }

  function voegInvulvraagToe(deeltaakId, oefeningId) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId
              ? {
                  ...oefening,
                  invulvragen: [
                    ...safeArray(oefening.invulvragen),
                    "Nieuwe invulvraag",
                  ],
                }
              : oefening
          ),
        };
      })
    );
  }

  function verwijderInvulvraag(deeltaakId, oefeningId, index) {
    setDeeltaken(
      deeltaakOntwerpen.map((deeltaak) => {
        if (deeltaak.id !== deeltaakId) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) =>
            oefening.id === oefeningId
              ? {
                  ...oefening,
                  invulvragen: safeArray(oefening.invulvragen).filter(
                    (_, i) => i !== index
                  ),
                }
              : oefening
          ),
        };
      })
    );
  }

  return (
    <div className="form-block stap6">
      <header className="stap-kop stap-kop-met-actie">
        <div className="stap-titel-rij">
          <img
            src="/icons/flask.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
            style={{
              width: "20px",
              height: "20px",
              maxWidth: "20px",
              maxHeight: "20px",
              objectFit: "contain",
            }}
          />
  
          <h2 className="stap-titel">DeeltaakLab</h2>
        </div>
  
        <button
          type="button"
          className="btn btn-secondary btn-klein"
          onClick={() => {
            if (typeof gaNaarStap5 === "function") {
              gaNaarStap5();
            } else {
              alert("De knop is nog niet gekoppeld in App.jsx.");
            }
          }}
        >
          ← Terug naar stap 5
        </button>
      </header>
  
      <p className="step-intro">
  In het DeeltaakLab maak je van de bouwstenen uit stap 5 betekenisvolle
  deeltaken. Iedere deeltaak start met een Zelfanalyse, een Kennischeck en
  Mijn route. Daarna ontwerp je oefeningen met uitgewerkt
  leerlingmateriaal.
</p>

      <section className="summary-box onderwijscontext-kaart stap6-ontwerpinput">
  <h3>Ontwerp tot nu toe</h3>

  <div className="context-regel">
    <div className="context-label">Vraagstuk</div>
    <div className="context-waarde">
      {basisgegevens?.vraagstuk || "Nog geen vraagstuk ingevuld"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Doelgroep</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.doelgroepen).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Praktijkcontext</div>
    <div className="context-waarde">
      {eerstePraktijkcontext(basisgegevens)}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Vakken</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.vakken).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Bouwstenen</div>
    <div className="context-waarde">
      {stap5Clusters.length} handelingscluster
      {stap5Clusters.length === 1 ? "" : "s"}
      {" · "}
      {alleLeerdoelen.length} unieke leerdoelen
      {" · "}
      {totaalLeerdoelKoppelingen} leerdoelkoppelingen
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Opbouw</div>
    <div className="context-waarde">
  Zelfanalyse · Kennischeck · Mijn route · Oefeningen · leerlingmateriaal
</div>
  </div>
</section>

{heeftClusters && (
  <details className="summary-box clusters-inklapbaar">
    <summary className="clusters-overzicht-summary">
    <div
  className="clusters-overzicht-kop-links"
  style={{
    display: "grid",
gridTemplateColumns: "18px minmax(0, 1fr) auto",
alignItems: "start",
justifyItems: "start",
columnGap: "0.85rem",
  }}
>
  <img
    src="/icons/master-plan.svg"
    alt=""
    className="clusters-overzicht-icoon"
    aria-hidden="true"
    style={{
      width: "18px",
      height: "18px",
      maxWidth: "18px",
      maxHeight: "18px",
      objectFit: "contain",
      marginTop: "0.2rem",
      opacity: 0.65,
    }}
/>

        <div>
          <h3>Handelingsclusters uit stap 5</h3>

          <p>
            {stap5Clusters.length} handelingscluster
            {stap5Clusters.length === 1 ? "" : "s"} ·{" "}
            {alleLeerdoelen.length} unieke leerdoelen ·{" "}
            {totaalLeerdoelKoppelingen} leerdoelkoppelingen
          </p>
        </div>
      </div>

      <div
  className="clusters-acties"
  style={{
    border: "none",
    borderRadius: 0,
    padding: 0,
    background: "transparent",
    boxShadow: "none",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "0.8rem",
  }}
>
<span className="cluster-toggle-tekst">
+ Bekijk overzicht van handelingsclusters
</span>

  <div
    className="terug-naar-stap5-hint"
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      gap: "0.65rem",
    }}
  >
    <span
      style={{
        color: "#4b5563",
        fontSize: "0.9rem",
        fontWeight: 400,
        lineHeight: 1.4,
      }}
    >
      Wil je handelingsclusters, vakken of leerdoelen aanpassen?
    </span>

    <button
      type="button"
      className="btn btn-secondary btn-klein"
      style={{
        background: "#ffffff",
        color: "#111111",
        border: "1px solid #c9a227",
        borderRadius: "999px",
        padding: "0.55rem 0.9rem",
        fontSize: "0.88rem",
        fontWeight: 600,
        lineHeight: 1.2,
        boxShadow: "none",
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        gaNaarStap5?.();
      }}
    >
      ← Bouwstenen controleren en aanvullen
    </button>
  </div>
</div>
    </summary>

    <p className="matchtekst clusters-uitleg">
  De leerdoelen blijven onder de motorkap bewaard. LeertaakLab gebruikt deze
  bouwstenen om de zelfanalyse, kennischeck en oefeningen te maken.
</p>

    <div className="clusters-compactlijst">
      {stap5Clusters.map((cluster) => {
        const clusterOnderdelen = onderdelen.filter(
          (onderdeel) => onderdeel.cluster === cluster.cluster
        );

        const vakken = [
          ...new Set(
            clusterOnderdelen
              .map((onderdeel) => onderdeel.vak)
              .filter(Boolean)
          ),
        ];

        const checkLabels = [
          ...new Set(
            clusterOnderdelen
              .flatMap((onderdeel) => onderdeel.checkLabels)
              .filter(Boolean)
          ),
        ];

        const aantalLeerdoelen = clusterOnderdelen.reduce(
          (som, onderdeel) => som + (onderdeel.aantalLeerdoelen || 0),
          0
        );

        return (
          <div
          key={cluster.id || cluster.cluster}
          className="cluster-compactregel"
        >
          <div
            className="cluster-compact-links"
            style={{
              display: "grid",
              gridTemplateColumns: "18px minmax(0, 1fr) auto",
              alignItems: "start",
              columnGap: "0.85rem",
            }}
          >
            <img
              src={clusterIconen[cluster.cluster] || "/icons/master-plan.svg"}
              alt=""
              className="cluster-compact-icoon"
              aria-hidden="true"
              style={{
                width: "16px",
                height: "16px",
                maxWidth: "16px",
                maxHeight: "16px",
                objectFit: "contain",
                marginTop: "0.18rem",
                opacity: 0.65,
              }}
            />
        
            <div
              className="cluster-compact-tekst"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
                minWidth: 0,
              }}
            >
              <strong>{cluster.cluster}</strong>
        
              <span>
                {aantalLeerdoelen} koppeling
                {aantalLeerdoelen === 1 ? "" : "en"} ·{" "}
                {vakken.length} vak{vakken.length === 1 ? "" : "ken"} ·{" "}
                {checkLabels.length} check-richting
                {checkLabels.length === 1 ? "" : "en"}
              </span>
            </div>
          </div>
        </div>
        );
      })}
    </div>
  </details>
)}
     {heeftClusters && (
  <section className="summary-box deeltaakvoorstellen-start">
    <div
      className="blok-titel-met-icoon"
      style={{
        display: "grid",
        gridTemplateColumns: "20px minmax(0, 1fr)",
        alignItems: "start",
        columnGap: "0.85rem",
      }}
    >
      <img
        src="/icons/flask.svg"
        alt=""
        aria-hidden="true"
        style={{
          width: "18px",
          height: "18px",
          maxWidth: "18px",
          maxHeight: "18px",
          objectFit: "contain",
          marginTop: "0.2rem",
          opacity: 0.75,
        }}
      />

      <div>
        <h3>Deeltaakvoorstellen maken</h3>

        <p className="matchtekst">
          LeertaakLab combineert handelingsclusters die inhoudelijk bij elkaar
          passen tot betekenisvolle deeltaken.
        </p>
      </div>
    </div>

    <div
  className="form-actions"
  style={{
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
  }}
>
    <button
  type="button"
  className="btn btn-primary"
  onClick={maakVoorstellen}
  style={{
    background: "#c9a227",
    color: "#111111",
    border: "1px solid #c9a227",
    borderRadius: "10px",
    boxShadow: "none",
    fontWeight: 700,
  }}
>
  ✦ Maak deeltaakvoorstellen
</button>

<button
  type="button"
  className="btn btn-secondary"
  onClick={voegDeeltaakToe}
  style={{
    background: "#ffffff",
    color: "#111111",
    border: "1px solid #c9a227",
    borderRadius: "10px",
    boxShadow: "none",
    fontWeight: 600,
  }}
>
  + Eigen deeltaak toevoegen
</button>
    </div>
  </section>
)}

      {!heeftClusters && !heeftDeeltaken && (
        <div className="summary-box">
          <p>
            Er is nog geen input uit stap 5. Ga terug naar stap 5 en maak eerst
            de bouwstenen klaar.
          </p>
        </div>
      )}

      {heeftVoorstellen && (
  <div className="summary-box voorgestelde-deeltaken-tabs-blok">
    <div className="voorgestelde-deeltaken-kop">
      <div>
        <h3>Voorgestelde deeltaken</h3>
        <p className="matchtekst">
          Kies een voorstel. Je kunt het voorstel bekijken en daarna gebruiken
          als deeltaak.
        </p>
      </div>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={gebruikAlleVoorstellen}
      >
        Gebruik alle voorstellen
      </button>
    </div>

    <div
  className="voorstel-lijst-clean"
  style={{
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "0.75rem",
    marginTop: "1rem",
  }}
>
{deeltaakVoorstellen.map((voorstel, index) => {
  const actief = actiefVoorstel?.id === voorstel.id;
  const aantalLeerdoelen = aantalLeerdoelenInOnderdelen(
    voorstel.onderdelen
  );

  return (
    <div
    key={voorstel.id}
    className={actief ? "voorstel-regel actief" : "voorstel-regel"}
    onClick={() => setActiefVoorstelId(voorstel.id)}
    style={{
      display: "grid",
      gridTemplateColumns: "18px minmax(0, 1fr) auto",
      alignItems: "start",
      columnGap: "0.85rem",

        width: "100%",
        textAlign: "left",

        background: "#ffffff",
        color: "#111111",

        border: "none",
        borderLeft: actief ? "4px solid #c9a227" : "4px solid transparent",
        borderBottom: "1px solid #e5e7eb",
        borderRadius: 0,

        boxShadow: "none",

        padding: "0.95rem 1rem",
        cursor: "pointer",
      }}
    >
      <img
        src={voorstelIcoon(voorstel)}
        alt=""
        aria-hidden="true"
        style={{
          width: "16px",
          height: "16px",
          maxWidth: "16px",
          maxHeight: "16px",
          objectFit: "contain",
          marginTop: "0.18rem",
          opacity: 0.65,
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.25rem",
          minWidth: 0,
        }}
      >
        <span
          style={{
            color: "#6b7280",
            fontSize: "0.78rem",
            fontWeight: 400,
          }}
        >
          Voorstel {index + 1}
        </span>

        <strong
          style={{
            color: "#111111",
            fontSize: "0.96rem",
            fontWeight: 600,
            lineHeight: 1.35,
          }}
        >
          {voorstel.titel}
        </strong>

        <small
  style={{
    color: "#6b7280",
    fontSize: "0.82rem",
    fontWeight: 400,
    lineHeight: 1.45,
  }}
>
  {voorstel.vakken.join(" · ") || "Geen vakken"} ·{" "}
  {aantalLeerdoelen} leerdoel
  {aantalLeerdoelen === 1 ? "" : "en"}
</small>
</div>

<button
  type="button"
  className="btn btn-secondary gebruik-voorstel-knop"
  onClick={(e) => {
    e.stopPropagation();
    gebruikVoorstel(voorstel);
  }}
>
  Gebruik deeltaak
</button>

</div>
);
})}
</div>

{actiefVoorstel && (
  <article
    className="voorstel-detailkaart-clean"
    style={{
      background: "#ffffff",
      border: "none",
      borderTop: "1px solid #e5e7eb",
      borderBottom: "1px solid #e5e7eb",
      borderRadius: 0,
      boxShadow: "none",
      padding: "1.25rem 0",
      marginTop: "1rem",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "1.5rem",
        marginBottom: "1rem",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "18px minmax(0, 1fr)",
          columnGap: "0.85rem",
          alignItems: "start",
        }}
      >
        <img
          src={voorstelIcoon(actiefVoorstel)}
          alt=""
          aria-hidden="true"
          style={{
            width: "16px",
            height: "16px",
            maxWidth: "16px",
            maxHeight: "16px",
            objectFit: "contain",
            marginTop: "0.22rem",
            opacity: 0.65,
          }}
        />

        <div>
          <h4
            style={{
              margin: "0 0 0.35rem 0",
              color: "#111111",
              fontSize: "1rem",
              fontWeight: 600,
              lineHeight: 1.35,
            }}
          >
            {actiefVoorstel.titel}
          </h4>

          <p
            style={{
              margin: 0,
              color: "#4b5563",
              fontSize: "0.95rem",
              fontWeight: 400,
              lineHeight: 1.55,
            }}
          >
            {actiefVoorstel.waarom}
          </p>
        </div>
      </div>

    </div>

    <div
      style={{
        display: "grid",
        gap: 0,
        borderTop: "1px solid #f3f4f6",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "160px minmax(0, 1fr)",
          gap: "1rem",
          padding: "0.75rem 0",
          borderBottom: "1px solid #f3f4f6",
        }}
      >
        <strong
          style={{
            color: "#6b7280",
            fontSize: "0.86rem",
            fontWeight: 600,
          }}
        >
          Handelingsclusters
        </strong>

        <p
          style={{
            margin: 0,
            color: "#111111",
            fontSize: "0.92rem",
            lineHeight: 1.5,
          }}
        >
          {actiefVoorstel.handelingsclusters.join(" · ") ||
            "Nog geen handelingsclusters"}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "160px minmax(0, 1fr)",
          gap: "1rem",
          padding: "0.75rem 0",
          borderBottom: "1px solid #f3f4f6",
        }}
      >
        <strong
          style={{
            color: "#6b7280",
            fontSize: "0.86rem",
            fontWeight: 600,
          }}
        >
          Vakken
        </strong>

        <p
          style={{
            margin: 0,
            color: "#111111",
            fontSize: "0.92rem",
            lineHeight: 1.5,
          }}
        >
          {actiefVoorstel.vakken.join(" · ") || "Nog geen vakken"}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "160px minmax(0, 1fr)",
          gap: "1rem",
          padding: "0.75rem 0",
          borderBottom: "1px solid #f3f4f6",
        }}
      >
        <strong
          style={{
            color: "#6b7280",
            fontSize: "0.86rem",
            fontWeight: 600,
          }}
        >
          Wat wordt geoefend?
        </strong>

        <p
          style={{
            margin: 0,
            color: "#111111",
            fontSize: "0.92rem",
            lineHeight: 1.5,
          }}
        >
          {aantalLeerdoelenInOnderdelen(actiefVoorstel.onderdelen)} leerdoel
          {aantalLeerdoelenInOnderdelen(actiefVoorstel.onderdelen) === 1
            ? ""
            : "en"}{" "}
          uit deze handelingsclusters
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "160px minmax(0, 1fr)",
          gap: "1rem",
          padding: "0.75rem 0 0 0",
        }}
      >
        <strong
          style={{
            color: "#6b7280",
            fontSize: "0.86rem",
            fontWeight: 600,
          }}
        >
          Leerlinguitleg
        </strong>

        <p
          style={{
            margin: 0,
            color: "#111111",
            fontSize: "0.92rem",
            lineHeight: 1.55,
          }}
        >
          {actiefVoorstel.leerlingUitleg}
        </p>
      </div>
    </div>
    </article>
)}
</div>
)}

{heeftDeeltaken && (
  <>
    <div className="summary-box">
  <h3>2. Mijn deeltaken</h3>

  <div className="mijn-deeltaken-lijst">
  {deeltaakOntwerpen.map((deeltaak, index) => {
    const aantalLeerdoelen = aantalLeerdoelenInOnderdelen(
      deeltaak.onderdelen
    );

    const actief = actieveDeeltaak?.id === deeltaak.id;

    return (
      <div
        key={deeltaak.id}
        className={actief ? "mijn-deeltaak-regel actief" : "mijn-deeltaak-regel"}
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          alignItems: "start",
          gap: "1rem",
          padding: "1rem 0.5rem 1rem 1.25rem",
          borderBottom: "1px solid #e5e7eb",
          borderLeft: actief ? "4px solid #c9a227" : "4px solid transparent",
        }}
      >
       <button
  type="button"
  className="mijn-deeltaak-open"
  style={{
    appearance: "none",
    WebkitAppearance: "none",
    display: "block",
    width: "100%",
    background: "transparent",
    border: "none",
    boxShadow: "none",
    padding: 0,
    margin: 0,
    textAlign: "left",
    font: "inherit",
    color: "inherit",
    cursor: "pointer",
  }}
          onClick={() =>
            setActieveDeeltaakId((huidigeId) =>
              huidigeId === deeltaak.id ? null : deeltaak.id
            )
          }
        >
   <div
  className="mijn-deeltaak-tekst"
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "0.25rem",
  }}
>
            <span>Deeltaak {index + 1}</span>
            <strong>{korteTitel(deeltaak.titel)}</strong>
            <small>
              {aantalLeerdoelen} leerdoel
              {aantalLeerdoelen === 1 ? "" : "en"} ·{" "}
              {safeArray(deeltaak.oefeningen).length} oefening
              {safeArray(deeltaak.oefeningen).length === 1 ? "" : "en"}
            </small>
          </div>
        </button>

        <button
  type="button"
  onClick={() => verwijderDeeltaak(deeltaak.id)}
  aria-label="Deeltaak verwijderen"
  title="Deeltaak verwijderen"
  style={{
    background: "transparent",
    border: "none",
    color: "#6b7280",
    fontSize: "1.5rem",
    fontWeight: 300,
    cursor: "pointer",
    padding: 0,
    margin: 0,
    lineHeight: 1,
  }}
>
  −
</button>
      </div>
    );
  })}
</div>
</div>

<DeeltaakEditor
  actieveDeeltaak={actieveDeeltaak}
  ontwerpTabs={ontwerpTabs}
  actiefOntwerpOnderdeel={actiefOntwerpOnderdeel}
  setActiefOntwerpOnderdeel={setActiefOntwerpOnderdeel}
  updateDeeltaak={updateDeeltaak}
  updateRoute={updateRoute}

  genereerCheckIn={genereerCheckIn}
  verrijkCheckInMetBron={verrijkCheckInMetBron}
  updateIkKanItem={updateIkKanItem}
  voegIkKanItemToe={voegIkKanItemToe}
  verwijderIkKanItem={verwijderIkKanItem}

  genereerStartcheck={genereerStartcheck}
  verrijkStartcheckMetBron={verrijkStartcheckMetBron}
  updateStartcheckVraag={updateStartcheckVraag}
  voegStartcheckVraagToe={voegStartcheckVraagToe}
  verwijderStartcheckVraag={verwijderStartcheckVraag}

  maakOefening={maakOefening}
  voegOefeningToe={voegOefeningToe}
  updateOefening={updateOefening}
  verwijderOefening={verwijderOefening}

  basisgegevens={basisgegevens}
  onSluit={() => setActieveDeeltaakId(null)}
/>
              <div className="summary-box">
                <h3>Controle leerdoelen</h3>

            <p>
              <strong>
                {geoefendeLeerdoelen.length} van {alleLeerdoelen.length}
              </strong>{" "}
              leerdoelen zijn gekoppeld aan minimaal één oefening.
            </p>

            {nogNietGeoefend.length === 0 ? (
              <p>✅ Alle leerdoelen worden geoefend in het DeeltaakLab.</p>
            ) : (
              <details className="leerdoelen-details">
                <summary>
                  ⚠ {nogNietGeoefend.length} leerdoel
                  {nogNietGeoefend.length === 1 ? "" : "en"} nog niet geoefend
                </summary>

                <div className="leerdoelen-details-inhoud">
                  {nogNietGeoefend.slice(0, 20).map((doel) => (
                    <div key={doelKey(doel)} className="alignment-doel">
                      <strong>
                        {doel.cluster || "Handelingscluster"} · {vakNaam(doel)}
                      </strong>
                      <p>{doelTekst(doel)}</p>
                    </div>
                  ))}

                  {nogNietGeoefend.length > 20 && (
                    <p className="matchtekst">
                      Er zijn nog meer leerdoelen. Maak extra oefeningen of
                      koppel meer Ik-kan-zinnen aan bestaande oefeningen.
                    </p>
                  )}
                </div>
              </details>
            )}
          </div>
        </>
      )}
  </div>
  );
}