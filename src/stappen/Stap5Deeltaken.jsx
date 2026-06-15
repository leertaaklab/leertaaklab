import React from "react";
import "./Stap5Bouwstenen.css";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function maakId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function doelCode(doel = {}) {
  if (typeof doel === "string") return "Eigen leerdoel";
  return doel.kerndoel || doel.code || doel.id || doel.key || "Geen code";
}

function officieelDoel(doel = {}) {
  if (typeof doel === "string") return doel;

  return (
    doel.officieelDoel ||
    doel.beschrijving ||
    doel.doel ||
    doel.tekst ||
    doel.titel ||
    doel.leerdoel ||
    "Officieel leerdoel"
  );
}

function leerlingtaal(doel = {}) {
  if (typeof doel === "string") return doel;

  return (
    doel.leerlingtaal ||
    doel.leerlingDoel ||
    doel.leerlingTaal ||
    maakLeerlingtaalVoorstel(doel)
  );
}

function vakNaam(doel = {}) {
  if (typeof doel === "string") return "Eigen";

  return (
    doel.vak ||
    doel.leergebied ||
    doel.profielmodule ||
    doel.profiel ||
    "Algemeen"
  );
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

function groepeerClusters(doelen = []) {
  return safeArray(doelen).reduce((groepen, doel) => {
    const clusters = safeArray(doel?.doelClusters);
    const namen = clusters.length ? clusters : ["Nog niet geclusterd"];

    namen.forEach((naam) => {
      if (!groepen[naam]) groepen[naam] = [];
      groepen[naam].push(doel);
    });

    return groepen;
  }, {});
}

function groepeerOpVak(doelen = []) {
  return safeArray(doelen).reduce((groepen, doel) => {
    const vak = vakNaam(doel);
    if (!groepen[vak]) groepen[vak] = [];
    groepen[vak].push(doel);
    return groepen;
  }, {});
}

function uniekeVakken(doelen = []) {
  return [...new Set(safeArray(doelen).map(vakNaam).filter(Boolean))];
}

function maakLeerlingtaalVoorstel(doel = {}) {
  const tekst = officieelDoel(doel);

  if (tekst.toLowerCase().startsWith("ik kan")) return tekst;

  return `Ik kan ${tekst
    .replace(/^De leerling kan\s+/i, "")
    .replace(/^De leerling leert\s+/i, "")
    .replace(/^De kandidaat kan\s+/i, "")
    .replace(/^De kandidaat\s+/i, "")
    .trim()}`;
}

function bepaalCheckType(doel = {}, clusterNaam = "") {
  const tekst = `${officieelDoel(doel)} ${leerlingtaal(doel)} ${clusterNaam}`.toLowerCase();

  if (/bereken|reken|meet|oppervlakte|percentage|verhouding|schaal|omreken/.test(tekst)) {
    return "Rekencheck";
  }

  if (/ontwerp|maak|ontwikkel|samenstel|creëer|vormgeef/.test(tekst)) {
    return "Ontwerpcheck";
  }

  if (/onderzoek|analyseer|vergelijk|interpreteer|concludeer|gegevens/.test(tekst)) {
    return "Analysecheck";
  }

  if (/klant|cliënt|bewoner|gevoelens|wensen|zorg|begeleid|respect/.test(tekst)) {
    return "Casuscheck";
  }

  if (/voer uit|gebruik|pas toe|handel|demonstreer|praktijk/.test(tekst)) {
    return "Praktijkcheck";
  }

  if (/reflecteer|evalueer|verbeter|terugkijk/.test(tekst)) {
    return "Reflectiecheck";
  }

  if (/benoem|herken|noem|wijs aan/.test(tekst)) {
    return "Kennischeck";
  }

  return "Uitlegcheck";
}

const CHECK_TYPES = [
  "Kennischeck",
  "Uitlegcheck",
  "Rekencheck",
  "Analysecheck",
  "Casuscheck",
  "Praktijkcheck",
  "Ontwerpcheck",
  "Reflectiecheck",
];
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
function verrijkLeerdoel(doel, clusterNaam) {
  if (typeof doel === "string") {
    return {
      id: maakId("eigen-leerdoel"),
      officieelDoel: doel,
      leerlingtaal: doel,
      vak: "Eigen",
      checkType: "Uitlegcheck",
      eigenLeerdoel: true,
    };
  }

  const verrijkt = {
    ...doel,
    officieelDoel: officieelDoel(doel),
    leerlingtaal: leerlingtaal(doel),
  };

  return {
    ...verrijkt,
    checkType: doel.checkType || bepaalCheckType(verrijkt, clusterNaam),
  };
}

function maakClusterOntwerp(clusterNaam, clusterDoelen) {
  const leerdoelen = safeArray(clusterDoelen).map((doel) =>
    verrijkLeerdoel(doel, clusterNaam)
  );

  return {
    id: maakId("cluster"),
    cluster: clusterNaam,
    vakken: uniekeVakken(leerdoelen),
    leerdoelen,
  };
}

function normaliseerNaarClusters(handelingsclusters = [], geselecteerdeDoelen = []) {
  const bestaande = safeArray(handelingsclusters);

  if (
    bestaande.length > 0 &&
    bestaande.some((item) => item.cluster && item.leerdoelen)
  ) {
    return bestaande.map((cluster) => {
      const leerdoelen = safeArray(cluster.leerdoelen).map((doel) =>
        verrijkLeerdoel(doel, cluster.cluster)
      );

      return {
        ...cluster,
        leerdoelen,
        vakken: uniekeVakken(leerdoelen),
      };
    });
  }

  const clusters = groepeerClusters(geselecteerdeDoelen);

  return Object.entries(clusters).map(([clusterNaam, doelen]) =>
    maakClusterOntwerp(clusterNaam, doelen)
  );
}

function maakContextSamenvatting(clusterNaam, basisgegevens) {
  const context = eerstePraktijkcontext(basisgegevens);
  const vraagstuk = basisgegevens?.vraagstuk || "het gekozen vraagstuk";

  return {
    context,
    vraagstuk,
    cluster: clusterNaam,
    uitleg:
      `Binnen dit handelingscluster orden je de vakbijdragen en leerdoelen. Daarna bepaal je hoe leerlingen via een Check-in laten zien wat ze al weten en kunnen.`,
  };
}

function maakCheckInSamenvatting(cluster) {
  const leerdoelen = safeArray(cluster.leerdoelen);
  const types = [...new Set(leerdoelen.map((doel) => doel.checkType).filter(Boolean))];

  if (leerdoelen.length === 0) {
    return "Er zijn nog geen leerdoelen gekoppeld. Voeg eerst leerdoelen toe of maak de handelingsclusters opnieuw.";
  }

  return `De Check-in bij dit handelingscluster bestaat uit een korte zelfinschatting bij ${leerdoelen.length} leerdoel${leerdoelen.length === 1 ? "" : "en"} en een korte startcheck passend bij: ${types.join(", ") || "Uitlegcheck"}.`;
}

function maakRouteSamenvatting(cluster) {
  const leerdoelen = safeArray(cluster.leerdoelen);

  if (leerdoelen.length === 0) {
    return "Er kan nog geen route worden voorgesteld, omdat er nog geen leerdoelen zijn gekoppeld.";
  }

  return "Na de Check-in kiest of krijgt de leerling een route: extra hulp, basis of uitdaging. De concrete oefeningen voor die route worden pas in stap 6 gemaakt.";
}

export default function Stap5Deeltaken({
  basisgegevens,
  geselecteerdeDoelen,
  handelingsclusters,
  setHandelingsclusters,
}) {
  const doelen = safeArray(geselecteerdeDoelen);
  const clusterEntries = Object.entries(groepeerClusters(doelen));
  const clusterOntwerpen = normaliseerNaarClusters(
    handelingsclusters,
    doelen
  );

  function updateClusters(nieuweClusters) {
    setHandelingsclusters(nieuweClusters);
  }

  function genereerClusters() {
    const nieuweClusters = clusterEntries.map(([clusterNaam, clusterDoelen]) =>
      maakClusterOntwerp(clusterNaam, clusterDoelen)
    );

    updateClusters(nieuweClusters);
  }

  function voegEigenClusterToe() {
    updateClusters([
      ...clusterOntwerpen,
      {
        id: maakId("cluster"),
        cluster: "Eigen handelingscluster",
        vakken: [],
        leerdoelen: [],
      },
    ]);
  }

  function verwijderCluster(clusterId) {
    updateClusters(clusterOntwerpen.filter((cluster) => cluster.id !== clusterId));
  }

  function updateClusterNaam(clusterId, nieuweNaam) {
    updateClusters(
      clusterOntwerpen.map((cluster) =>
        cluster.id === clusterId
          ? {
              ...cluster,
              cluster: nieuweNaam,
              leerdoelen: safeArray(cluster.leerdoelen).map((doel) => ({
                ...doel,
                checkType: doel.checkType || bepaalCheckType(doel, nieuweNaam),
              })),
            }
          : cluster
      )
    );
  }

  function updateLeerdoel(clusterId, leerdoelIndex, updates) {
    updateClusters(
      clusterOntwerpen.map((cluster) => {
        if (cluster.id !== clusterId) return cluster;

        const nieuweLeerdoelen = safeArray(cluster.leerdoelen).map((doel, index) =>
          index === leerdoelIndex ? { ...doel, ...updates } : doel
        );

        return {
          ...cluster,
          leerdoelen: nieuweLeerdoelen,
          vakken: uniekeVakken(nieuweLeerdoelen),
        };
      })
    );
  }

  function voegEigenLeerdoelToe(clusterId) {
    updateClusters(
      clusterOntwerpen.map((cluster) => {
        if (cluster.id !== clusterId) return cluster;

        const nieuwDoel = {
          id: maakId("eigen-leerdoel"),
          vak: "Eigen",
          officieelDoel: "Beschrijf hier het eigen leerdoel.",
          leerlingtaal: "Ik kan ...",
          checkType: "Uitlegcheck",
          eigenLeerdoel: true,
        };

        const nieuweLeerdoelen = [...safeArray(cluster.leerdoelen), nieuwDoel];

        return {
          ...cluster,
          leerdoelen: nieuweLeerdoelen,
          vakken: uniekeVakken(nieuweLeerdoelen),
        };
      })
    );
  }

  function verwijderLeerdoel(clusterId, leerdoelIndex) {
    updateClusters(
      clusterOntwerpen.map((cluster) => {
        if (cluster.id !== clusterId) return cluster;

        const nieuweLeerdoelen = safeArray(cluster.leerdoelen).filter(
          (_, index) => index !== leerdoelIndex
        );

        return {
          ...cluster,
          leerdoelen: nieuweLeerdoelen,
          vakken: uniekeVakken(nieuweLeerdoelen),
        };
      })
    );
  }

  return (
    <div className="form-block stap5">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/layers.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />
  
          <h2 className="stap-titel">Bouwstenen voor leren</h2>
        </div>
  
        <p className="step-intro">
          Controleer per handelingscluster welke vakken en leerdoelen samen de basis
          vormen voor het leren. Je zet de doelen in leerlingtaal en kiest welk type
          Check-in past. De oefeningen worden pas in stap 6 gemaakt.
        </p>
      </header>

      <section className="summary-box onderwijscontext-kaart">
  <h3>Ontwerp tot nu toe</h3>

  <div className="context-regel">
    <div className="context-label">Vakken</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.vakken).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Profielen</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.profielen).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Modules</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.profielmodules).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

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
    <div className="context-label">Leeractiviteiten</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.leeractiviteiten).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Eindproduct</div>
    <div className="context-waarde">
      {safeArray(basisgegevens?.eindproducten).join(", ") || "Nog niet gekozen"}
    </div>
  </div>

  <div className="context-regel">
    <div className="context-label">Bouwstenen</div>
    <div className="context-waarde">
      {clusterEntries.length} handelingscluster
      {clusterEntries.length === 1 ? "" : "s"} beschikbaar
    </div>
  </div>
