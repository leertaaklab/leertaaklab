import React from "react";
import { bepaalClusters } from "../helpers/koppelDoelClusters";
import "./Stap4Handelingsclusters.css";
function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function doelCode(doel = {}) {
  return doel.kerndoel || doel.code || doel.id || doel.key || "Geen code";
}

function doelTekst(doel = {}) {
  return (
    doel.officieelDoel ||
    doel.beschrijving ||
    doel.doel ||
    "Geen officiële doeltekst gevonden"
  );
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

function maakLeerlingtaal(tekst = "") {
  if (!tekst) return "Ik kan dit uitleggen of toepassen.";

  return tekst
    .replace(/^De leerling kan/i, "Ik kan")
    .replace(/^De kandidaat kan/i, "Ik kan")
    .replace(/^Leerlingen kunnen/i, "Ik kan")
    .replace(/^De leerling leert/i, "Ik leer")
    .replace(/^De kandidaat/i, "Ik")
    .trim();
}

function leerlingtaalVanDoel(doel = {}) {
  return (
    doel.leerlingtaal ||
    doel.leerlingDoel ||
    maakLeerlingtaal(doelTekst(doel))
  );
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
const standaardClusters = [
  "Onderzoeken & analyseren",
  "Adviseren, informeren & presenteren",
  "Organiseren & samenwerken",
  "Ontwerpen, maken & uitvoeren",
  "Zorgen & begeleiden",
  "Reflecteren & verbeteren",
  "Burgerschap & samenleving",
  "Duurzaamheid & leefomgeving",
  "Digitaal handelen & media",
];

const clusterBeschrijvingen = {
  "Onderzoeken & analyseren":
    "Leerlingen verzamelen informatie, onderzoeken bronnen, observeren, vergelijken en trekken conclusies.",

  "Adviseren, informeren & presenteren":
    "Leerlingen geven informatie, voeren gesprekken, adviseren, presenteren of rapporteren aan anderen.",

  "Organiseren & samenwerken":
    "Leerlingen plannen, stemmen af, verdelen taken en werken samen aan een activiteit, product of resultaat.",

  "Ontwerpen, maken & uitvoeren":
    "Leerlingen ontwerpen, maken, voeren uit, richten in of realiseren een product, activiteit of oplossing.",

  "Zorgen & begeleiden":
    "Leerlingen ondersteunen, begeleiden, verzorgen of helpen anderen op een veilige en passende manier.",

  "Reflecteren & verbeteren":
    "Leerlingen kijken terug op proces en product, gebruiken feedback en benoemen verbeterpunten.",

  "Burgerschap & samenleving":
    "Leerlingen handelen respectvol, verantwoordelijk en betrokken in relatie tot anderen en de samenleving.",

  "Duurzaamheid & leefomgeving":
    "Leerlingen maken keuzes met aandacht voor duurzaamheid, natuur, milieu, gezondheid en leefomgeving.",

  "Digitaal handelen & media":
    "Leerlingen gebruiken digitale middelen, media en technologie doelgericht, veilig en verantwoord.",
};

function groepeerClusters(doelen = []) {
  return safeArray(doelen).reduce((groepen, doel) => {
    const cluster = safeArray(doel.doelClusters)[0] || "Nog niet geclusterd";

    if (!groepen[cluster]) groepen[cluster] = [];
    groepen[cluster].push(doel);

    return groepen;
  }, {});
}

function groepeerPerBron(doelen = []) {
  return safeArray(doelen).reduce((groepen, doel) => {
    const bron = bronNaam(doel);

    if (!groepen[bron]) groepen[bron] = [];
    groepen[bron].push(doel);

    return groepen;
  }, {});
}

function uniekeBronnen(doelen = []) {
  return [...new Set(safeArray(doelen).map(bronNaam))];
}

function ContextRegel({ label, waarden }) {
  const lijst = safeArray(waarden).filter(Boolean);
  if (!lijst.length) return null;

  return (
    <div className="context-regel">
      <div className="context-label">{label}</div>
      <div className="context-waarde">{lijst.join(", ")}</div>
    </div>
  );
}

export default function Stap4Leerroute({
  basisgegevens,
  geselecteerdeDoelen,
  setGeselecteerdeDoelen,
}) {
  const doelen = safeArray(geselecteerdeDoelen);
  const clusters = groepeerClusters(doelen);
  const clusterNamen = Object.keys(clusters);

  const bestaandeClusterNamen = clusterNamen.filter(
    (naam) => naam !== "Nog niet geclusterd"
  );

  const clusterOpties = [
    "Nog niet geclusterd",
    ...new Set([...standaardClusters, ...bestaandeClusterNamen]),
    "Eigen cluster...",
  ];

  const [eigenDoel, setEigenDoel] = React.useState({
    officieelDoel: "",
    leerlingtaal: "",
    vak: "Eigen leerdoel",
    doelClusters: ["Nog niet geclusterd"],
  });

  function updateDoel(doel, updates) {
    const id = doelId(doel);

    setGeselecteerdeDoelen((vorigeDoelen) =>
      safeArray(vorigeDoelen).map((item) =>
        doelId(item) === id ? { ...item, ...updates } : item
      )
    );
  }

  function updateLeerlingtaal(doel, waarde) {
    updateDoel(doel, { leerlingtaal: waarde });
  }

  function wijzigCluster(doel, waarde) {
    if (waarde === "Eigen cluster...") {
      const naam = window.prompt("Naam van het nieuwe cluster:");
      if (!naam || !naam.trim()) return;

      updateDoel(doel, { doelClusters: [naam.trim()] });
      return;
    }

    updateDoel(doel, { doelClusters: [waarde] });
  }
  function herclusterAlleDoelen() {
    setGeselecteerdeDoelen((vorigeDoelen) =>
      safeArray(vorigeDoelen).map((doel) => {
        const clusters = bepaalClusters(doel);
  
        return {
          ...doel,
          cluster: clusters[0],
          doelClusters: clusters,
        };
      })
    );
  }
  function verwijderDoel(doel) {
    const id = doelId(doel);

    setGeselecteerdeDoelen((vorigeDoelen) =>
      safeArray(vorigeDoelen).filter((item) => doelId(item) !== id)
    );
  }

  function voegEigenLeerdoelToe() {
    if (!eigenDoel.officieelDoel.trim() && !eigenDoel.leerlingtaal.trim()) {
      return;
    }

    const nieuwDoel = {
      id: `eigen-${Date.now()}`,
      code: "EIGEN",
      vak: eigenDoel.vak || "Eigen leerdoel",
      officieelDoel:
        eigenDoel.officieelDoel || eigenDoel.leerlingtaal || "Eigen leerdoel",
      leerlingtaal:
        eigenDoel.leerlingtaal ||
        maakLeerlingtaal(eigenDoel.officieelDoel),
      doelClusters: eigenDoel.doelClusters,
      eigenDoel: true,
    };

    setGeselecteerdeDoelen((vorigeDoelen) => [
      ...safeArray(vorigeDoelen),
      nieuwDoel,
    ]);

    setEigenDoel({
      officieelDoel: "",
      leerlingtaal: "",
      vak: "Eigen leerdoel",
      doelClusters: ["Nog niet geclusterd"],
    });
  }

  return (
    <div className="form-block stap4">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/master-plan.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />
  
          <h2 className="stap-titel">Handelingsclusters</h2>
        </div>
  
        <p className="step-intro">
          Controleer hoe de gekozen leerdoelen zijn geordend in handelingsclusters.
          Je kunt de leerlingtaal aanpassen, doelen verplaatsen en bepalen welke
          clusters je meeneemt naar de volgende stap.
        </p>
      </header>

      <section className="summary-box onderwijscontext-kaart">
        <h3>Ontwerp tot nu toe</h3>

        <ContextRegel label="Vakken" waarden={basisgegevens?.vakken} />
<ContextRegel label="Profielen" waarden={basisgegevens?.profielen} />
<ContextRegel label="Modules" waarden={basisgegevens?.profielmodules} />

<ContextRegel
  label="Vraagstuk"
  waarden={basisgegevens?.vraagstuk ? [basisgegevens.vraagstuk] : []}
/>

<ContextRegel label="Doelgroep" waarden={basisgegevens?.doelgroepen} />

<ContextRegel
  label="Praktijkcontext"
  waarden={basisgegevens?.praktijkcontexten}
/>

<ContextRegel
  label="Leeractiviteiten"
  waarden={basisgegevens?.leeractiviteiten}
/>

<ContextRegel label="Eindproduct" waarden={basisgegevens?.eindproducten} />

<ContextRegel
  label="Leerdoelen"
  waarden={[
    `${doelen.length} leerdoelen geselecteerd`,
    `${clusterNamen.length} handelingsclusters zichtbaar`,
  ]}
/>
      </section>

      <section className="summary-box keuze-blok">
  <button type="button" className="keuze-toggle open">
    Handelingsclusters controleren
  </button>

  <div className="keuze-samenvatting">
    {doelen.length === 0 ? (
      <p>
        Er zijn nog geen leerdoelen geselecteerd. Ga terug naar stap 3 en
        kies eerst leerdoelen.
      </p>
    ) : (
      <>
        <p className="matchtekst">
          Open een cluster om doelen te bekijken. Je kunt de leerlingtaal
          aanpassen en doelen naar een ander cluster verplaatsen.
        </p>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={herclusterAlleDoelen}
        >
          Clusters opnieuw indelen
        </button>

        <div className="cluster-overzicht">
          {Object.entries(clusters).map(([clusterNaam, clusterDoelen]) => (
            <details
              key={clusterNaam}
              className="cluster-rij"
              open={clusterNaam === "Nog niet geclusterd"}
            >
              <summary className="cluster-summary">
                <div className="cluster-summary-links">
                  <img
                    src={clusterIconen[clusterNaam] || "/icons/master-plan.svg"}
                    alt=""
                    className="cluster-icoon"
                    aria-hidden="true"
                  />

                  <div className="cluster-titelblok">
                    <span className="cluster-naam">{clusterNaam}</span>
                    <span className="cluster-vakken">
                      {uniekeBronnen(clusterDoelen).join(" · ")}
                    </span>
                  </div>
                </div>

                <div className="cluster-summary-rechts">
                  <span className="cluster-aantal">
                    {clusterDoelen.length} doel
                    {clusterDoelen.length === 1 ? "" : "en"}
                  </span>

                  <span className="cluster-status">
                    {clusterNaam === "Nog niet geclusterd"
                      ? "actie nodig"
                      : "klaar"}
                  </span>
                </div>
              </summary>

              <div className="cluster-detail">
                <p className="matchtekst">
                  {clusterBeschrijvingen[clusterNaam] ||
                    "Controleer of deze doelen samen richting geven aan een logische deeltaak."}
                </p>

                <div className="cluster-doelen">
                  {clusterDoelen.map((doel) => (
                    <div key={doelId(doel)} className="cluster-doelkaart">
                      <div className="cluster-meta">
                        <strong>{bronNaam(doel)}</strong>
                        <span className="cluster-code">{doelCode(doel)}</span>
                      </div>

                      <div className="cluster-tekst">
                        <p>{doelTekst(doel)}</p>

                        <label className="form-label">
                          Leerlingtaal
                          <input
                            className="form-input"
                            value={leerlingtaalVanDoel(doel)}
                            onChange={(e) =>
                              updateLeerlingtaal(doel, e.target.value)
                            }
                          />
                        </label>

                        <label className="form-label">
                          Handelingscluster
                          <select
                            className="form-input"
                            value={
                              safeArray(doel.doelClusters)[0] ||
                              "Nog niet geclusterd"
                            }
                            onChange={(e) =>
                              wijzigCluster(doel, e.target.value)
                            }
                          >
                            {clusterOpties.map((optie) => (
                              <option key={optie} value={optie}>
                                {optie}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="form-actions">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => verwijderDoel(doel)}
                          >
                            Verwijderen
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </div>
      </>
    )}
  </div>
</section>

<details className="summary-box keuze-blok eigen-leerdoel-details">
  <summary className="keuze-toggle">
    Eigen leerdoel toevoegen
  </summary>

  <div className="keuze-samenvatting">
    <p className="matchtekst">
      Voeg alleen een eigen leerdoel toe als er iets belangrijks ontbreekt
      in de officiële doelen.
    </p>

    <label className="form-label">
      Officieel / docentdoel
      <textarea
        className="tekstveld-groot"
        value={eigenDoel.officieelDoel}
        onChange={(e) =>
          setEigenDoel({ ...eigenDoel, officieelDoel: e.target.value })
        }
        placeholder="Bijvoorbeeld: De leerling kan respectvol contact maken met bewoners."
      />
    </label>

    <label className="form-label">
      Leerlingtaal
      <input
        className="form-input"
        value={eigenDoel.leerlingtaal}
        onChange={(e) =>
          setEigenDoel({ ...eigenDoel, leerlingtaal: e.target.value })
        }
        placeholder="Bijvoorbeeld: Ik kan vriendelijk contact maken met een bewoner."
      />
    </label>

    <label className="form-label">
      Cluster
      <select
        className="form-input"
        value={safeArray(eigenDoel.doelClusters)[0]}
        onChange={(e) =>
          setEigenDoel({
            ...eigenDoel,
            doelClusters: [e.target.value],
          })
        }
      >
        {clusterOpties
          .filter((optie) => optie !== "Eigen cluster...")
          .map((optie) => (
            <option key={optie} value={optie}>
              {optie}
            </option>
          ))}
      </select>
    </label>

    <button
      type="button"
      className="btn btn-primary"
      onClick={voegEigenLeerdoelToe}
    >
      + Eigen leerdoel toevoegen
    </button>
  </div>
</details>


      <section className="summary-box">
  <h3>Stap 4 afgerond</h3>

  <p>
    De leerdoelen zijn gecontroleerd, voorzien van leerlingtaal en
    ondergebracht in logische handelingsclusters.
  </p>

  <p className="matchtekst">
    Leerdoelen:
    <strong> {doelen.length}</strong>
    {" · "}
    Handelingsclusters:
    <strong>
      {" "}
      {
        Object.keys(clusters).filter(
          naam => naam !== "Nog niet geclusterd"
        ).length
      }
    </strong>
  </p>

  <p>
    In stap 5 werk je deze handelingsclusters uit tot concrete
    deeltaken met vakbijdragen, leeractiviteiten,
    hulpbronnen, bewijsvormen en differentiatie.
  </p>
</section>
    </div>
  );
}