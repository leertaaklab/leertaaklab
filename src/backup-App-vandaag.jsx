import { useEffect, useState } from "react";

import { taakPatronen } from "./data/taakPatronen";
import { contextSuggesties } from "./data/contextSuggesties";
import { kennisPatronen } from "./data/kennisPatronen";

import "./App.css";

import logo from "./assets/leertaaklab-logo.png";
import DoelenbankSelector from "./components/DoelenbankSelector.jsx";

import fles from "./assets/fles.svg";
import groenStukje from "./assets/groen stukje.svg";
import oranjeStukje from "./assets/oranje stukje.svg";
import blauwStukje from "./assets/blauw stukje.svg";
import paarsStukje from "./assets/paars stukje.svg";
import groeneBal from "./assets/groene bal.svg";
import geleBal from "./assets/gele bal.svg";
import paarseBal from "./assets/paarse bal.svg";

const stappen = [
  "Start",
  "Onderwijscontext",
  "Leerdoelen kiezen",
  "Context & complexe leertaak",
  "Leerdoelen & deeltaken",
  "Bibliotheek & ondersteuning",
  "Instaptoets",
  "Oefeningen & differentiatie",
  "Feedback & monitoring",
  "Export"
];

const onderwijstypes = ["🧩 VMBO", "🛠 Praktijkonderwijs", "🌍 ISK", "⭐ VSO", "🎓 MBO 1"];

const vakken = [
  "🇳🇱 Nederlands",
  "🇬🇧 Engels",
  "🔢 Wiskunde",
  "🌍 Mens & maatschappij",
  "🧪 Mens & natuur",
  "🎨 Kunst & cultuur",
  "🧭 LOB"
];

const contexten = [
  "🏡 Zorgerf",
  "👶 Kinderopvang",
  "🍽 Restaurant",
  "🏘 Wijkcentrum",
  "⚽ Sportclub",
  "🛒 Winkel",
  "🏥 Zorginstelling",
  "✨ Eigen context"
];

const basisvaardigheden = [
  "📖 Taalvaardigheid",
  "🔢 Rekenen / wiskunde",
  "💻 Digitale vaardigheden",
  "🤝 Burgerschap"
];

