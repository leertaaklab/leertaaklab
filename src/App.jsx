import React, { useEffect, useState } from "react";

import { koppelDoelClusters } from "./helpers/koppelDoelClusters";
import StartInHetLab from "./StartInHetLab";
import Stap1Basisgegevens from "./stappen/Stap1Basisgegevens";
import Stap2Context from "./stappen/Stap2Context";
import Stap3Leerdoelen from "./stappen/Stap3Leerdoelen";
import Stap4Leerroute from "./stappen/Stap4Leerroute";
import Stap5Deeltaken from "./stappen/Stap5Deeltaken";
import Stap6DeeltakenOntwerpen from "./stappen/Stap6DeeltakenOntwerpen";
import Stap7Werkmateriaal from "./stappen/Stap7Werkmateriaal";
import StapNavigatie from "./components/StapNavigatie.jsx";
import Stap8Exporteren from "./stappen/Stap8Exporteren";
import { doelenbankAlle } from "./data/doelenbankIndex";
import { groepeerEnSorteerDoelen } from "./helpers/filterDoelen";

import "./App.css";
import "./DesignStudio.css";
import logo from "./assets/leertaaklab-logo.png";

const stappen = [
  "Ontwerpkader",
  "Onderwijsontwerp",
  "Leerdoelen",
  "Handelingsclusters",
  "Bouwstenen voor leren",
  "DeeltaakLab",
  "Werkmateriaal",
  "Export",
];

const legeBasisgegevens = {
  onderwijstype: "",
  leerjaren: [],
  niveaus: [],
  vakken: [],
  profielen: [],
  profielmodules: [],
  basisvaardigheden: [],
  duur: "",
  werkvorm: "",
  beoordeling: [],
  themas: [],
  doelgroepen: [],
  praktijkcontexten: [],
  leeractiviteiten: [],
  eindproducten: [],
  vraagstuk: "",
};

const OPSLAG_KEY = "leertaaklab-tijdelijk-ontwerp-v1";