</section>

      <section className="summary-box keuze-blok">
        <button type="button" className="keuze-toggle open">
          Bouwstenen klaarzetten
        </button>

        <div className="keuze-samenvatting">
          {clusterEntries.length === 0 ? (
            <p>
              Er zijn nog geen leerdoelen gekozen. Ga terug naar stap 3 en 4 om
              leerdoelen te selecteren en te clusteren.
            </p>
          ) : (
            <>
              <p className="matchtekst">
                LeertaakLab zet per handelingscluster de leerdoelen klaar. Jij
                controleert de vakbijdragen, leerlingtaal en het check-type.
              </p>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={genereerClusters}
                >
                  ✦ Maak bouwstenen
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={voegEigenClusterToe}
                >
                  + Eigen handelingscluster toevoegen
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {clusterOntwerpen.length === 0 ? (
        <section className="summary-box">
          <p>
            Er staan nog geen bouwstenen klaar. Maak eerst een proefopzet vanuit
            de gekozen leerdoelen.
          </p>
        </section>
      ) : (
        <section
  id="stap5-bouwstenen-controleren"
  className="summary-box keuze-blok"
>
  <button
    type="button"
    className="keuze-toggle open"
  >
  Bouwstenen controleren en aanvullen
</button>

          <div className="keuze-samenvatting">
            {clusterOntwerpen.map((cluster) => {
              const vakken = uniekeVakken(cluster.leerdoelen);
              const samenvatting = maakContextSamenvatting(
                cluster.cluster,
                basisgegevens
              );

              return (
                <details
                  key={cluster.id}
                  className="clusterkaart deeltaak-kaart"
                >
                 <summary className="bouwsteen-summary">
  <div className="bouwsteen-summary-links">
    <img
      src={clusterIconen[cluster.cluster] || "/icons/master-plan.svg"}
      alt=""
      className="bouwsteen-cluster-icoon"
      aria-hidden="true"
    />

    <div className="bouwsteen-titelblok">
      <strong>{cluster.cluster}</strong>

      <span>
        {vakken.length > 0
          ? vakken.join(" · ")
          : "Nog geen vakken gekoppeld"}
      </span>
    </div>
  </div>

  <div className="bouwsteen-summary-rechts">
    <span>
      {safeArray(cluster.leerdoelen).length} leerdoel
      {safeArray(cluster.leerdoelen).length === 1 ? "" : "en"}
    </span>
  </div>
</summary>

                  <div className="cluster-doelen">
                    <div className="cluster-doelkaart">
                      <div className="cluster-meta">
                        <strong>Bouwsteen voor stap 6</strong>
                        <span className="cluster-code">
                          Handelingscluster → vakbijdragen → leerdoelen → Check-in → route
                        </span>
                      </div>

                      <div className="cluster-tekst">
                        <label className="form-label">
                          Naam handelingscluster
                          <input
                            className="form-input"
                            value={cluster.cluster || ""}
                            onChange={(e) =>
                              updateClusterNaam(cluster.id, e.target.value)
                            }
                          />
                        </label>

                        <div className="summary-box">
                          <strong>Context voor dit handelingscluster</strong>

                          <div className="cluster-context">
                            <p>
                              <strong>Praktijkcontext:</strong>{" "}
                              {samenvatting.context}
                            </p>

                            <p>
                              <strong>Vraagstuk:</strong>{" "}
                              {samenvatting.vraagstuk}
                            </p>

                            <p>
                              <strong>Handelingscluster:</strong>{" "}
                              {samenvatting.cluster}
                            </p>

                            <p className="context-uitleg">
                              {samenvatting.uitleg}
                            </p>
                          </div>
                        </div>

                        <div className="summary-box">
                          <h3>Vakbijdragen</h3>

                          {vakken.length === 0 ? (
                            <p className="lege-hint">
                              Er zijn nog geen vakken gekoppeld.
                            </p>
                          ) : (
                            <p>{vakken.join(" · ")}</p>
                          )}
                        </div>

                        {safeArray(cluster.leerdoelen).length === 0 ? (
                          <p className="lege-hint">
                            Er zijn nog geen leerdoelen gekoppeld aan dit
                            handelingscluster.
                          </p>
                        ) : (
                          Object.entries(groepeerOpVak(cluster.leerdoelen)).map(
                            ([vak, doelen]) => (
                              <div key={vak} className="leerdoelen-compactblok">
                                <div className="leerdoelen-compact-header">
                                  <div>
                                    <strong>{vak}</strong>
                                    <p>
                                      {doelen.length} leerdoel
                                      {doelen.length === 1 ? "" : "en"}
                                    </p>
                                  </div>
                                </div>

                                <div className="leerdoelen-compactlijst">
                                  {doelen.map((doel) => {
                                    const origineleIndex = safeArray(
                                      cluster.leerdoelen
                                    ).findIndex((item) => item === doel);

                                    return (
                                      <div
                                        key={`${doelCode(doel)}-${origineleIndex}`}
                                        className="leerdoel-compact-rij"
                                      >
                                        <div className="leerdoel-stapel">
                                          <span className="leerdoel-compact-meta">
                                            {doelCode(doel)}
                                          </span>

                                          {doel.eigenLeerdoel && (
                                            <label className="form-label">
                                              Vak of leergebied
                                              <input
                                                className="form-input"
                                                value={vakNaam(doel)}
                                                onChange={(e) =>
                                                  updateLeerdoel(
                                                    cluster.id,
                                                    origineleIndex,
                                                    {
                                                      vak: e.target.value,
                                                    }
                                                  )
                                                }
                                              />
                                            </label>
                                          )}

                                          <label className="form-label">
                                            Officieel leerdoel
                                            <textarea
                                              className={
                                                doel.eigenLeerdoel
                                                  ? "tekstveld-groot"
                                                  : "tekstveld-groot tekstveld-rustig"
                                              }
                                              value={officieelDoel(doel)}
                                              readOnly={!doel.eigenLeerdoel}
                                              onChange={(e) =>
                                                updateLeerdoel(
                                                  cluster.id,
                                                  origineleIndex,
                                                  {
                                                    officieelDoel: e.target.value,
                                                  }
                                                )
                                              }
                                            />
                                          </label>

                                          <label className="form-label">
                                            Leerlingtaal
                                            <textarea
                                              className="tekstveld-groot"
                                              value={leerlingtaal(doel)}
                                              onChange={(e) =>
                                                updateLeerdoel(
                                                  cluster.id,
                                                  origineleIndex,
                                                  {
                                                    leerlingtaal: e.target.value,
                                                  }
                                                )
                                              }
                                            />
                                          </label>

                                          <label className="form-label">
                                            Type Check-in
                                            <select
                                              className="form-input"
                                              value={
                                                doel.checkType ||
                                                bepaalCheckType(
                                                  doel,
                                                  cluster.cluster
                                                )
                                              }
                                              onChange={(e) =>
                                                updateLeerdoel(
                                                  cluster.id,
                                                  origineleIndex,
                                                  {
                                                    checkType: e.target.value,
                                                  }
                                                )
                                              }
                                            >
                                              {CHECK_TYPES.map((type) => (
                                                <option key={type} value={type}>
                                                  {type}
                                                </option>
                                              ))}
                                            </select>
                                          </label>
                                        </div>

                                        <button
                                          type="button"
                                          className="leerdoel-verwijder"
                                          onClick={() =>
                                            verwijderLeerdoel(
                                              cluster.id,
                                              origineleIndex
                                            )
                                          }
                                          title="Leerdoel verwijderen"
                                        >
                                          ×
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )
                          )
                        )}

                        <div className="form-actions">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => voegEigenLeerdoelToe(cluster.id)}
                          >
                            + Eigen leerdoel toevoegen
                          </button>
                        </div>

                                                <div className="form-actions">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => verwijderCluster(cluster.id)}
                          >
                            Handelingscluster verwijderen
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      )}

<section className="summary-box">
  <h3>Klaar voor het DeeltaakLab?</h3>

  <p>
    De bouwstenen staan klaar. LeertaakLab neemt de handelingsclusters,
    vakbijdragen, leerdoelen en check-types mee naar stap 6.
  </p>

  <p className="matchtekst">
    In stap 6 worden hiervan deeltaakvoorstellen gemaakt. Daarna bouw je per
    deeltaak één of meer oefeningen. Pas daar worden Check-in, Mijn route,
    werkvorm, just-in-time, begrippen en bewijs concreet.
  </p>
</section>
    </div>
  );
}