function IntroAnimation({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 10500);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="intro-screen">
      <button className="skip-button" onClick={onDone}>
        Overslaan →
      </button>

      <div className="logo-animation">
        <img src={fles} className="logo-flask" alt="fles" />

        <img src={groenStukje} className="logo-piece piece-green" alt="" />
        <img src={oranjeStukje} className="logo-piece piece-orange" alt="" />
        <img src={blauwStukje} className="logo-piece piece-blue" alt="" />
        <img src={paarsStukje} className="logo-piece piece-purple" alt="" />

        <img src={groenStukje} className="logo-piece piece-green2" alt="" />
        <img src={oranjeStukje} className="logo-piece piece-orange2" alt="" />
        <img src={blauwStukje} className="logo-piece piece-blue2" alt="" />
        <img src={paarsStukje} className="logo-piece piece-purple2" alt="" />

        <img src={groenStukje} className="logo-piece piece-green3" alt="" />
        <img src={oranjeStukje} className="logo-piece piece-orange3" alt="" />
        <img src={blauwStukje} className="logo-piece piece-blue3" alt="" />
        <img src={paarsStukje} className="logo-piece piece-purple3" alt="" />

        <img src={groeneBal} className="logo-ball ball-green" alt="" />
        <img src={geleBal} className="logo-ball ball-yellow" alt="" />
        <img src={paarseBal} className="logo-ball ball-purple" alt="" />

        <img src={groeneBal} className="logo-ball ball-green2" alt="" />
        <img src={geleBal} className="logo-ball ball-yellow2" alt="" />
        <img src={paarseBal} className="logo-ball ball-purple2" alt="" />

        <img src={groeneBal} className="logo-ball ball-green3" alt="" />
        <img src={geleBal} className="logo-ball ball-yellow3" alt="" />

        <div className="intro-text">
          <h1>Mix kennis, context en creativiteit.</h1>
          <p>Ontwerp betekenisvol onderwijs.</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [stap, setStap] = useState(1);
  const [geselecteerdeDoelen, setGeselecteerdeDoelen] = useState([]);
  const [deeltaken, setDeeltaken] = useState([]);

  const [basisgegevens, setBasisgegevens] = useState({
    onderwijstype: "",
    leerjaar: "",
    niveau: "",
    profielen: [],
    vakken: [],
    thema: "",
    context: "",
    eigenContext: "",
    praktijkplek: "",
    basisvaardigheden: [],
    duur: "",
    werkvorm: "",
    beoordeling: [],
    doelgroep: "",
    eigenDoelgroep: "",
    opdrachtgever: "",
    eigenOpdrachtgever: "",
    vraagstuk: "",
    complexeTaak: "",
    beroepsproduct: "",
    kernkennis: "",
    vaardighedenPerVak: ""
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stap]);

  function updateBasis(veld, waarde) {
    setBasisgegevens((vorige) => ({
      ...vorige,
      [veld]: waarde
    }));
  }

  function toggleArrayItem(veld, waarde) {
    const huidigeLijst = basisgegevens[veld] || [];
    const nieuweLijst = huidigeLijst.includes(waarde)
      ? huidigeLijst.filter((item) => item !== waarde)
      : [...huidigeLijst, waarde];

    updateBasis(veld, nieuweLijst);
  }

  function vorigeStap() {
    if (stap > 1) setStap(stap - 1);
  }

  function volgendeStap() {
    if (stap < stappen.length) setStap(stap + 1);
  }

  function genereerContextSuggestie() {
    const gekozenProfiel = basisgegevens.profielen?.[0] || "";
    const gekozenVak = basisgegevens.vakken?.[0] || "";

    let suggestie = null;

    if (gekozenProfiel) {
      suggestie = Object.entries(contextSuggesties).find(([key]) =>
        gekozenProfiel.includes(key)
      )?.[1];
    }

    if (!suggestie && gekozenVak) {
      suggestie = Object.entries(contextSuggesties).find(([key]) =>
        gekozenVak.includes(key)
      )?.[1];
    }

    if (!suggestie) {
      suggestie = {
        contexten: ["✨ Eigen context"],
        opdrachtgevers: ["School"],
        producten: ["Onderzoeksopdracht"],
        taken: ["Onderzoek een praktijkvraagstuk en ontwerp een passende oplossing."]
      };
    }

    setBasisgegevens((vorige) => ({
      ...vorige,
      context: suggestie.contexten[0],
      opdrachtgever: suggestie.opdrachtgevers[0],
      beroepsproduct: suggestie.producten[0],
      vraagstuk: suggestie.taken[0],
      doelgroep: "Leerlingen"
    }));
  }

  function genereerComplexeTaak() {
    const profiel = basisgegevens.profielen?.join(", ") || "het gekozen profiel";
    const thema = basisgegevens.thema || "het gekozen thema";

    const doelgroep =
      basisgegevens.doelgroep === "Eigen invulling"
        ? basisgegevens.eigenDoelgroep
        : basisgegevens.doelgroep || "een passende doelgroep";

    const opdrachtgever =
      basisgegevens.opdrachtgever === "Eigen invulling"
        ? basisgegevens.eigenOpdrachtgever
        : basisgegevens.opdrachtgever || "een opdrachtgever uit de praktijk";

    const context =
      basisgegevens.context === "✨ Eigen context"
        ? basisgegevens.eigenContext
        : basisgegevens.context || "een beroepscontext";

    updateBasis(
      "complexeTaak",
      `De leerlingen werken voor ${opdrachtgever} in de context van ${context}. Zij onderzoeken een vraagstuk rond ${thema} voor ${doelgroep}. Op basis van hun kennis en vaardigheden ontwerpen, maken of organiseren zij een passende oplossing. Daarbij werken zij aan doelen uit ${profiel} en de gekozen vakken.`
    );

    updateBasis(
      "beroepsproduct",
      `Een uitgewerkt voorstel, beroepsproduct of activiteit voor ${doelgroep}, met een korte presentatie aan ${opdrachtgever}.`
    );
  }

  function genereerKernkennis() {
    if (geselecteerdeDoelen.length === 0) {
      updateBasis("kernkennis", "Selecteer eerst doelen bij stap 3.");
      return;
    }

    const gevondenKennis = [];

    geselecteerdeDoelen.forEach((doel) => {
      const tekst = (doel.leerlingtaal || doel.officieelDoel || "").toLowerCase();

      Object.entries(kennisPatronen).forEach(([patroon, kennisZinnen]) => {
        if (tekst.includes(patroon)) {
          gevondenKennis.push(...kennisZinnen);
        }
      });
    });

    const uniekeKennis = [...new Set(gevondenKennis)];

    updateBasis(
      "kernkennis",
      uniekeKennis.length > 0
        ? uniekeKennis.map((zin) => `- ${zin}`).join("\n")
        : "LeertaakLab kon nog geen passende kernkennis vinden."
    );
  }

  function genereerVaardighedenPerVak() {
    if (geselecteerdeDoelen.length === 0) {
      updateBasis("vaardighedenPerVak", "Selecteer eerst doelen bij stap 3.");
      return;
    }

    const gekozenBouwstenen = [
      ...(basisgegevens.vakken || []),
      ...(basisgegevens.profielen || [])
    ];

    const tekstPerVak = gekozenBouwstenen.map((bouwsteen) => {
      const schoneNaam = bouwsteen.replace(/^[^\p{L}\p{N}]+/u, "").trim();

      const doelenVoorBouwsteen = geselecteerdeDoelen.filter((doel) => {
        const tekst = `
          ${doel.vak || ""}
          ${doel.leergebied || ""}
          ${doel.domein || ""}
          ${doel.module || ""}
          ${doel.profiel || ""}
          ${doel.leerlingtaal || ""}
          ${doel.officieelDoel || ""}
        `.toLowerCase();

        return tekst.includes(schoneNaam.toLowerCase());
      });

      const doelen = doelenVoorBouwsteen.length > 0 ? doelenVoorBouwsteen : [];

      return `${schoneNaam}\n${
        doelen.length > 0
          ? doelen
              .map((doel) => `- ${doel.leerlingtaal || doel.officieelDoel}`)
              .join("\n")
          : "- Nog geen gekoppelde doelen gekozen."
      }`;
    });

    updateBasis("vaardighedenPerVak", tekstPerVak.join("\n\n"));
  }

  function bepaalTaakPatroon(doelen) {
    const tekst = doelen
      .map((doel) =>
        `${doel.officieelDoel || ""} ${doel.leerlingtaal || ""}`.toLowerCase()
      )
      .join(" ");

    const gevondenPatroon = Object.entries(taakPatronen).find(([, patroon]) =>
      patroon.woorden.some((woord) => tekst.includes(woord))
    );

    return gevondenPatroon?.[1] || {
      titel: "Kennis en vaardigheden oefenen",
      producten: ["Uitwerking", "Reflectie", "Feedback"]
    };
  }

  function genereerDeeltaken() {
    if (geselecteerdeDoelen.length === 0) {
      alert("Ga eerst naar stap 3 om leerdoelen te selecteren.");
      setStap(3);
      return;
    }

    const modulesUitDoelen = geselecteerdeDoelen
      .map((doel) => doel.module)
      .filter(Boolean);

    const bouwstenen = [
      ...(basisgegevens.vakken || []),
      ...modulesUitDoelen,
      ...(basisgegevens.profielen || [])
    ];

    const uniekeBouwstenen = [...new Set(bouwstenen)];

    const nieuweDeeltaken = uniekeBouwstenen.map((bouwsteen, index) => {
      const schoneBouwsteen = bouwsteen
        .replace(/^[^\p{L}\p{N}]+/u, "")
        .trim()
        .toLowerCase();

      const gekoppeldeDoelen = geselecteerdeDoelen.filter((doel) => {
        const tekst = `
          ${doel.leergebied || ""}
          ${doel.profiel || ""}
          ${doel.module || ""}
          ${doel.domein || ""}
          ${doel.officieelDoel || ""}
          ${doel.leerlingtaal || ""}
        `.toLowerCase();

        return tekst.includes(schoneBouwsteen);
      });

      const patroon = bepaalTaakPatroon(gekoppeldeDoelen);

      return {
        id: index + 1,
        titel: `Deeltaak ${index + 1} — ${patroon.titel}`,
        vak: bouwsteen,
        beschrijving:
          "Werk deze deeltaak verder uit vanuit de gekozen context en leerdoelen.",
        product: patroon.producten?.[0] || "Product of presentatie",
        doelen: gekoppeldeDoelen,
        bewijs: [...(patroon.producten || []), "Reflectie", "Feedback"]
      };
    });

    setDeeltaken(nieuweDeeltaken);
  }

  function voegEigenDeeltaakToe() {
    setDeeltaken((huidige) => [
      ...huidige,
      {
        id: huidige.length + 1,
        titel: `Eigen deeltaak ${huidige.length + 1}`,
        vak: "Eigen invulling",
        beschrijving: "Beschrijf hier wat leerlingen gaan oefenen of maken.",
        product: "Nog te bepalen",
        doelen: []
      }
    ]);
  }

  function verwijderDeeltaak(id) {
    setDeeltaken((huidige) => huidige.filter((taak) => taak.id !== id));
  }

  if (showIntro) {
    return <IntroAnimation onDone={() => setShowIntro(false)} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo-block">
          <img src={logo} alt="LeertaakLab logo" className="logo" />
        </div>

        <nav className="step-menu">
          {stappen.map((titel, index) => (
            <button
              key={titel}
              className={stap === index + 1 ? "step active" : "step"}
              onClick={() => setStap(index + 1)}
            >
              {index + 1}. {titel}
            </button>
          ))}
        </nav>

        <div className="sidebar-progress">
          <div className="mini-flask">
            <div
              className="mini-flask-fill"
              style={{ height: `${(stap / stappen.length) * 100}%` }}
            />
          </div>

          <div className="sidebar-progress-text">
            <strong>
              Stap {stap} van {stappen.length}
            </strong>
            <span>{stappen[stap - 1]}</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="page-header">
          <div className="page-step">
            Stap {stap} van {stappen.length}
          </div>

          <h1>{stappen[stap - 1]}</h1>

          <p className="page-subtitle">
            Ontwerp stap voor stap betekenisvol en contextrijk onderwijs.
          </p>
        </header>

        {stap === 1 && (
          <section className="card">
            <h2>Welkom in het LeertaakLab</h2>
            <p>
              Ontwerp een contextrijke leertaak volgens het 4C/ID-model.
            </p>
          </section>
        )}

        {stap === 2 && (
          <section className="basis-page">
            <div className="card">
              <h2>Basisgegevens</h2>

              <div className="form-block">
                <h3>1. Onderwijscontext</h3>

                <label>Onderwijstype</label>
                <div className="choice-grid">
                  {onderwijstypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={
                        basisgegevens.onderwijstype === type
                          ? "choice-card selected"
                          : "choice-card"
                      }
                      onClick={() => updateBasis("onderwijstype", type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="two-columns">
                  <div>
                    <label>Leerjaar / fase</label>
                    <select
                      value={basisgegevens.leerjaar}
                      onChange={(e) => updateBasis("leerjaar", e.target.value)}
                    >
                      <option value="">Kies leerjaar of fase</option>
                      <option>Leerjaar 1</option>
                      <option>Leerjaar 2</option>
                      <option>Leerjaar 3</option>
                      <option>Leerjaar 4</option>
                      <option>Uitstroomfase</option>
                      <option>Entreefase</option>
                    </select>
                  </div>

                  <div>
                    <label>Niveau / leerroute</label>
                    <select
                      value={basisgegevens.niveau}
                      onChange={(e) => updateBasis("niveau", e.target.value)}
                    >
                      <option value="">Kies niveau of leerroute</option>
                      <option>BB</option>
                      <option>KB</option>
                      <option>GL</option>
                      <option>TL</option>
                      <option>Praktijkroute</option>
                      <option>Arbeidsroute</option>
                      <option>Taalroute</option>
                      <option>Entree / MBO 1</option>
                    </select>
                  </div>
                </div>

                <label>Profiel / uitstroomrichting</label>
                <div className="choice-grid small">
                  {[
                    "Zorg & Welzijn",
                    "Groen",
                    "Dienstverlening & Producten",
                    "Horeca, Bakkerij & Recreatie",
                    "Economie & Ondernemen",
                    "Bouwen, Wonen & Interieur",
                    "Produceren, Installeren & Energie",
                    "Mobiliteit & Transport",
                    "Media, Vormgeving & ICT"
                  ].map((profiel) => (
                    <button
                      key={profiel}
                      type="button"
                      className={
                        basisgegevens.profielen.includes(profiel)
                          ? "choice-chip selected"
                          : "choice-chip"
                      }
                      onClick={() => toggleArrayItem("profielen", profiel)}
                    >
                      {profiel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-block">
                <h3>2. Vakken</h3>
                <div className="choice-grid">
                  {vakken.map((vak) => (
                    <button
                      key={vak}
                      type="button"
                      className={
                        basisgegevens.vakken.includes(vak)
                          ? "choice-card selected"
                          : "choice-card"
                      }
                      onClick={() => toggleArrayItem("vakken", vak)}
                    >
                      {vak}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-block">
                <h3>3. Basisvaardigheden</h3>
                <div className="choice-grid small">
                  {basisvaardigheden.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={
                        basisgegevens.basisvaardigheden.includes(item)
                          ? "choice-chip selected"
                          : "choice-chip"
                      }
                      onClick={() => toggleArrayItem("basisvaardigheden", item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-block">
                <h3>4. Thema & beroepscontext</h3>

                <label>Thema</label>
                <input
                  type="text"
                  placeholder="Bijvoorbeeld: dementie, gezonde voeding, duurzaamheid"
                  value={basisgegevens.thema}
                  onChange={(e) => updateBasis("thema", e.target.value)}
                />

                <label>Beroepscontext</label>
                <div className="choice-grid">
                  {contexten.map((context) => (
                    <button
                      key={context}
                      type="button"
                      className={
                        basisgegevens.context === context
                          ? "choice-card selected"
                          : "choice-card"
                      }
                      onClick={() => updateBasis("context", context)}
                    >
                      {context}
                    </button>
                  ))}
                </div>

                {basisgegevens.context === "✨ Eigen context" && (
                  <>
                    <label>Eigen beroepscontext</label>
                    <input
                      type="text"
                      value={basisgegevens.eigenContext}
                      onChange={(e) =>
                        updateBasis("eigenContext", e.target.value)
                      }
                    />
                  </>
                )}

                <label>Praktijkplek</label>
                <input
                  type="text"
                  value={basisgegevens.praktijkplek}
                  onChange={(e) => updateBasis("praktijkplek", e.target.value)}
                />
              </div>
            </div>
          </section>
        )}

        {stap === 3 && (
          <section className="card">
            <h2>Leerdoelen kiezen</h2>

            <div className="summary-box">
              <p>
                <strong>Vakken:</strong>{" "}
                {basisgegevens.vakken.join(" • ") || "Geen vakken gekozen"}
              </p>
              <p>
                <strong>Basisvaardigheden:</strong>{" "}
                {basisgegevens.basisvaardigheden.join(" • ") ||
                  "Geen basisvaardigheden gekozen"}
              </p>
            </div>

            <DoelenbankSelector
              basisgegevens={basisgegevens}
              geselecteerdeDoelen={geselecteerdeDoelen}
              setGeselecteerdeDoelen={setGeselecteerdeDoelen}
            />
          </section>
        )}

        {stap === 4 && (
          <section className="card">
            <h2>Context & complexe leertaak</h2>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={genereerContextSuggestie}
            >
              ✨ Doe een slimme contextsuggestie
            </button>

            <div className="form-block">
              <h3>Kennis en vaardigheden</h3>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={genereerKernkennis}
              >
                ✨ Genereer kernkennis
              </button>

              <textarea
                value={basisgegevens.kernkennis}
                onChange={(e) => updateBasis("kernkennis", e.target.value)}
              />

              <button
                type="button"
                className="btn btn-secondary"
                onClick={genereerVaardighedenPerVak}
              >
                ✨ Genereer vaardigheden per vak/profiel
              </button>

              <textarea
                value={basisgegevens.vaardighedenPerVak}
                onChange={(e) =>
                  updateBasis("vaardighedenPerVak", e.target.value)
                }
              />
            </div>

            <div className="form-block">
              <h3>Context bouwen</h3>

              <label>Voor wie werken de leerlingen?</label>
              <select
                value={basisgegevens.doelgroep}
                onChange={(e) => updateBasis("doelgroep", e.target.value)}
              >
                <option value="">Kies doelgroep</option>
                <option>Buurtbewoners</option>
                <option>Kinderen</option>
                <option>Ouderen</option>
                <option>Cliënten</option>
                <option>Bezoekers</option>
                <option>Leerlingen</option>
                <option>Eigen invulling</option>
              </select>

              <label>Wie is de opdrachtgever?</label>
              <select
                value={basisgegevens.opdrachtgever}
                onChange={(e) => updateBasis("opdrachtgever", e.target.value)}
              >
                <option value="">Kies opdrachtgever</option>
                <option>Gemeente</option>
                <option>Wijkcentrum</option>
                <option>Zorginstelling</option>
                <option>School</option>
                <option>Kinderopvang</option>
                <option>Eigen invulling</option>
              </select>

              <label>Welk vraagstuk staat centraal?</label>
              <textarea
                value={basisgegevens.vraagstuk}
                onChange={(e) => updateBasis("vraagstuk", e.target.value)}
              />
            </div>

            <div className="form-block">
              <h3>Complexe leertaak</h3>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={genereerComplexeTaak}
              >
                ✨ Genereer voorstel complexe leertaak
              </button>

              <textarea
                value={basisgegevens.complexeTaak}
                onChange={(e) => updateBasis("complexeTaak", e.target.value)}
              />

              <label>Wat leveren leerlingen uiteindelijk op?</label>
              <textarea
                value={basisgegevens.beroepsproduct}
                onChange={(e) => updateBasis("beroepsproduct", e.target.value)}
              />
            </div>
          </section>
        )}

        {stap === 5 && (
          <section className="card">
            <h2>Leerdoelen & deeltaken</h2>

            <p className="step-intro">
              Maak eerst een overzicht van de voorgestelde deeltaken.
            </p>

            <button
              type="button"
              className="btn btn-primary"
              onClick={genereerDeeltaken}
            >
              ✨ Genereer voorgestelde deeltaken
            </button>

            {deeltaken.length === 0 && (
              <div className="summary-box">
                <p>Er zijn nog geen deeltaken.</p>
              </div>
            )}

            {deeltaken.length > 0 && (
              <div className="deeltaak-grid">
                {deeltaken.map((deeltaak) => (
                  <div key={deeltaak.id} className="summary-box deeltaak-card">
                    <h3>{deeltaak.titel}</h3>

                    <p>
                      <strong>Vak / profielmodule:</strong> {deeltaak.vak}
                    </p>

                    <p>
                      <strong>Beschrijving:</strong>
                      <br />
                      {deeltaak.beschrijving}
                    </p>

                    <p>
                      <strong>Voorstel product/bewijs:</strong>{" "}
                      {deeltaak.product}
                    </p>

                    <p>
                      <strong>Gekoppelde doelen:</strong>{" "}
                      {deeltaak.doelen?.length || 0}
                    </p>

                    <div className="deeltaak-actions">
                      <button type="button" className="btn btn-secondary">
                        ✏️ Bewerk
                      </button>

                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => verwijderDeeltaak(deeltaak.id)}
                      >
                        🗑 Verwijder
                      </button>
                    </div>
                  </div>
                ))}

                <div className="summary-box add-task-card">
                  <h3>➕ Eigen deeltaak toevoegen</h3>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={voegEigenDeeltaakToe}
                  >
                    Voeg deeltaak toe
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {[6, 7, 8, 9, 10].map(
          (nummer) =>
            stap === nummer && (
              <section className="card" key={nummer}>
                <h2>{stappen[nummer - 1]}</h2>
                <p>Dit onderdeel werken we later verder uit.</p>
              </section>
            )
        )}

        <div className="nav-buttons">
          <button
            onClick={vorigeStap}
            disabled={stap === 1}
            className="btn btn-secondary"
          >
            ← Vorige
          </button>

          <button
            onClick={volgendeStap}
            disabled={stap === stappen.length}
            className="btn btn-primary"
          >
            Volgende →
          </button>
        </div>
      </main>
    </div>
  );
}