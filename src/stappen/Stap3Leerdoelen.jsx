import React from "react";
import { koppelDoelClusters } from "../helpers/koppelDoelClusters";
import "./Stap3Leerdoelen.css";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function safeObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

function doelId(doel = {}) {
  return [
    doel.bron,
    doel.vak,
    doel.leergebied,
    doel.profiel,
    doel.profielmodule,
    doel.module,
    doel.kerndoel,
    doel.code,
    doel.id,
    doel.key,
    doel.officieelDoel,
  ]
    .filter(Boolean)
    .join("::");
}

function doelCode(doel = {}) {
  return doel.kerndoel || doel.code || doel.id || doel.key || "Geen code";
}

function doelTitel(doel = {}) {
  return doel.domein || doel.taak || doel.deeltaak || doel.titel || "Leerdoel";
}

function doelTekst(doel = {}) {
  return (
    doel.officieelDoel ||
    doel.beschrijving ||
    doel.doel ||
    "Geen officiële doeltekst gevonden"
  );
}

function bronNaam(doel = {}) {
  return (
    doel.profielmodule ||
    doel.module ||
    doel.vak ||
    doel.leergebied ||
    doel.profiel ||
    doel.bron ||
    "Algemeen"
  );
}

function matchTekst(doel = {}) {
  return [
    doel.vak,
    doel.leergebied,
    doel.profiel,
    doel.profielmodule,
    doel.module,
    doel.domein,
    doel.taak,
    doel.deeltaak,
    doel.officieelDoel,
    doel.beschrijving,
    ...safeArray(doel.matches),
    ...safeArray(doel.doelClusters),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

const activiteitWoorden = {
  Onderzoeken: ["onderzoek", "informatie", "bron", "vragen", "gegevens"],
  Observeren: ["observeren", "waarnemen", "signaleren", "herkennen"],
  Interviewen: ["interview", "gesprek", "vragen", "doorvragen"],
  Analyseren: ["analyse", "verband", "verklaren", "onderbouwen"],
  Ontwerpen: ["ontwerp", "ontwerpen", "plan", "programma van eisen"],
  Maken: ["maken", "product", "realiseren", "vormgeven"],
  Uitvoeren: ["uitvoeren", "handelen", "toepassen", "praktijk"],
  Organiseren: ["organiseren", "planning", "afstemmen", "voorbereiden"],
  Samenwerken: ["samenwerken", "overleggen", "groep", "taken"],
  Presenteren: ["presenteren", "presentatie", "publiek", "toelichten"],
  Informeren: ["informeren", "informatie geven", "uitleg", "voorlichting"],
  Adviseren: ["advies", "adviseren", "keuze", "onderbouwen"],
  Begeleiden: ["begeleiden", "ondersteunen", "helpen", "afstemmen"],
  Verzorgen: ["verzorgen", "zorg", "veilig", "hygiënisch"],
  Verkopen: ["verkopen", "klant", "promotie", "presenteren"],
  Evalueren: ["evalueren", "beoordelen", "verbeteren", "kwaliteit"],
  Reflecteren: ["reflecteren", "terugkijken", "leerdoelen", "eigen handelen"],
  Oefenen: ["oefenen", "vaardigheid", "routine", "herhalen"],
};

const analyseZinnen = {
  Onderzoeken: "informatie verzamelen en verwerken",
  Observeren: "de praktijk observeren en signalen herkennen",
  Interviewen: "gesprekken voeren en informatie ophalen",
  Analyseren: "verbanden leggen en keuzes onderbouwen",
  Ontwerpen: "ideeën uitwerken tot een passend ontwerp",
  Maken: "een concreet product maken",
  Uitvoeren: "handelen in een realistische praktijkcontext",
  Organiseren: "plannen, afstemmen en uitvoeren",
  Samenwerken: "overleggen en samen tot resultaat komen",
  Presenteren: "bevindingen delen met een publiek",
  Informeren: "kennis begrijpelijk overbrengen aan anderen",
  Adviseren: "een onderbouwd advies geven",
  Begeleiden: "afstemmen op de ander en ondersteuning bieden",
  Verzorgen: "zorgvuldig en veilig handelen",
  Verkopen: "klantgericht communiceren en presenteren",
  Evalueren: "proces en product beoordelen",
  Reflecteren: "leren van eigen handelen",
  Oefenen: "gericht oefenen met kennis en vaardigheden",
};

const clusterBeschrijvingen = {
  "Onderzoeken & analyseren":
    "Leerlingen verzamelen informatie, onderzoeken bronnen en trekken conclusies.",

  "Adviseren, informeren & presenteren":
    "Leerlingen verwerken informatie, geven uitleg, adviseren of presenteren hun bevindingen aan anderen.",

  "Organiseren & samenwerken":
    "Leerlingen plannen, stemmen af en werken samen aan een resultaat.",

  "Ontwerpen, maken & uitvoeren":
    "Leerlingen bedenken oplossingen, maken een product of voeren een taak uit in de praktijk.",

  "Zorgen & begeleiden":
    "Leerlingen herkennen behoeften van anderen en bieden passende ondersteuning.",

  "Reflecteren & verbeteren":
    "Leerlingen kijken terug op proces en product en benoemen verbeterpunten.",

  "Burgerschap & samenleving":
    "Leerlingen denken na over zichzelf, de ander en hun rol in de samenleving.",

  "Duurzaamheid & leefomgeving":
    "Leerlingen maken keuzes met aandacht voor natuur, omgeving, gezondheid en duurzaamheid.",

  "Digitaal handelen & media":
    "Leerlingen gebruiken digitale middelen, media en informatie bewust en doelgericht.",
};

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

function scoreDoel(doel, basisgegevens = {}) {
  const tekst = matchTekst(doel);
  let score = doel.relevantieScore || 0;

  safeArray(basisgegevens.leeractiviteiten).forEach((activiteit) => {
    safeArray(activiteitWoorden[activiteit]).forEach((woord) => {
      if (tekst.includes(woord.toLowerCase())) {
        score += 4;
      }
    });

    if (safeArray(doel.matches).includes(activiteit)) {
      score += 8;
    }

    if (safeArray(doel.doelClusters).includes(activiteit)) {
      score += 8;
    }
  });

  safeArray(basisgegevens.praktijkcontexten).forEach((context) => {
    if (tekst.includes(String(context).toLowerCase())) {
      score += 3;
    }
  });

  safeArray(basisgegevens.eindproducten).forEach((product) => {
    if (tekst.includes(String(product).toLowerCase())) {
      score += 3;
    }
  });

  return score;
}

function sorteerDoelen(doelen, basisgegevens) {
  return [...safeArray(doelen)].sort(
    (a, b) => scoreDoel(b, basisgegevens) - scoreDoel(a, basisgegevens)
  );
}

function verdeelDoelen(doelen, basisgegevens) {
  const gesorteerd = sorteerDoelen(doelen, basisgegevens);

  return {
    sterk: gesorteerd.slice(0, 3),
    passend: gesorteerd.slice(3, 10),
    overige: gesorteerd.slice(10),
  };
}

function pastDoelBijOnderdeel(doel = {}, onderdeel = "") {
  const velden = [
    doel.vak,
    doel.leergebied,
    doel.profiel,
    doel.profielmodule,
    doel.module,
    doel.bron,
    ...safeArray(doel.matches),
  ];

  return velden.filter(Boolean).some((waarde) => waarde === onderdeel);
}

function doelenVoorOnderdeel(groepen, onderdeel) {
  return Object.values(groepen)
    .flat()
    .filter((doel) => pastDoelBijOnderdeel(doel, onderdeel));
}

function groepeerPerBron(doelen = []) {
  return safeArray(doelen).reduce((groepen, doel) => {
    const bron = bronNaam(doel);

    if (!groepen[bron]) {
      groepen[bron] = [];
    }

    groepen[bron].push(doel);
    return groepen;
  }, {});
}

function groepeerGeselecteerdeDoelen(doelen = []) {
  return safeArray(doelen).reduce((groepen, doel) => {
    const clusters = safeArray(doel.doelClusters);
    const namen = clusters.length ? clusters : ["Nog niet geclusterd"];

    namen.forEach((naam) => {
      if (!groepen[naam]) {
        groepen[naam] = [];
      }

      groepen[naam].push(doel);
    });

    return groepen;
  }, {});
}

function uniekeBronnen(doelen = []) {
  return [...new Set(safeArray(doelen).map(bronNaam))];
}

function ContextRegel({ label, waarden }) {
  const lijst = safeArray(waarden).filter(Boolean);

  if (!lijst.length) {
    return null;
  }

  return (
    <div className="context-regel">
      <div className="context-label">{label}</div>
      <div className="context-waarde">{lijst.join(", ")}</div>
    </div>
  );
}

function DoelKaart({ doel, niveau, checked, onToggle }) {
  const label =
    niveau === "sterk"
      ? "Sterk aanbevolen"
      : niveau === "passend"
      ? "Passend"
      : "Overig";

  return (
    <div className={`doelkaart rustig doelkaart-${niveau}`}>
      <label className="doelkaart-kop">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => onToggle(doel)}
        />

        <div className="doelkaart-inhoud">
          <div className="doelkaart-meta">
            <span className={`badge ${niveau}`}>{label}</span>
            <span className="doel-code">{doelCode(doel)}</span>
          </div>

          <div className="doel-titel">{doelTitel(doel)}</div>
          <div className="doel-tekst-kort">{doelTekst(doel)}</div>
        </div>
      </label>
    </div>
  );
}

function DoelSectie({ titel, doelen, niveau, isGeselecteerd, toggleDoel }) {
  if (!safeArray(doelen).length) {
    return null;
  }

  return (
    <details className="doel-sectie" open={niveau === "sterk"}>
      <summary>
        {titel} ({doelen.length})
      </summary>

      {doelen.map((doel) => (
        <DoelKaart
          key={doelId(doel)}
          doel={doel}
          niveau={niveau}
          checked={isGeselecteerd(doel)}
          onToggle={toggleDoel}
        />
      ))}
    </details>
  );
}

function OnderdeelKaart({
  type,
  naam,
  doelen,
  basisgegevens,
  isGeselecteerd,
  toggleDoel,
}) {
  const { sterk, passend, overige } = verdeelDoelen(doelen, basisgegevens);

  return (
    <details className="vakgroep-blok">
      <summary className="vakgroep-header">
        <div>
          <strong>{naam}</strong>
          <div className="vakgroep-info">{type} uit stap 1</div>
        </div>

        <span className="vakgroep-teller">
          {safeArray(doelen).length} doelen
        </span>
      </summary>

      <div className="keuze-samenvatting">
        {sterk.length > 0 ? (
          <>
            <p className="matchtekst">
              Dit onderdeel draagt in deze leertaak vooral bij aan:
            </p>

            <div className="bijdragen-lijst">
              {sterk.map((doel) => (
                <div key={doelId(doel)} className="bijdrage-regel">
                  • {doelTekst(doel)}{" "}
                  <span className="bijdrage-code">({doelCode(doel)})</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="matchtekst">
            Er zijn nog geen passende doelen gevonden voor dit onderdeel.
          </p>
        )}

        <details className="doel-sectie">
          <summary>Leerdoelen bekijken en kiezen</summary>

          <DoelSectie
            titel="Sterk aanbevolen"
            doelen={sterk}
            niveau="sterk"
            isGeselecteerd={isGeselecteerd}
            toggleDoel={toggleDoel}
          />

          <DoelSectie
            titel="Andere passende leerdoelen"
            doelen={passend}
            niveau="passend"
            isGeselecteerd={isGeselecteerd}
            toggleDoel={toggleDoel}
          />

          <DoelSectie
            titel="Overige leerdoelen"
            doelen={overige}
            niveau="overig"
            isGeselecteerd={isGeselecteerd}
            toggleDoel={toggleDoel}
          />
        </details>
      </div>
    </details>
  );
}

function GeselecteerdeLeerdoelen({ doelen, onVerwijder }) {
  if (!safeArray(doelen).length) {
    return <p>Nog geen leerdoelen gekozen.</p>;
  }

  const groepen = groepeerPerBron(doelen);

  return (
    <>
      {Object.entries(groepen).map(([bron, bronDoelen]) => (
        <details key={bron} className="doel-sectie">
          <summary>
            {bron} ({bronDoelen.length})
          </summary>

          <div className="cluster-doelen">
            {bronDoelen.map((doel) => (
              <div key={doelId(doel)} className="cluster-doelkaart">
                <div className="cluster-meta">
                  <strong>{doelCode(doel)}</strong>

                  <button
                    type="button"
                    className="verwijder-knop"
                    onClick={() => onVerwijder(doel)}
                  >
                    ✕
                  </button>
                </div>

                <div className="cluster-tekst">{doelTekst(doel)}</div>
              </div>
            ))}
          </div>
        </details>
      ))}
    </>
  );
}

function Onderwijslogica({ clusters }) {
  const entries = Object.entries(clusters);

  if (!entries.length) {
    return <p>Kies hierboven eerst leerdoelen.</p>;
  }

  return (
    <div className="onderwijslogica-samenvatting">
      {entries.map(([clusterNaam, doelen]) => {
        const bronnen = uniekeBronnen(doelen);
        const icoon = clusterIconen[clusterNaam] || "/icons/master-plan.svg";

        return (
          <div key={clusterNaam} className="logica-regel">
            <img
              src={icoon}
              alt=""
              className="logica-icoon"
              aria-hidden="true"
            />

            <div className="logica-inhoud">
              <div className="logica-kop">
                <strong>{clusterNaam}</strong>

                <span>
                  {doelen.length} doel
                  {doelen.length === 1 ? "" : "en"}
                </span>
              </div>

              <div className="logica-bronnen">
                {bronnen.join(" · ")}
              </div>

              <p>
                {clusterBeschrijvingen[clusterNaam] ||
                  "Deze doelen hangen inhoudelijk samen en geven richting aan de leerlingroute."}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Stap3Leerdoelen({
  basisgegevens,
  relevanteDoelen,
  geselecteerdeDoelen,
  setGeselecteerdeDoelen,
}) {
  const groepen = safeObject(relevanteDoelen);
  const geselecteerd = safeArray(geselecteerdeDoelen);
  const clusters = groepeerGeselecteerdeDoelen(geselecteerd);

  const analyse = [
    ...new Set(
      safeArray(basisgegevens?.leeractiviteiten)
        .map((activiteit) => analyseZinnen[activiteit])
        .filter(Boolean)
    ),
  ];

  const gekozenOnderdelen = [
    ...safeArray(basisgegevens?.vakken).map((naam) => ({
      type: "Vak",
      naam,
    })),
    ...safeArray(basisgegevens?.profielen).map((naam) => ({
      type: "Profiel",
      naam,
    })),
    ...safeArray(basisgegevens?.profielmodules).map((naam) => ({
      type: "Module",
      naam,
    })),
  ];

  function isGeselecteerd(doel) {
    return geselecteerd.some((item) => doelId(item) === doelId(doel));
  }

  function toggleDoel(doel) {
    if (isGeselecteerd(doel)) {
      setGeselecteerdeDoelen(
        geselecteerd.filter((item) => doelId(item) !== doelId(doel))
      );
    } else {
      const doelMetClusters = koppelDoelClusters([doel])[0];

      setGeselecteerdeDoelen([...geselecteerd, doelMetClusters]);
    }
  }

  return (
    <div className="form-block stap3">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/square-crosshair.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />

          <h2 className="stap-titel">Leerdoelen</h2>
        </div>

        <p className="step-intro">
          Kies officiële leerdoelen die passen bij jouw ontwerpkader en
          praktijkcontext. LeertaakLab gebruikt deze doelen later om
          handelingsclusters, bouwstenen en oefeningen voor te stellen.
        </p>
      </header>

      <section className="summary-box onderwijscontext-kaart">
        <h3>Ontwerp tot nu toe</h3>

        <ContextRegel label="Vakken" waarden={basisgegevens?.vakken} />

        <ContextRegel label="Profielen" waarden={basisgegevens?.profielen} />

        <ContextRegel
          label="Modules"
          waarden={basisgegevens?.profielmodules}
        />

        <ContextRegel
          label="Vraagstuk"
          waarden={[basisgegevens?.vraagstuk || "Nog geen vraagstuk ingevuld"]}
        />

        <ContextRegel label="Doelgroep" waarden={basisgegevens?.doelgroepen} />

        <ContextRegel
          label="Praktijkcontext"
          waarden={
            safeArray(basisgegevens?.praktijkcontexten).length
              ? basisgegevens?.praktijkcontexten
              : [basisgegevens?.praktijkcontext]
          }
        />

        <ContextRegel
          label="Leeractiviteiten"
          waarden={basisgegevens?.leeractiviteiten}
        />

        <ContextRegel
          label="Eindproduct"
          waarden={
            safeArray(basisgegevens?.eindproducten).length
              ? basisgegevens?.eindproducten
              : [basisgegevens?.eindproduct]
          }
        />
      </section>

      <section className="summary-box onderwijscontext-kaart">
        <h3>Onderwijsanalyse</h3>

        {analyse.length === 0 ? (
          <p>Kies eerst leeractiviteiten in stap 2.</p>
        ) : (
          <ul>
            {analyse.slice(0, 6).map((zin) => (
              <li key={zin}>{zin}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="summary-box keuze-blok">
        <button type="button" className="keuze-toggle open">
          Jouw gekozen vakken en modules
        </button>

        <div className="keuze-samenvatting">
          {gekozenOnderdelen.length === 0 ? (
            <p>Kies eerst vakken, profielen of modules in stap 1.</p>
          ) : (
            gekozenOnderdelen.map((onderdeel) => (
              <OnderdeelKaart
                key={`${onderdeel.type}-${onderdeel.naam}`}
                type={onderdeel.type}
                naam={onderdeel.naam}
                doelen={doelenVoorOnderdeel(groepen, onderdeel.naam)}
                basisgegevens={basisgegevens}
                isGeselecteerd={isGeselecteerd}
                toggleDoel={toggleDoel}
              />
            ))
          )}
        </div>
      </section>

      <section className="summary-box keuze-blok">
        <button type="button" className="keuze-toggle open">
          Geselecteerde leerdoelen
        </button>

        <div className="keuze-samenvatting">
          <GeselecteerdeLeerdoelen
            doelen={geselecteerd}
            onVerwijder={toggleDoel}
          />
        </div>
      </section>

      <details className="summary-box keuze-blok onderwijslogica-details">
  <summary className="keuze-toggle">
    Onderwijslogica van jouw selectie
  </summary>

  <div className="keuze-samenvatting">
    <Onderwijslogica clusters={clusters} />
  </div>
</details>
    </div>
  );
}