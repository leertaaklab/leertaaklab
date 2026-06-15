import React, { useState } from "react";

import flaskIcon from "/icons/flask.svg";
import bookIcon from "/icons/book-open-cover.svg";

import targetIcon from "/icons/target.svg";
import todoIcon from "/icons/to-do-alt.svg";
import diceIcon from "/icons/dice.svg";

import paperclipIcon from "/icons/paperclip-vertical.svg";

import locationIcon from "/icons/location-crosshairs.svg";

import assessmentIcon from "/icons/assessment.svg";
import taskChecklistIcon from "/icons/task-checklist.svg";
import lightbulbOnIcon from "/icons/lightbulb-on.svg";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

const werkvormen = [
  "Werkblad",
  "Casusanalyse",
  "Observatie",
  "Rollenspel",
  "Interview",
  "Ontwerpopdracht",
  "Praktijkopdracht",
  "Vragenkaart maken",
  "Reflectiekaart",
  "Invultabel",
  "Kijkwijzer",
];

export default function DeeltaakEditor({
  actieveDeeltaak,
  ontwerpTabs,
  actiefOntwerpOnderdeel,
  setActiefOntwerpOnderdeel,

  updateDeeltaak,

  genereerCheckIn,
  verrijkCheckInMetBron,
  verrijkStartcheckMetBron,
  updateIkKanItem,
  voegIkKanItemToe,
  verwijderIkKanItem,

  genereerStartcheck,
  updateStartcheckVraag,
  voegStartcheckVraagToe,
  verwijderStartcheckVraag,
  updateRoute,
  maakOefening,
  voegOefeningToe,
  updateOefening,
  verwijderOefening,

  onSluit,
}) {
  const [openOefeningId, setOpenOefeningId] = useState(null);
  const [bronAnalyse, setBronAnalyse] = useState(null);
  function gebruikVoorZelfanalyse() {
    if (!bronAnalyse) return;
  
    verrijkCheckInMetBron?.(
      actieveDeeltaak.id,
      bronAnalyse.zelfanalyse
    );
  
    setActiefOntwerpOnderdeel("zelfanalyse");
  }
  
  function gebruikVoorKennischeck() {
    if (!bronAnalyse) return;
  
    verrijkStartcheckMetBron?.(
      actieveDeeltaak.id,
      bronAnalyse.kennischeck
    );
  
    setActiefOntwerpOnderdeel("checkin");
  }
  function maakOefeningDetails(idee = "") {
    const lower = idee.toLowerCase();

    if (lower.includes("casus")) {
      return {
        titel: "Casus analyseren",
        ditGaIkLeren:
          "Ik leer een praktijksituatie analyseren en mijn antwoorden onderbouwen.",
        watMoetIkWeten:
          "Bestudeer de begrippen en achtergrondkennis die bij deze casus horen.",
        watGaIkDoen:
          "Lees de casus rustig door.\nAnalyseer de situatie.\nBeantwoord de vragen.\nOnderbouw je antwoorden met de theorie.\nBespreek je bevindingen.",
        werkvorm: "Casusanalyse",
        waarGebruikIkDitVoor:
          "Ik gebruik dit om situaties in de praktijk beter te begrijpen en passende keuzes te maken.",
        bewijs: "Ik lever een uitgewerkte casusanalyse in.",
      };
    }

    if (lower.includes("observeer") || lower.includes("observatie")) {
      return {
        titel: "Observeren en rapporteren",
        ditGaIkLeren:
          "Ik leer gericht observeren en mijn waarnemingen duidelijk vastleggen.",
        watMoetIkWeten:
          "Bestudeer waar je op moet letten tijdens het observeren en hoe je objectief rapporteert.",
        watGaIkDoen:
          "Lees de observatieopdracht.\nObserveer gericht.\nNoteer wat je ziet en hoort.\nBeschrijf je waarnemingen objectief.\nTrek een korte conclusie.",
        werkvorm: "Observatie",
        waarGebruikIkDitVoor:
          "Ik gebruik dit om gedrag, situaties of veranderingen zorgvuldig vast te leggen.",
        bewijs: "Ik lever een observatieverslag of ingevulde kijkwijzer in.",
      };
    }

    if (lower.includes("rollenspel")) {
      return {
        titel: "Gesprek oefenen in een rollenspel",
        ditGaIkLeren:
          "Ik leer passend communiceren in een praktijksituatie.",
        watMoetIkWeten:
          "Bestudeer de gesprekssituatie, je rol en de communicatievaardigheden die je gaat oefenen.",
        watGaIkDoen:
          "Lees de situatie.\nBereid je rol voor.\nVoer het rollenspel uit.\nVraag feedback aan de observant.\nSchrijf kort op wat goed ging en wat beter kan.",
        werkvorm: "Rollenspel",
        waarGebruikIkDitVoor:
          "Ik gebruik dit in gesprekken met bewoners, cliënten, klanten of collega’s.",
        bewijs: "Ik laat met het rollenspel en mijn reflectie zien wat ik heb geoefend.",
      };
    }

    if (lower.includes("interview")) {
      return {
        titel: "Interview voorbereiden en uitvoeren",
        ditGaIkLeren:
          "Ik leer informatie verzamelen door goede vragen te stellen.",
        watMoetIkWeten:
          "Bestudeer het doel van het interview en welke soorten vragen je kunt stellen.",
        watGaIkDoen:
          "Bereid interviewvragen voor.\nVoer het interview uit.\nNoteer de antwoorden.\nOrden de belangrijkste informatie.\nTrek een korte conclusie.",
        werkvorm: "Interview",
        waarGebruikIkDitVoor:
          "Ik gebruik dit om wensen, behoeften, ervaringen of informatie uit de praktijk te verzamelen.",
        bewijs: "Ik lever mijn vragen, antwoorden en korte conclusie in.",
      };
    }

    if (lower.includes("ontwerp")) {
      return {
        titel: "Een passende oplossing ontwerpen",
        ditGaIkLeren:
          "Ik leer een passende oplossing, activiteit of product ontwerpen voor de praktijk.",
        watMoetIkWeten:
          "Bestudeer de eisen, wensen, begrippen en voorbeelden die bij de opdracht horen.",
        watGaIkDoen:
          "Verken de opdracht.\nBepaal waar je ontwerp aan moet voldoen.\nMaak een eerste schets of plan.\nWerk je ontwerp uit.\nLeg uit waarom je deze keuzes hebt gemaakt.",
        werkvorm: "Ontwerpopdracht",
        waarGebruikIkDitVoor:
          "Ik gebruik dit om een oplossing of activiteit af te stemmen op de praktijkcontext.",
        bewijs: "Ik lever mijn ontwerp met een korte toelichting in.",
      };
    }

    return {
      titel: "Oefenen met de deeltaak",
      ditGaIkLeren: "Ik leer kennis toepassen in een praktijksituatie.",
      watMoetIkWeten:
        "Bestudeer de belangrijkste begrippen en kennis die bij deze oefening horen.",
      watGaIkDoen:
        "Maak de oefening.\nGebruik de kennis die je nodig hebt.\nControleer je werk.\nBespreek wat je hebt geleerd.",
      werkvorm: "Praktijkopdracht",
      waarGebruikIkDitVoor:
        "Ik gebruik dit om kennis en vaardigheden toe te passen in de praktijk.",
      bewijs: "Ik laat zien dat ik de kennis of vaardigheid kan toepassen.",
    };
  }
  function gebruikOefenVoorstel(idee) {
    const nieuweId = `oefening-${Date.now()}`;
    const details = maakOefeningDetails(idee) || {};
  
    const nieuweOefening = {
      id: nieuweId,
      titel: details.titel || idee,
      ditGaIkLeren: details.ditGaIkLeren,
      werkvorm: details.werkvorm,
      watMoetIkWeten:
        details.watMoetIkWeten ||
        safeArray(bronAnalyse?.belangrijkeKennis)
          .slice(0, 3)
          .join("\n\n") ||
        "Gebruik de belangrijkste kennis uit de bron.",
      opdracht: details.watGaIkDoen || idee,
      waarGebruikIkDitVoor: details.waarGebruikIkDitVoor,
      bewijs: details.bewijs,
  
      begrippensteun: [],
      leeskaarten: [],
      invulvragen: [],
      werkmaterialen: [],
    };
  
    updateDeeltaak(actieveDeeltaak.id, {
      oefeningen: [...safeArray(actieveDeeltaak.oefeningen), nieuweOefening],
    });
  
    setOpenOefeningId(nieuweId);
    setActiefOntwerpOnderdeel("oefeningen");
  }

  function analyseerBrontekst(tekst = "") {
  const stopwoorden = [
    "de", "het", "een", "en", "of", "in", "op", "aan", "van", "voor", "met",
    "naar", "door", "over", "bij", "uit", "dat", "die", "dit", "deze",
  
    "wordt", "worden", "heeft", "hebben", "kunnen", "moeten",
    "maken", "gebruiken", "beschrijven",
  
    "leerling", "leerlingen",
    "mensen", "belangrijk",
    "waarbij", "hierbij",
    "tussen", "vaak",
    "spelen", "draagt",
    "geven", "heeft",
    "krijgen", "kunnen"
  ];

  const woorden = tekst
    .toLowerCase()
    .replace(/[.,!?;:()"'“”]/g, " ")
    .split(/\s+/)
    .map((woord) => woord.trim())
    .filter((woord) => woord.length > 4)
    .filter((woord) => !stopwoorden.includes(woord));

  const telling = {};

  woorden.forEach((woord) => {
    telling[woord] = (telling[woord] || 0) + 1;
  });

  const begrippen = Object.entries(telling)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([woord]) => woord);

  const zinnen = tekst
    .split(/[.!?]/)
    .map((zin) => zin.trim())
    .filter((zin) => zin.length > 30);

    const belangrijkeZinnen = zinnen
    .filter(
      (zin) =>
        zin.length > 50 &&
        !zin.includes("de leerling")
    )
    .slice(0, 5);

    function maakZelfanalyseZin(zin = "") {
      const lower = zin.toLowerCase();
    
      if (lower.includes("dementie is")) {
        return "Ik kan in eigen woorden uitleggen wat dementie is.";
      }
    
      if (lower.includes("vergeetachtig") || lower.includes("weg kwijtraken")) {
        return "Ik kan signalen van dementie herkennen en benoemen.";
      }
    
      if (lower.includes("dagstructuur") || lower.includes("veilige omgeving")) {
        return "Ik kan uitleggen waarom dagstructuur en veiligheid belangrijk zijn voor mensen met dementie.";
      }
    
      if (lower.includes("observeren") || lower.includes("rapporteren")) {
        return "Ik kan uitleggen waarom observeren en rapporteren belangrijk zijn in de zorg.";
      }
    
      if (lower.includes("luisteren") || lower.includes("open vragen") || lower.includes("respect")) {
        return "Ik kan uitleggen hoe je respectvol communiceert met een bewoner.";
      }
    
      return `Ik kan de belangrijkste kennis uit deze bron in eigen woorden uitleggen.`;
    }
    
    function maakKennischeckVraag(zin = "") {
      const lower = zin.toLowerCase();
    
      if (lower.includes("dementie is")) {
        return "Wat is dementie?";
      }
    
      if (lower.includes("vergeetachtig") || lower.includes("weg kwijtraken")) {
        return "Welke signalen van dementie kun je herkennen?";
      }
    
      if (lower.includes("dagstructuur") || lower.includes("veilige omgeving")) {
        return "Waarom zijn dagstructuur en een veilige omgeving belangrijk voor mensen met dementie?";
      }
    
      if (lower.includes("observeren") || lower.includes("rapporteren")) {
        return "Waarom zijn observeren en rapporteren belangrijk in de zorg?";
      }
    
      if (lower.includes("luisteren") || lower.includes("open vragen") || lower.includes("respect")) {
        return "Hoe communiceer je respectvol met een bewoner?";
      }
    
      return "Welke belangrijke kennis haal je uit deze bron?";
    }
    
    const zelfanalyse = belangrijkeZinnen.slice(0, 5).map((zin) => ({
      tekst: maakZelfanalyseZin(zin),
    }));
    
    const kennischeck = belangrijkeZinnen.slice(0, 5).map((zin) => ({
      vraag: maakKennischeckVraag(zin),
      antwoordmodel:
        "De leerling legt de kern in eigen woorden uit en geeft waar mogelijk een voorbeeld uit de praktijk.",
    }));

    function maakOefeningVoorstel(zin = "") {
      const lower = zin.toLowerCase();
    
      if (lower.includes("dementie is")) {
        return "Lees een casus van een bewoner met dementie en leg uit welke kenmerken van dementie je herkent.";
      }
    
      if (lower.includes("vergeetachtig") || lower.includes("weg kwijtraken")) {
        return "Maak een overzicht van signalen van dementie en koppel deze aan praktijksituaties.";
      }
    
      if (lower.includes("dagstructuur") || lower.includes("veilige omgeving")) {
        return "Ontwerp een dagprogramma dat rust en structuur biedt aan een bewoner met dementie.";
      }
    
      if (lower.includes("observeren") || lower.includes("rapporteren")) {
        return "Observeer een casus en noteer welke signalen je zou rapporteren.";
      }
    
      if (lower.includes("luisteren") || lower.includes("open vragen") || lower.includes("respect")) {
        return "Voer een rollenspel waarin je respectvol communiceert met een bewoner.";
      }
    
      return "Ontwerp een oefening waarin leerlingen deze kennis toepassen in de praktijkcontext.";
    }
    
    const oefenideeën = belangrijkeZinnen
      .slice(0, 5)
      .map((zin) => maakOefeningVoorstel(zin));

    setBronAnalyse({
      begrippen,
      belangrijkeKennis: belangrijkeZinnen,
      zelfanalyse,
      kennischeck,
      oefenideeën,
    oefenidee:
      begrippen.length > 0
        ? `Laat leerlingen oefenen met: ${begrippen.slice(0, 4).join(", ")}.`
        : "Voeg meer brontekst toe om onderwijsvoorstellen te maken.",
  });
}
  if (!actieveDeeltaak) return null;

  return (
    <div className="summary-box actieve-deeltaak deeltaak-ontwerpblok">
      <div className="deeltaak-ontwerp-header-clean">
        <div className="deeltaak-ontwerp-topregel">
          <h3 className="deeltaak-stapkop-paars">3. Deeltaak ontwerpen</h3>

          <button
            type="button"
            className="btn btn-secondary btn-klein"
            onClick={onSluit}
          >
            ← Terug naar overzicht
          </button>
        </div>

        <p className="deeltaak-ontwerp-uitleg">
  Werk deze deeltaak stap voor stap uit: basis, zelfanalyse,
  Startcheck, Mijn route en oefeningen.
</p>
</div>

<div className="checkin-deeltaak-blok">
        <div className="checkin-header">
          <div>
            <h3 className="sectie-titel-met-icoon">
              <img
                src={bookIcon}
                alt=""
                style={{
                  width: "20px",
                  height: "20px",
                  maxWidth: "20px",
                  maxHeight: "20px",
                  objectFit: "contain",
                  flexShrink: 0,
                }}
              />
              Bronnenbibliotheek
            </h3>

            <p>
              Voeg bronnen, links of notities toe die LeertaakLab kan gebruiken
              voor de inleiding, zelfanalyse, Startcheck, route en oefeningen.
            </p>
          </div>
        </div>
        <div className="bron-keuzes">
        <label className="form-label">
  PowerPoint uploaden
  <input
    type="file"
    accept=".ppt,.pptx"
    onChange={(e) => {
      const bestand = e.target.files?.[0];
      if (!bestand) return;

      updateDeeltaak(actieveDeeltaak.id, {
        bronnenBestandNaam: bestand.name,
        bronnenTekst:
          "PowerPoint-upload staat klaar. Plak de tekst uit de PowerPoint hieronder om de bron te analyseren.",
      });
    }}
  />
</label>

  <label className="form-label">
    PDF uploaden
    <input
      type="file"
      accept=".pdf"
      onChange={(e) => {
        const bestand = e.target.files?.[0];
        if (!bestand) return;

        updateDeeltaak(actieveDeeltaak.id, {
          bronnenBestandNaam: bestand.name,
          bronnenTekst:
            "PDF-upload staat klaar. Plak de tekst uit de PDF hieronder om de bron te analyseren.",
        });
      }}
    />
  </label>

  <label className="form-label">
    Word uploaden
    <input
      type="file"
      accept=".doc,.docx"
      onChange={(e) => {
        const bestand = e.target.files?.[0];
        if (!bestand) return;

        updateDeeltaak(actieveDeeltaak.id, {
          bronnenBestandNaam: bestand.name,
          bronnenTekst:
            "Word-upload staat klaar. Plak de tekst uit het Worddocument hieronder om de bron te analyseren.",
        });
      }}
    />
  </label>

  <label className="form-label">
    Website URL
    <input
      type="url"
      className="form-input"
      value={actieveDeeltaak.bronUrl || ""}
      placeholder="https://..."
      onChange={(e) =>
        updateDeeltaak(actieveDeeltaak.id, {
          bronUrl: e.target.value,
        })
      }
    />
  </label>
</div>

{actieveDeeltaak.bronnenBestandNaam && (
  <p className="matchtekst">
    Geüpload bestand: {actieveDeeltaak.bronnenBestandNaam}
  </p>
)}

<label className="form-label">
  Bronnen voor deze deeltaak
  <textarea
    className="tekstveld-groot"
    value={actieveDeeltaak.bronnenTekst || ""}
    placeholder="Plak hier tekst uit een methode, PDF, Worddocument, website, protocol of lesbrief..."
    onChange={(e) =>
      updateDeeltaak(actieveDeeltaak.id, {
        bronnenTekst: e.target.value,
      })
    }
  />
</label>
<div className="form-actions">
  <button
    type="button"
    className="btn btn-secondary"
    onClick={() =>
      analyseerBrontekst(actieveDeeltaak.bronnenTekst || "")
    }
  >
    ✦ Analyseer bron
  </button>
</div>
{bronAnalyse && (
  <div className="summary-box onderwijsanalyse-blok">
    <h3>Onderwijsanalyse</h3>

    <div className="onderwijsanalyse-sectie">
      <h4 className="sectie-titel-met-icoon">
        <img src={bookIcon} alt="" />
        Begrippen
      </h4>

      <p>{bronAnalyse.begrippen?.join(" · ")}</p>
    </div>

    <div className="onderwijsanalyse-sectie">
      <h4 className="sectie-titel-met-icoon">
        <img src={lightbulbOnIcon} alt="" />
        Belangrijkste kennis uit de bron
      </h4>

      <ul>
        {safeArray(bronAnalyse.belangrijkeKennis).map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>

    <div className="onderwijsanalyse-sectie">
      <h4 className="sectie-titel-met-icoon">
        <img src={todoIcon} alt="" />
        Voorstellen voor zelfanalyse
      </h4>

      <ul>
        {safeArray(bronAnalyse.zelfanalyse).map((item, index) => (
          <li key={index}>{item.tekst}</li>
        ))}
      </ul>

      <div className="onderwijsanalyse-actie">
        <button
          type="button"
          className="onderwijsanalyse-linkknop"
          onClick={gebruikVoorZelfanalyse}
        >
          → Vul zelfanalyse
        </button>
      </div>
    </div>

    <div className="onderwijsanalyse-sectie">
  <h4 className="sectie-titel-met-icoon">
    <img src={assessmentIcon} alt="" />
    Voorstellen voor kennischeck
  </h4>

  <ul>
    {safeArray(bronAnalyse.kennischeck).map((item, index) => (
      <li key={index}>{item.vraag}</li>
    ))}
  </ul>

  <div className="onderwijsanalyse-actie">
    <button
      type="button"
      className="onderwijsanalyse-linkknop"
      onClick={gebruikVoorKennischeck}
    >
      → Vul kennischeck
    </button>
  </div>
</div>

<div className="onderwijsanalyse-sectie">
  <h4 className="sectie-titel-met-icoon">
    <img src={flaskIcon} alt="" />
    Voorstellen voor oefeningen
  </h4>

  <div className="oefenvoorstellen-lijst">
    {safeArray(bronAnalyse.oefenideeën).map((idee, index) => (
      <div key={index} className="oefenvoorstel-item">
        <p>{idee}</p>

        <button
  type="button"
  className="onderwijsanalyse-linkknop"
  onClick={() => gebruikOefenVoorstel(idee, index)}
>
  → Gebruik als oefening
</button>
    </div>
  ))}
  </div>
</div>

</div>
)}

</div>

<div className="checkin-deeltaak-blok">
  <div className="checkin-header">
    <div>
      <h3>Ontwerpinput</h3>
            <p>
              Beschrijf in gewone taal waar LeertaakLab bij deze hele deeltaak
              rekening mee moet houden.
            </p>
          </div>
        </div>

        <label className="form-label">
          Waar moet LeertaakLab rekening mee houden?
          <textarea
            className="tekstveld-groot"
            value={actieveDeeltaak.ontwerpinput || ""}
            placeholder="Bijvoorbeeld: Ik wil dat leerlingen een plattegrond maken van een speeltuin met schommel, wipkip en glijbaan. Ze moeten rekenen met schaal 1:100."
            onChange={(e) =>
              updateDeeltaak(actieveDeeltaak.id, {
                ontwerpinput: e.target.value,
              })
            }
          />
        </label>
      </div>

      <div className="deeltaak-ontwerp-tabs">
        {safeArray(ontwerpTabs).map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              actiefOntwerpOnderdeel === tab.id
                ? "deeltaak-ontwerp-tab actief"
                : "deeltaak-ontwerp-tab"
            }
            onClick={() => setActiefOntwerpOnderdeel(tab.id)}
          >
            {tab.icon && (
              <img
                src={tab.icon}
                alt=""
                aria-hidden="true"
                style={{
                  width: "15px",
                  height: "15px",
                  marginRight: "0.4rem",
                  verticalAlign: "middle",
                  opacity: 0.7,
                }}
              />
            )}
            {tab.label}
          </button>
        ))}
      </div>

      {actiefOntwerpOnderdeel === "inleiding" && (
        <div className="deeltaak-ontwerp-paneel">
          <div className="deeltaak-form-grid">
            <label className="form-label">
              Titel deeltaak
              <input
                className="form-input"
                value={actieveDeeltaak.titel || ""}
                onChange={(e) =>
                  updateDeeltaak(actieveDeeltaak.id, {
                    titel: e.target.value,
                  })
                }
              />
            </label>

            <label className="form-label">
              Leerlinguitleg
              <textarea
                className="tekstveld-groot"
                value={actieveDeeltaak.leerlingUitleg || ""}
                onChange={(e) =>
                  updateDeeltaak(actieveDeeltaak.id, {
                    leerlingUitleg: e.target.value,
                  })
                }
              />
            </label>
          </div>

          <div className="context-regel">
            <div className="context-label">Handelingsclusters</div>
            <div className="context-waarde">
              {safeArray(actieveDeeltaak.handelingsclusters).join(" · ") ||
                "Nog niet gekoppeld"}
            </div>
          </div>

          <div className="context-regel">
            <div className="context-label">Vakken</div>
            <div className="context-waarde">
              {safeArray(actieveDeeltaak.vakken).join(" · ") ||
                "Nog geen vakken"}
            </div>
          </div>
        </div>
      )}

      {actiefOntwerpOnderdeel === "zelfanalyse" && (
        <div className="deeltaak-ontwerp-paneel">
          <div className="checkin-deeltaak-blok">
            <div className="checkin-header">
              <div>
                <h3>Zelfanalyse</h3>
                <p>
                  Wat kan en weet ik al? De leerling schat zichzelf in op de
                  belangrijkste Ik-kan-zinnen.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => genereerCheckIn?.(actieveDeeltaak.id)}
              >
                Maak zelfanalyse opnieuw
              </button>
            </div>

            <label className="form-label">
              Extra context voor de zelfanalyse
              <textarea
                className="tekstveld-groot"
                value={actieveDeeltaak.extraCheckInContext || ""}
                placeholder="Bijvoorbeeld: Bij Engels wil ik dat leerlingen eenvoudige zinnen oefenen om bewoners welkom te heten."
                onChange={(e) =>
                  updateDeeltaak(actieveDeeltaak.id, {
                    extraCheckInContext: e.target.value,
                  })
                }
              />
            </label>

            <div className="checkin-tabel-wrapper">
              <table className="checkin-leerlingtabel">
                <thead>
                  <tr>
                  <th>Wat kan ik al?</th>
                    <th>Nog niet</th>
                    <th>Met hulp</th>
                    <th>Zelfstandig</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {safeArray(actieveDeeltaak.checkIn?.items).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <textarea
                          className="ikkan-tekstveld"
                          value={item.tekst || ""}
                          onChange={(e) =>
                            updateIkKanItem?.(actieveDeeltaak.id, item.id, {
                              tekst: e.target.value,
                            })
                          }
                        />
                      </td>

                      <td>○</td>
                      <td>○</td>
                      <td>○</td>

                      <td>
                        <button
                          type="button"
                          className="verwijder-compact"
                          onClick={() =>
                            verwijderIkKanItem?.(actieveDeeltaak.id, item.id)
                          }
                          title="Ik-kan-zin verwijderen"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => voegIkKanItemToe?.(actieveDeeltaak.id)}
              >
                + Ik-kan-zin toevoegen
              </button>
            </div>
          </div>
        </div>
      )}

      {actiefOntwerpOnderdeel === "checkin" && (
        <div className="deeltaak-ontwerp-paneel">
          <div className="checkin-deeltaak-blok">
            <div className="checkin-header">
              <div>
              <h3>Kennischeck</h3>
                <p>
                  Controleer voorkennis met enkele korte vragen voordat
                  leerlingen aan de deeltaak beginnen.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => genereerStartcheck?.(actieveDeeltaak.id)}
              >✦ Maak kennischeck opnieuw
              </button>
            </div>

            <div className="vragenlijst">
              {safeArray(actieveDeeltaak.checkIn?.startcheck).map(
                (vraag, index) => (
                  <div key={vraag.id || index} className="vraagkaart compact">
                    <div className="vraagkaart-header">
                      <strong>Vraag {index + 1}</strong>

                      <button
                        type="button"
                        className="verwijder-compact"
                        onClick={() =>
                          verwijderStartcheckVraag?.(
                            actieveDeeltaak.id,
                            vraag.id
                          )
                        }
                      >
                        ×
                      </button>
                    </div>

                    <label className="form-label">
                    <textarea
  className="tekstveld-klein"
  value={vraag.vraag || ""}
  onChange={(e) =>
    updateStartcheckVraag?.(
      actieveDeeltaak.id,
      vraag.id,
      {
        vraag: e.target.value,
      }
    )
  }
/>
</label>

                    <label className="form-label">
                      Antwoordmodel voor docent
                      <textarea
                        className="tekstveld-klein"
                        value={vraag.antwoordmodel || ""}
                        onChange={(e) =>
                          updateStartcheckVraag?.(
                            actieveDeeltaak.id,
                            vraag.id,
                            {
                              antwoordmodel: e.target.value,
                            }
                          )
                        }
                      />
                    </label>
                  </div>
                )
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => voegStartcheckVraagToe?.(actieveDeeltaak.id)}
              >
                + Vraag toevoegen
              </button>
            </div>
          </div>
        </div>
      )}

      {actiefOntwerpOnderdeel === "route" && (
        <div className="deeltaak-ontwerp-paneel">
          <div className="checkin-deeltaak-blok">
            <h3>Mijn route</h3>

            <p className="matchtekst">
              Beschrijf wat leerlingen doen bij extra hulp, de basisroute of
              uitdaging.
            </p>

            <label className="form-label">
              Extra hulp
              <textarea
                className="tekstveld-groot"
                value={actieveDeeltaak.checkIn?.route?.extraHulp || ""}
                onChange={(e) =>
                  updateRoute?.(actieveDeeltaak.id, "extraHulp", e.target.value)
                }
              />
            </label>

            <label className="form-label">
              Basisroute
              <textarea
                className="tekstveld-groot"
                value={actieveDeeltaak.checkIn?.route?.basis || ""}
                onChange={(e) =>
                  updateRoute?.(actieveDeeltaak.id, "basis", e.target.value)
                }
              />
            </label>

            <label className="form-label">
              Uitdaging
              <textarea
                className="tekstveld-groot"
                value={actieveDeeltaak.checkIn?.route?.uitdaging || ""}
                onChange={(e) =>
                  updateRoute?.(actieveDeeltaak.id, "uitdaging", e.target.value)
                }
              />
            </label>
          </div>
        </div>
      )}

      {actiefOntwerpOnderdeel === "oefeningen" && (
        <div className="deeltaak-ontwerp-paneel">
          <div className="checkin-deeltaak-blok">
            <div className="checkin-header">
              <div>
                <h3 className="sectie-titel-met-icoon">
                  <img
                    src={flaskIcon}
                    alt=""
                    style={{
                      width: "20px",
                      height: "20px",
                      maxWidth: "20px",
                      maxHeight: "20px",
                      objectFit: "contain",
                      flexShrink: 0,
                    }}
                  />
                  Oefeningen
                </h3>

                <p>
                  Ontwerp oefeningen met kennis, opdracht, praktijktoepassing en
                  bewijs.
                </p>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => maakOefening(actieveDeeltaak.id)}
              >
                ✦ Maak oefenvoorstel
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => voegOefeningToe(actieveDeeltaak.id)}
              >
                + Lege oefening
              </button>
            </div>
          </div>

          {safeArray(actieveDeeltaak.oefeningen).map((oefening) => (
            <div
              key={oefening.id}
              className="summary-box oefening-kaart-editor"
            >
              <div
                className="oefening-toggle-regel"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "0.9rem",
                  marginTop: "0.75rem",
                }}
              >
                <button
                  type="button"
                  className="oefening-toggle"
                  style={{
                    all: "unset",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    color: "#111827",
                    fontSize: "1rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    setOpenOefeningId(
                      openOefeningId === oefening.id ? null : oefening.id
                    )
                  }
                >
                  {openOefeningId === oefening.id ? "▼" : "▶"}{" "}
                  {oefening.titel || "Nieuwe oefening"}
                </button>

                <button
                  type="button"
                  className="oefening-verwijder"
                  style={{
                    all: "unset",
                    color: "#6b7280",
                    fontSize: "0.8rem",
                    fontWeight: 400,
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    verwijderOefening(actieveDeeltaak.id, oefening.id)
                  }
                  title="Oefening verwijderen"
                >
                  verwijderen
                </button>
              </div>

              {openOefeningId === oefening.id && (
                <>
                  <label className="oefening-veld">
                    Titel
                    <input
                      type="text"
                      value={oefening.titel || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          titel: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                    <img src={targetIcon} alt="" />
                      <span>Dit ga ik leren</span>
                    </div>

                    <textarea
                      value={oefening.ditGaIkLeren || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          ditGaIkLeren: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                      <img src={diceIcon} alt="" />
                      <span>Werkvorm</span>
                    </div>

                    <select
                      value={oefening.werkvorm || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          werkvorm: e.target.value,
                        })
                      }
                    >
                      <option value="">Kies werkvorm...</option>

                      {werkvormen.map((werkvorm) => (
                        <option key={werkvorm} value={werkvorm}>
                          {werkvorm}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                      <img src={bookIcon} alt="" />
                      <span>Wat moet ik weten?</span>
                    </div>

                    <textarea
                      value={oefening.watMoetIkWeten || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          watMoetIkWeten: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                      <img src={todoIcon} alt="" />
                      <span>Wat ga ik doen?</span>
                    </div>

                    <textarea
                      value={oefening.opdracht || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          opdracht: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                      <img src={locationIcon} alt="" />
                      <span>Waar gebruik ik dit voor?</span>
                    </div>

                    <textarea
                      value={oefening.waarGebruikIkDitVoor || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          waarGebruikIkDitVoor: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                    <img src={taskChecklistIcon} alt="" />
<span>Dit bewijs ik</span>
                    </div>

                    <textarea
                      value={oefening.bewijs || ""}
                      onChange={(e) =>
                        updateOefening(actieveDeeltaak.id, oefening.id, {
                          bewijs: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="oefening-veld">
                    <div className="oefening-label">
                      <img src={paperclipIcon} alt="" />
                      <span>Werkmateriaal</span>
                    </div>

                    <p className="matchtekst">
                      In stap 7 helpt LeertaakLab bij het ontwerpen van passend
                      werkmateriaal voor deze oefening.
                    </p>
                  </label>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}