export default function App() {
  const [stap, setStap] = useState(1);
  const [ontwerpGestart, setOntwerpGestart] = useState(false);
  const [basisgegevens, setBasisgegevens] = useState(legeBasisgegevens);
  const [geselecteerdeDoelen, setGeselecteerdeDoelen] = useState([]);
  const [handelingsclusters, setHandelingsclusters] = useState([]);
  const [deeltaken, setDeeltaken] = useState([]);
  const [laatsteOpslag, setLaatsteOpslag] = useState(null);

  const relevanteDoelen = groepeerEnSorteerDoelen(
    doelenbankAlle,
    basisgegevens
  );

  useEffect(() => {
    if (stap !== 6) {
      window.scrollTo(0, 0);
    }
  }, [stap]);

  useEffect(() => {
    const opgeslagenOntwerp = localStorage.getItem(OPSLAG_KEY);

    if (!opgeslagenOntwerp) return;

    try {
      const ontwerp = JSON.parse(opgeslagenOntwerp);

      if (ontwerp.opgeslagenOp) {
        setLaatsteOpslag(formatOpslagTijd(ontwerp.opgeslagenOp));
      }
    } catch (error) {
      console.warn("Opgeslagen ontwerp kon niet worden gelezen:", error);
    }
  }, []);

  function updateBasis(veld, waarde) {
    setBasisgegevens((prev) => ({
      ...prev,
      [veld]: waarde,
    }));
  }

  function tekstVanDoel(doel = {}) {
    return [
      doel.vak,
      doel.leergebied,
      doel.profiel,
      doel.profielmodule,
      doel.kerndoel,
      doel.code,
      doel.leerlingtaal,
      doel.officieelDoel,
      doel.beschrijving,
      doel.doel,
      doel.tekst,
      doel.titel,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  function pakDoelenOpZoekwoorden(zoekwoorden, aantal) {
    return doelenbankAlle
      .filter((doel) => {
        const tekst = tekstVanDoel(doel);

        return zoekwoorden.some((woord) =>
          tekst.includes(woord.toLowerCase())
        );
      })
      .slice(0, aantal);
  }

  function maakUniekeDoelen(doelen) {
    const gezien = new Set();

    return doelen.filter((doel, index) => {
      const sleutel =
        doel.key ||
        doel.id ||
        doel.code ||
        doel.kerndoel ||
        `${doel.vak}-${doel.leergebied}-${doel.profielmodule}-${
          doel.officieelDoel || doel.beschrijving || index
        }`;

      if (gezien.has(sleutel)) return false;

      gezien.add(sleutel);
      return true;
    });
  }

  function laadTestdata() {
    const testBasis = {
      ...legeBasisgegevens,
      onderwijstype: "vmbo",
      leerjaren: ["Leerjaar 3"],
      niveaus: ["BB", "KB"],
      vakken: ["Nederlands", "Engels", "Wiskunde", "Biologie"],
      profielen: ["Zorg en Welzijn"],
      profielmodules: ["Mens en zorg"],
      vraagstuk:
        "Hoe kunnen wij een ontmoetingsmiddag organiseren waardoor bewoners van een zorginstelling zich welkom en gezien voelen?",
      doelgroepen: ["Bewoners", "Ouderen"],
      praktijkcontexten: ["Zorginstelling"],
      leeractiviteiten: [
        "Onderzoeken",
        "Observeren",
        "Interviewen",
        "Ontwerpen",
        "Informeren",
        "Presenteren",
        "Organiseren",
        "Samenwerken",
        "Reflecteren",
      ],
      eindproducten: ["Evenement", "Presentatie"],
    };

    setBasisgegevens(testBasis);

    console.log(
      "VAKKEN IN DOELENBANK",
      [...new Set(doelenbankAlle.map((doel) => doel.vak).filter(Boolean))]
    );

    console.log(
      "LEERGEBIEDEN IN DOELENBANK",
      [
        ...new Set(
          doelenbankAlle.map((doel) => doel.leergebied).filter(Boolean)
        ),
      ]
    );

    console.log(
      "PROFIELMODULES IN DOELENBANK",
      [
        ...new Set(
          doelenbankAlle.map((doel) => doel.profielmodule).filter(Boolean)
        ),
      ]
    );

    const ruweTestDoelen = [
      ...pakDoelenOpZoekwoorden(["Nederlands"], 4),
      ...pakDoelenOpZoekwoorden(["Engels", "Moderne vreemde talen", "MVT"], 4),
      ...pakDoelenOpZoekwoorden(
        ["Wiskunde", "Rekenen", "Rekenen en wiskunde"],
        4
      ),
      ...pakDoelenOpZoekwoorden(["Biologie", "Mens en natuur", "Natuur"], 4),
      ...pakDoelenOpZoekwoorden(["Zorg en Welzijn", "Mens en zorg", "P/ZW"], 6),
    ];

    const testDoelen = maakUniekeDoelen(ruweTestDoelen);

    console.log(
      "TESTDOELEN",
      testDoelen.map((doel) => ({
        vak: doel.vak,
        leergebied: doel.leergebied,
        profiel: doel.profiel,
        profielmodule: doel.profielmodule,
        code: doel.code || doel.kerndoel,
        tekst:
          doel.leerlingtaal ||
          doel.officieelDoel ||
          doel.beschrijving ||
          doel.doel ||
          doel.tekst,
      }))
    );

    const testDoelenMetClusters = koppelDoelClusters(testDoelen);

    setGeselecteerdeDoelen(testDoelenMetClusters);

    const testHandelingsclusters = Object.entries(
      testDoelenMetClusters.reduce((groepen, doel) => {
        const clusters = Array.isArray(doel.doelClusters)
          ? doel.doelClusters
          : ["Nog niet geclusterd"];

        clusters.forEach((clusterNaam) => {
          if (!groepen[clusterNaam]) groepen[clusterNaam] = [];
          groepen[clusterNaam].push(doel);
        });

        return groepen;
      }, {})
    ).map(([clusterNaam, doelen], index) => ({
      id: `test-cluster-${index + 1}`,
      cluster: clusterNaam,
      vakken: [
        ...new Set(
          doelen.map(
            (doel) =>
              doel.vak ||
              doel.leergebied ||
              doel.profielmodule ||
              doel.profiel ||
              "Algemeen"
          )
        ),
      ],
      leerdoelen: doelen,
    }));

    setHandelingsclusters(testHandelingsclusters);
    setDeeltaken([]);
    setStap(6);
  }

  function wisTestdata() {
    setBasisgegevens(legeBasisgegevens);
    setGeselecteerdeDoelen([]);
    setHandelingsclusters([]);
    setDeeltaken([]);
    setStap(1);
  }

  function formatOpslagTijd(datum) {
    return new Date(datum).toLocaleString("nl-NL", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function slaOntwerpTijdelijkOp() {
    try {
      const opgeslagenOp = new Date().toISOString();

      const ontwerp = {
        versie: 1,
        opgeslagenOp,
        stap,
        ontwerpGestart,
        basisgegevens,
        geselecteerdeDoelen,
        handelingsclusters,
        deeltaken,
      };

      localStorage.setItem(OPSLAG_KEY, JSON.stringify(ontwerp));
      setLaatsteOpslag(formatOpslagTijd(opgeslagenOp));

      alert("Je ontwerp is tijdelijk opgeslagen in deze browser.");
    } catch (error) {
      console.error("Tijdelijk opslaan mislukt:", error);
      alert("Het tijdelijk opslaan is niet gelukt.");
    }
  }

  function laadTijdelijkOntwerp() {
    const opgeslagenOntwerp = localStorage.getItem(OPSLAG_KEY);

    if (!opgeslagenOntwerp) {
      alert("Er is nog geen tijdelijk opgeslagen ontwerp gevonden.");
      return;
    }

    try {
      const ontwerp = JSON.parse(opgeslagenOntwerp);

      setOntwerpGestart(true);
      setBasisgegevens(ontwerp.basisgegevens || legeBasisgegevens);

      setGeselecteerdeDoelen(
        Array.isArray(ontwerp.geselecteerdeDoelen)
          ? ontwerp.geselecteerdeDoelen
          : []
      );

      setHandelingsclusters(
        Array.isArray(ontwerp.handelingsclusters)
          ? ontwerp.handelingsclusters
          : []
      );

      setDeeltaken(Array.isArray(ontwerp.deeltaken) ? ontwerp.deeltaken : []);

      const opgeslagenStap =
        Number.isInteger(ontwerp.stap) &&
        ontwerp.stap >= 1 &&
        ontwerp.stap <= stappen.length
          ? ontwerp.stap
          : 1;

      setStap(opgeslagenStap);

      if (ontwerp.opgeslagenOp) {
        setLaatsteOpslag(formatOpslagTijd(ontwerp.opgeslagenOp));
      }

      alert("Je tijdelijk opgeslagen ontwerp is geladen.");
    } catch (error) {
      console.error("Tijdelijk ontwerp laden mislukt:", error);
      alert("Het opgeslagen ontwerp kon niet worden geladen.");
    }
  }

  function volgendeStap() {
    setStap((s) => Math.min(s + 1, stappen.length));
  }

  function vorigeStap() {
    setStap((s) => Math.max(s - 1, 1));
  }

  if (!ontwerpGestart) {
    return <StartInHetLab onStart={() => setOntwerpGestart(true)} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo-block">
          <img src={logo} alt="LeertaakLab" className="logo" />
        </div>

        <StapNavigatie
          stappen={stappen}
          stap={stap}
          setStap={setStap}
          gaNaarStart={() => setOntwerpGestart(false)}
        />

        <div className="sidebar-step-counter">
          Stap {stap} / {stappen.length}
        </div>
      </aside>

      <main className="main">
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={laadTestdata}
          >
            🧪 Testdata laden
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={slaOntwerpTijdelijkOp}
          >
            💾 Tijdelijk opslaan
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={laadTijdelijkOntwerp}
          >
            📂 Opgeslagen ontwerp laden
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={wisTestdata}
          >
            🧹 Wissen
          </button>

          {laatsteOpslag && (
            <span className="opslaan-status">
              Laatst opgeslagen: {laatsteOpslag}
            </span>
          )}
        </div>

        {stap === 1 && (
          <Stap1Basisgegevens
            basisgegevens={basisgegevens}
            updateVeld={updateBasis}
          />
        )}

        {stap === 2 && (
          <Stap2Context
            basisgegevens={basisgegevens}
            updateBasis={updateBasis}
          />
        )}

        {stap === 3 && (
          <Stap3Leerdoelen
            basisgegevens={basisgegevens}
            relevanteDoelen={relevanteDoelen}
            geselecteerdeDoelen={geselecteerdeDoelen}
            setGeselecteerdeDoelen={setGeselecteerdeDoelen}
          />
        )}

        {stap === 4 && (
          <Stap4Leerroute
            basisgegevens={basisgegevens}
            geselecteerdeDoelen={geselecteerdeDoelen}
            setGeselecteerdeDoelen={setGeselecteerdeDoelen}
          />
        )}

        {stap === 5 && (
          <Stap5Deeltaken
            basisgegevens={basisgegevens}
            geselecteerdeDoelen={geselecteerdeDoelen}
            handelingsclusters={handelingsclusters}
            setHandelingsclusters={setHandelingsclusters}
          />
        )}

        {stap === 6 && (
          <Stap6DeeltakenOntwerpen
            basisgegevens={basisgegevens}
            handelingsclusters={handelingsclusters}
            deeltaken={deeltaken}
            setDeeltaken={setDeeltaken}
            gaNaarStap5={() => {
              setStap(5);

              setTimeout(() => {
                document
                  .getElementById("stap5-bouwstenen-controleren")
                  ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
              }, 150);
            }}
          />
        )}

        {stap === 7 && (
          <Stap7Werkmateriaal
            deeltaken={deeltaken}
            setDeeltaken={setDeeltaken}
            gaNaarStap6={() => setStap(6)}
          />
        )}

        {stap === 8 && (
          <Stap8Exporteren
            basisgegevens={basisgegevens}
            deeltaken={deeltaken}
          />
        )}

        <div className="stap-navigatie">
          <button type="button" onClick={vorigeStap}>
            ← Vorige
          </button>

          <button type="button" onClick={volgendeStap}>
            Volgende →
          </button>
        </div>
      </main>
    </div>
  );
}