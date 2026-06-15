import { useEffect, useState } from "react";
import "./Stap7Werkmateriaal.css";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function getOefeningen(deeltaak) {
  return safeArray(deeltaak?.oefeningen);
}

function korteTitel(titel = "") {
  return String(titel)
    .replace(/^Deeltaak\s+\d+\s*·\s*/i, "")
    .replace(/^Oefening\s+\d+\s*·\s*/i, "")
    .trim();
}

function routeLabel(route) {
  if (route === "extra-hulp") return "Begeleide route";
  if (route === "basis") return "Oefenroute";
  if (route === "uitdaging") return "Verdiepingsroute";
  return "Alle routes";
}

function routeAanpassingPlaceholder(route) {
  if (route === "extra-hulp") {
    return "Bijvoorbeeld: geef extra stappen, voorbeeldzinnen, woordhulp, invulvragen of een checklist.";
  }
  if (route === "basis") {
    return "Bijvoorbeeld: beschrijf de gewone oefenroute zoals de meeste leerlingen die maken.";
  }
  if (route === "uitdaging") {
    return "Bijvoorbeeld: voeg een moeilijkere casus, extra keuze, reflectievraag of verdiepingsopdracht toe.";
  }
  return "Bijvoorbeeld: beschrijf wat voor alle leerlingen geldt.";
}

const routeVolgorde = ["alle", "extra-hulp", "basis", "uitdaging"];

const bouwsteenTypes = [
  { id: "qr", label: "QR-bron", icoon: "/icons/qr.svg" },
  { id: "tekst", label: "Tekstblok", icoon: "/icons/text-box-edit.svg" },
  { id: "vraag", label: "Vraag", icoon: "/icons/poll-h.svg" },
  { id: "invultabel", label: "Invultabel", icoon: "/icons/inventory-alt.svg" },
];
const hulpbronTypes = [
  { id: "theoriekaart", label: "Theoriekaart", icoon: "/icons/book-open-cover.svg" },
  { id: "begrippenkaart", label: "Begrippenkaart", icoon: "/icons/lightbulb-on.svg" },
  { id: "stappenplan", label: "Stappenplan", icoon: "/icons/to-do-alt.svg" },
  { id: "bronkaart", label: "Bronkaart", icoon: "/icons/globe.svg" },
  { id: "kijkwijzer", label: "Kijkwijzer", icoon: "/icons/vision-target.svg" },
  { id: "casuskaart", label: "Casuskaart", icoon: "/icons/portfolio.svg" },
  { id: "voorbeeldkaart", label: "Voorbeeldkaart", icoon: "/icons/task-checklist.svg" },
];

function hulpbronLabel(type) {
  return hulpbronTypes.find((item) => item.id === type)?.label || "Hulpbron";
}

function hulpbronIcoon(type) {
  return hulpbronTypes.find((item) => item.id === type)?.icoon || "/icons/book-open-cover.svg";
}
function maakHulpbron(type) {
  const basis = {
    id: maakId(`hulpbron-${type}`),
    type,
    titel: hulpbronLabel(type),
  };

  if (type === "theoriekaart") {
    return {
      ...basis,
      kop: "Wat moet ik weten?",
      inhoud: "",
    };
  }

  if (type === "begrippenkaart") {
    return {
      ...basis,
      begrippen: [
        { begrip: "", uitleg: "", voorbeeld: "" },
      ],
    };
  }

  if (type === "stappenplan") {
    return {
      ...basis,
      stappen: ["", "", ""],
    };
  }

  if (type === "bronkaart") {
    return {
      ...basis,
      bronTitel: "",
      bronTekst: "",
      verwerkingsvraag: "",
    };
  }

  if (type === "kijkwijzer") {
    return {
      ...basis,
      instructie: "",
      kijkpunten: ["", "", ""],
    };
  }

  if (type === "casuskaart") {
    return {
      ...basis,
      situatie: "",
      vragen: ["", ""],
    };
  }

  if (type === "voorbeeldkaart") {
    return {
      ...basis,
      voorbeeld: "",
      uitleg: "",
    };
  }

  return {
    ...basis,
    inhoud: "",
  };
}

function normaliseerHulpbron(hulpbron) {
  if (!hulpbron) return null;

  const type = hulpbron.type;
  if (!hulpbronTypes.some((item) => item.id === type)) return null;

  return {
    ...maakHulpbron(type),
    ...hulpbron,
    id: hulpbron.id || maakId(`hulpbron-${type}`),
    titel: hulpbron.titel || hulpbronLabel(type),
  };
}

const opdrachtmateriaalTypes = [
  { id: "gewone-opdracht", label: "Gewone opdracht" },
  { id: "leesopdracht", label: "Leesopdracht" },
  { id: "schrijfopdracht", label: "Schrijfopdracht" },
  { id: "spreekopdracht", label: "Spreekopdracht" },
  { id: "rekenopdracht", label: "Rekenopdracht" },
  { id: "reflectie-opdracht", label: "Reflectie-opdracht" },
  { id: "eigen-opdracht", label: "Eigen opdracht" },
];

function bouwsteenLabel(type) {
  return bouwsteenTypes.find((item) => item.id === type)?.label || "Bouwsteen";
}

function bouwsteenIcoon(type) {
  return bouwsteenTypes.find((item) => item.id === type)?.icoon || "/icons/text-box-edit.svg";
}

function maakId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function maakLeegWerkblad() {
  return {
    titel: "",
    opdrachtType: "gewone-opdracht",
    route: "alle",
    opdrachtTekst: "",
    routeAanpassing: "",

    bouwstenen: [],

    hulpbronnen: [],
  };
}

function normaliseerBouwsteen(blok) {
  if (!blok) return null;

  const typeMap = {
    theorie: "tekst",
    bron: "tekst",
    casus: "tekst",
    eigen: "tekst",
    reflectie: "vraag",
  };

  const type = typeMap[blok.type] || blok.type;

  if (!["qr", "tekst", "vraag", "invultabel"].includes(type)) return null;

  return {
    ...blok,
    id: blok.id || maakId(`bouwsteen-${type}`),
    type,
    titel: blok.titel || bouwsteenLabel(type),
  };
}

function maakWerkbladUitOefening(oefening) {
  if (!oefening) return maakLeegWerkblad();

  if (oefening.werkblad) {
    return {
      ...maakLeegWerkblad(),
      titel: `Werkblad · ${korteTitel(oefening.titel) || "Nieuwe oefening"}`,
      opdrachtTekst: oefening.opdracht || oefening.watGaIkOefenen || "",
      ...oefening.werkblad,
      bouwstenen: safeArray(oefening.werkblad.bouwstenen)
        .map(normaliseerBouwsteen)
        .filter(Boolean),
      hulpbronnen: safeArray(oefening.werkblad.hulpbronnen)
        .map(normaliseerHulpbron)
        .filter(Boolean),
    };
  }

  const eersteWerkmateriaal = safeArray(oefening.werkmaterialen).find(
    (materiaal) => materiaal?.type === "werkblad"
  );

  const inhoud = eersteWerkmateriaal?.inhoud || {};
  const bouwstenen = [];

  if (inhoud.opdrachtTekst) {
    bouwstenen.push({
      id: maakId("bouwsteen-tekst"),
      type: "tekst",
      titel: "Tekstblok",
      tekst: inhoud.opdrachtTekst,
    });
  }

  safeArray(inhoud.vragen).forEach((vraag) => {
    bouwstenen.push({
      id: vraag.id || maakId("bouwsteen-vraag"),
      type: "vraag",
      titel: "Vraag",
      vraag: vraag.vraag || "",
      regels: vraag.regels || 3,
    });
  });

  safeArray(inhoud.tabellen).forEach((tabel) => {
    bouwstenen.push({
      id: tabel.id || maakId("bouwsteen-tabel"),
      type: "invultabel",
      titel: tabel.titel || "Invultabel",
      kolommen: safeArray(tabel.kolommen).length
        ? safeArray(tabel.kolommen)
        : ["Kolom 1", "Kolom 2", "Kolom 3"],
      rijen: tabel.rijen || 3,
    });
  });

  return {
    ...maakLeegWerkblad(),
    titel: `Werkblad · ${korteTitel(oefening.titel) || "Nieuwe oefening"}`,
    opdrachtType: eersteWerkmateriaal?.soortOpdrachtmateriaal || "gewone-opdracht",
    route: eersteWerkmateriaal?.route || "alle",
    opdrachtTekst: oefening.opdracht || oefening.watGaIkOefenen || "",
    routeAanpassing: inhoud.routeAanpassing || "",
    bouwstenen,
    hulpbronnen: [],
  };
}

function maakBouwsteen(type) {
  const basis = {
    id: maakId(`bouwsteen-${type}`),
    type,
    titel: bouwsteenLabel(type),
  };

  if (type === "qr") {
    return {
      ...basis,
      uitleg: "Bekijk de video of bron voordat je verdergaat.",
      url: "",
      verwerkingsvraag: "Wat neem je mee uit deze bron?",
    };
  }

  if (type === "tekst") {
    return {
      ...basis,
      tekst: "",
    };
  }

  if (type === "vraag") {
    return {
      ...basis,
      vraag: "",
      regels: 3,
    };
  }

  if (type === "invultabel") {
    return {
      ...basis,
      kolommen: ["Kolom 1", "Kolom 2", "Kolom 3"],
      rijen: 3,
    };
  }

  return basis;
}

export default function Stap7Werkmateriaal({
  deeltaken = [],
  setDeeltaken,
  gaNaarStap6,
}) {
  const alleDeeltaken = safeArray(deeltaken);

  const [actieveDeeltaakId, setActieveDeeltaakId] = useState(null);
  const [actieveOefeningId, setActieveOefeningId] = useState(null);
  const [werkblad, setWerkblad] = useState(maakLeegWerkblad);
  const [toonPreview, setToonPreview] = useState(true);
  const [openHulpbronId, setOpenHulpbronId] = useState(null);
  const actieveDeeltaak =
    alleDeeltaken.find((deeltaak) => deeltaak.id === actieveDeeltaakId) ||
    alleDeeltaken[0];

  const oefeningen = getOefeningen(actieveDeeltaak);

  const actieveOefening =
    oefeningen.find((oefening) => oefening.id === actieveOefeningId) ||
    oefeningen[0];

  useEffect(() => {
    setWerkblad(maakWerkbladUitOefening(actieveOefening));
  }, [actieveOefening?.id]);

  function updateWerkblad(veld, waarde) {
    setWerkblad((prev) => ({ ...prev, [veld]: waarde }));
  }

  function voegBouwsteenToe(type) {
    setWerkblad((prev) => ({
      ...prev,
      bouwstenen: [...safeArray(prev.bouwstenen), maakBouwsteen(type)],
    }));
  }
  function voegHulpbronToe(type) {
    setWerkblad((prev) => ({
      ...prev,
      hulpbronnen: [
        ...safeArray(prev.hulpbronnen),
        maakHulpbron(type),
      ],
    }));
  }

  function updateHulpbron(id, veld, waarde) {
    setWerkblad((prev) => ({
      ...prev,
      hulpbronnen: safeArray(prev.hulpbronnen).map((item) =>
        item.id === id ? { ...item, [veld]: waarde } : item
      ),
    }));
  }

  function updateHulpbronArray(id, veld, index, waarde) {
    setWerkblad((prev) => ({
      ...prev,
      hulpbronnen: safeArray(prev.hulpbronnen).map((item) => {
        if (item.id !== id) return item;

        const nieuweArray = safeArray(item[veld]).map((v, i) =>
          i === index ? waarde : v
        );

        return {
          ...item,
          [veld]: nieuweArray,
        };
      }),
    }));
  }

  function updateHulpbronBegrip(id, index, veld, waarde) {
    setWerkblad((prev) => ({
      ...prev,
      hulpbronnen: safeArray(prev.hulpbronnen).map((item) => {
        if (item.id !== id) return item;

        return {
          ...item,
          begrippen: safeArray(item.begrippen).map((begrip, i) =>
            i === index ? { ...begrip, [veld]: waarde } : begrip
          ),
        };
      }),
    }));
  }

  function voegHulpbronArrayItemToe(id, veld, nieuwItem = "") {
    setWerkblad((prev) => ({
      ...prev,
      hulpbronnen: safeArray(prev.hulpbronnen).map((item) =>
        item.id === id
          ? {
              ...item,
              [veld]: [...safeArray(item[veld]), nieuwItem],
            }
          : item
      ),
    }));
  }

  function verwijderHulpbron(id) {
    setWerkblad((prev) => ({
      ...prev,
      hulpbronnen: safeArray(prev.hulpbronnen).filter((item) => item.id !== id),
    }));
  }

  function verplaatsHulpbron(id, richting) {
    setWerkblad((prev) => {
      const lijst = [...safeArray(prev.hulpbronnen)];
      const index = lijst.findIndex((item) => item.id === id);
      const nieuwIndex = index + richting;

      if (index < 0 || nieuwIndex < 0 || nieuwIndex >= lijst.length) {
        return prev;
      }

      const [item] = lijst.splice(index, 1);
      lijst.splice(nieuwIndex, 0, item);

      return {
        ...prev,
        hulpbronnen: lijst,
      };
    });
  }

  function updateBouwsteen(id, veld, waarde) {
    setWerkblad((prev) => ({
      ...prev,
      bouwstenen: safeArray(prev.bouwstenen).map((blok) =>
        blok.id === id ? { ...blok, [veld]: waarde } : blok
      ),
    }));
  }

  function updateBouwsteenArray(id, veld, index, waarde) {
    setWerkblad((prev) => ({
      ...prev,
      bouwstenen: safeArray(prev.bouwstenen).map((blok) => {
        if (blok.id !== id) return blok;
        const nieuweWaarden = safeArray(blok[veld]).map((item, itemIndex) =>
          itemIndex === index ? waarde : item
        );
        return { ...blok, [veld]: nieuweWaarden };
      }),
    }));
  }

  function verwijderBouwsteen(id) {
    setWerkblad((prev) => ({
      ...prev,
      bouwstenen: safeArray(prev.bouwstenen).filter((blok) => blok.id !== id),
    }));
  }

  function verplaatsBouwsteen(id, richting) {
    setWerkblad((prev) => {
      const lijst = [...safeArray(prev.bouwstenen)];
      const index = lijst.findIndex((blok) => blok.id === id);
      const nieuwIndex = index + richting;

      if (index < 0 || nieuwIndex < 0 || nieuwIndex >= lijst.length) return prev;

      const [blok] = lijst.splice(index, 1);
      lijst.splice(nieuwIndex, 0, blok);

      return { ...prev, bouwstenen: lijst };
    });
  }

  function maakVoorstelWerkblad() {
    const leerdoel =
      actieveOefening?.ditGaIkLeren ||
      "Ik leer deze oefening stap voor stap uitvoeren.";

    setWerkblad((prev) => ({
      ...prev,
      opdrachtTekst:
        prev.opdrachtTekst ||
        "Maak deze opdracht stap voor stap. Gebruik de bron, lees de tekst en vul daarna de vragen en tabel in.",
      bouwstenen: [
        {
          ...maakBouwsteen("qr"),
          titel: "Bekijk de video",
          uitleg: "Scan de QR-code en bekijk de video. Let goed op wat je nodig hebt voor de opdracht.",
          verwerkingsvraag: "Noem één ding uit de video dat belangrijk is voor deze oefening.",
        },
        {
          ...maakBouwsteen("tekst"),
          titel: "Lees de tekst",
          tekst: `Gebruik deze tekst bij het leerdoel: ${leerdoel}`,
        },
        {
          ...maakBouwsteen("vraag"),
          titel: "Vraag",
          vraag: "Wat moet je doen in deze opdracht?",
          regels: 3,
        },
        {
          ...maakBouwsteen("invultabel"),
          titel: "Invultabel",
          kolommen: ["Wat zie ik?", "Wat betekent dit?", "Wat doe ik hiermee?"],
          rijen: 3,
        },
      ],
    }));
  }

  function bewaarWerkbladBijOefening() {
    if (!actieveDeeltaak || !actieveOefening) return;

    if (typeof setDeeltaken !== "function") {
      alert("Opslaan is nog niet gekoppeld in App.jsx.");
      return;
    }

    setDeeltaken(
      alleDeeltaken.map((deeltaak) => {
        if (deeltaak.id !== actieveDeeltaak.id) return deeltaak;

        return {
          ...deeltaak,
          oefeningen: safeArray(deeltaak.oefeningen).map((oefening) => {
            if (oefening.id !== actieveOefening.id) return oefening;

            return {
              ...oefening,
              werkblad: {
                ...werkblad,
                bouwstenen: safeArray(werkblad.bouwstenen),
                hulpbronnen: safeArray(werkblad.hulpbronnen),
                bijgewerktOp: new Date().toISOString(),
              },
            };
          }),
        };
      })
    );
  }

  return (
    <div className="form-block stap7">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/text-box-edit.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />
          <h2 className="stap-titel">WerkbladLab</h2>
        </div>
      </header>

      <p className="step-intro">
        In Stap 7 bouw je per oefening één leerlingwerkblad. Het werkblad is het format;
        QR-bronnen, tekstblokken, vragen en invultabellen zijn de bouwstenen.
      </p>

      <section className="summary-box">
        <h3>Mijn oefeningen</h3>
        <p>
          Kies een deeltaak en oefening. Wil je de oefening zelf aanpassen? Ga dan terug naar Stap 6.
        </p>
        <button type="button" className="btn btn-secondary" onClick={gaNaarStap6}>
          ← Naar Stap 6
        </button>
      </section>

      <section className="summary-box werkblad-werkruimte">
        <div className="werkblad-kolom">
          <h3>Mijn deeltaken</h3>

          {alleDeeltaken.length === 0 && (
            <p className="lege-melding">
              Er zijn nog geen deeltaken. Ga terug naar Stap 6 om deeltaken te maken.
            </p>
          )}

          <div className="stap7-lijst">
            {alleDeeltaken.map((deeltaak) => {
              const actief = actieveDeeltaak?.id === deeltaak.id;
              return (
                <button
                  key={deeltaak.id}
                  type="button"
                  className={actief ? "stap7-lijstkaart actief" : "stap7-lijstkaart"}
                  onClick={() => {
                    setActieveDeeltaakId(deeltaak.id);
                    setActieveOefeningId(null);
                  }}
                >
                  <strong>{korteTitel(deeltaak.titel) || "Naamloze deeltaak"}</strong>
                  <span>{getOefeningen(deeltaak).length} oefening(en)</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="werkblad-kolom">
          <h3>Oefeningen</h3>

          {!actieveDeeltaak && <p className="lege-melding">Kies eerst een deeltaak.</p>}

          {actieveDeeltaak && oefeningen.length === 0 && (
            <p className="lege-melding">
              Deze deeltaak heeft nog geen oefeningen. Voeg oefeningen toe in Stap 6.
            </p>
          )}

          <div className="stap7-lijst">
            {oefeningen.map((oefening) => {
              const actief = actieveOefening?.id === oefening.id;
              return (
                <button
                  key={oefening.id}
                  type="button"
                  className={actief ? "stap7-lijstkaart actief" : "stap7-lijstkaart"}
                  onClick={() => setActieveOefeningId(oefening.id)}
                >
                  <strong>{korteTitel(oefening.titel) || "Nieuwe oefening"}</strong>
                  <span>{oefening.ditGaIkLeren || "Nog geen leerzin ingevuld"}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {actieveOefening && (
        <section className="summary-box werkblad-editor">
          <div className="werkblad-editor-header">
            <div>
              <h3>
                Werkblad bij: {korteTitel(actieveOefening.titel) || "Nieuwe oefening"}
              </h3>
              <p className="matchtekst">
                Deeltaak: {korteTitel(actieveDeeltaak?.titel) || "Naamloze deeltaak"}
              </p>
            </div>

            <button type="button" className="btn btn-primary" onClick={bewaarWerkbladBijOefening}>
              Werkblad opslaan
            </button>
          </div>

          <div className="werkblad-basiskaart">
            <label className="werkblad-editor-veld">
              <strong>Titel werkblad</strong>
              <input
                type="text"
                value={werkblad.titel}
                onChange={(e) => updateWerkblad("titel", e.target.value)}
                placeholder="Bijvoorbeeld: Werkblad · Observeren en rapporteren"
              />
            </label>

            <label className="werkblad-editor-veld">
              <strong>Soort opdracht</strong>
              <select
                value={werkblad.opdrachtType}
                onChange={(e) => updateWerkblad("opdrachtType", e.target.value)}
              >
                {opdrachtmateriaalTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="werkblad-routeblok">
              <strong>Voor welke route is dit werkblad bedoeld?</strong>
              <div className="route-keuze-rij">
                {routeVolgorde.map((route) => (
                  <button
                    key={route}
                    type="button"
                    className={werkblad.route === route ? "route-keuze-knop actief" : "route-keuze-knop"}
                    onClick={() => updateWerkblad("route", route)}
                  >
                    {routeLabel(route)}
                  </button>
                ))}
              </div>
            </div>

            <label className="werkblad-editor-veld">
              <strong>Wat ga ik doen?</strong>
              <textarea
                value={werkblad.opdrachtTekst}
                onChange={(e) => updateWerkblad("opdrachtTekst", e.target.value)}
                placeholder="Beschrijf hier de opdracht voor de leerling."
              />
            </label>

            <label className="werkblad-editor-veld">
              <strong>Aanpassing voor deze route</strong>
              <textarea
                value={werkblad.routeAanpassing}
                onChange={(e) => updateWerkblad("routeAanpassing", e.target.value)}
                placeholder={routeAanpassingPlaceholder(werkblad.route)}
              />
            </label>
          </div>

          <div className="lab-assistent-blok">
            <div>
              <strong>Lab-assistent</strong>
              <p>
                Laat LeertaakLab een eerste werkbladvoorstel maken met een logische volgorde:
                QR-bron, tekst, vraag en invultabel.
              </p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={maakVoorstelWerkblad}>
              🧪 Maak voorstel voor werkblad
            </button>
          </div>

          <div className="bouwstenen-editor">
            <div className="materiaalbibliotheek">
              <div className="materiaalbibliotheek-sectie">
                <h3>Werkbladonderdelen</h3>
                <p>
                  Voeg onderdelen toe aan het werkblad. Klik op een onderdeel om het toe te voegen.
                </p>

                <div className="materiaal-tegels">
                  {bouwsteenTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      className="materiaal-tegel"
                      onClick={() => voegBouwsteenToe(type.id)}
                    >
                      <img src={type.icoon} alt="" aria-hidden="true" />
                      <span>{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="materiaalbibliotheek-sectie">
                <h3>Hulpbronnen</h3>
                <p>
                  Voeg theoriekaarten, begrippenkaarten, stappenplannen en andere hulpbronnen toe.
                </p>

                <div className="materiaal-tegels">
                  {hulpbronTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      className="materiaal-tegel"
                      onClick={() => voegHulpbronToe(type.id)}
                    >
                      <img src={type.icoon} alt="" aria-hidden="true" />
                      <span>{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {safeArray(werkblad.bouwstenen).length === 0 && (
                <p className="lege-melding">
                  Nog geen werkbladonderdelen. Voeg bijvoorbeeld een QR-bron, tekstblok,
                  vraag of invultabel toe.
                </p>
              )}

              <div className="bouwstenen-lijst">
                {safeArray(werkblad.bouwstenen).map((blok, index) => (
                  <BouwsteenEditor
                    key={blok.id}
                    blok={blok}
                    index={index}
                    totaal={safeArray(werkblad.bouwstenen).length}
                    updateBouwsteen={updateBouwsteen}
                    updateBouwsteenArray={updateBouwsteenArray}
                    verwijderBouwsteen={verwijderBouwsteen}
                    verplaatsBouwsteen={verplaatsBouwsteen}
                  />
                ))}
              </div>

              {safeArray(werkblad.hulpbronnen).length > 0 && (
                <div className="hulpbronnen-lijst">
                  <h3>Mijn hulpbronnen</h3>

                  {safeArray(werkblad.hulpbronnen).map((hulpbron, index) => (
                   <HulpbronEditor
                   key={hulpbron.id}
                   hulpbron={hulpbron}
                   openHulpbronId={openHulpbronId}
                   setOpenHulpbronId={setOpenHulpbronId}
                                         index={index}
                      totaal={safeArray(werkblad.hulpbronnen).length}
                      updateHulpbron={updateHulpbron}
                      updateHulpbronArray={updateHulpbronArray}
                      updateHulpbronBegrip={updateHulpbronBegrip}
                      voegHulpbronArrayItemToe={voegHulpbronArrayItemToe}
                      verwijderHulpbron={verwijderHulpbron}
                      verplaatsHulpbron={verplaatsHulpbron}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="leerlingpreview-blok">
          <div className="leerlingpreview-kop">
           <div>
    <h3>Preview leerlingwerkboek</h3>
    <p className="preview-route-label">
      {routeLabel(werkblad.route)}
    </p>
  </div>
</div>
            <button
              type="button"
              className="preview-knop"
              onClick={() => setToonPreview(!toonPreview)}
            >
              {toonPreview ? "Preview verbergen" : "Preview bekijken"}
            </button>

            {toonPreview && (
             <DeeltaakLayoutPreview
             actieveDeeltaak={actieveDeeltaak}
             actieveOefening={actieveOefening}
             tijdelijkWerkblad={werkblad}
           />
            )}
            {toonPreview && (
  <div className="preview-opslaan">
    <button
      type="button"
      className="btn btn-primary"
      onClick={bewaarWerkbladBijOefening}
    >
      Werkblad opslaan
    </button>
  </div>
)}
          </div>
        </section>
      )}
    </div>
  );
}


function HulpbronEditor({
  hulpbron,
  index,
  totaal,
  openHulpbronId,
  setOpenHulpbronId,
  updateHulpbron,
  updateHulpbronArray,
  updateHulpbronBegrip,
  voegHulpbronArrayItemToe,
  verwijderHulpbron,
  verplaatsHulpbron,
}) {
  return (
    <div className="hulpbron-editorkaart">
      <div className="bouwsteen-editorkaart-kop hulpbron-toggle-kop">
  <button
    type="button"
    className="hulpbron-toggle"
    onClick={() =>
      setOpenHulpbronId(
        openHulpbronId === hulpbron.id ? null : hulpbron.id
      )
    }
  >
    <span>{openHulpbronId === hulpbron.id ? "▼" : "▶"}</span>
    <strong>{hulpbron.titel || hulpbronLabel(hulpbron.type)}</strong>
  </button>

  <div className="bouwsteen-acties">
    <button type="button" onClick={() => verplaatsHulpbron(hulpbron.id, -1)} disabled={index === 0}>↑</button>
    <button type="button" onClick={() => verplaatsHulpbron(hulpbron.id, 1)} disabled={index === totaal - 1}>↓</button>
    <button type="button" onClick={() => verwijderHulpbron(hulpbron.id)}>Verwijderen</button>
  </div>
</div>

{openHulpbronId === hulpbron.id && (
  <>
    <label className="werkblad-editor-veld">
      <strong>Titel</strong>
      <input
        type="text"
        value={hulpbron.titel || ""}
        onChange={(e) =>
          updateHulpbron(hulpbron.id, "titel", e.target.value)
        }
      />
    </label>

    <HulpbronVelden
      hulpbron={hulpbron}
      updateHulpbron={updateHulpbron}
      updateHulpbronArray={updateHulpbronArray}
      updateHulpbronBegrip={updateHulpbronBegrip}
      voegHulpbronArrayItemToe={voegHulpbronArrayItemToe}
    />
  </>
)}
    </div>
  );
}

function HulpbronVelden({
  hulpbron,
  updateHulpbron,
  updateHulpbronArray,
  updateHulpbronBegrip,
  voegHulpbronArrayItemToe,
}) {
  if (hulpbron.type === "theoriekaart") {
    return (
      <>
      
        <label className="werkblad-editor-veld">
          <strong>Kop</strong>
          <input
            type="text"
            value={hulpbron.kop || ""}
            onChange={(e) => updateHulpbron(hulpbron.id, "kop", e.target.value)}
            placeholder="Bijvoorbeeld: Wat moet ik weten?"
          />
        </label>

        <label className="werkblad-editor-veld">
          <strong>Theorie</strong>
          <textarea
            value={hulpbron.inhoud || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "inhoud", e.target.value)
            }
            placeholder="Schrijf hier de theorie in leerlingtaal."
          />
        </label>
      </>
    );
  }

  if (hulpbron.type === "begrippenkaart") {
    return (
      <div className="begrippen-editor">
        <strong>Begrippen</strong>

        {safeArray(hulpbron.begrippen).map((begrip, index) => (
          <div key={index} className="begrip-regel">
            <input
              type="text"
              value={begrip.begrip || ""}
              onChange={(e) =>
                updateHulpbronBegrip(hulpbron.id, index, "begrip", e.target.value)
              }
              placeholder="Begrip"
            />
            <input
              type="text"
              value={begrip.uitleg || ""}
              onChange={(e) =>
                updateHulpbronBegrip(hulpbron.id, index, "uitleg", e.target.value)
              }
              placeholder="Uitleg in leerlingtaal"
            />
            <input
              type="text"
              value={begrip.voorbeeld || ""}
              onChange={(e) =>
                updateHulpbronBegrip(
                  hulpbron.id,
                  index,
                  "voorbeeld",
                  e.target.value
                )
              }
              placeholder="Voorbeeld"
            />
          </div>
        ))}

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            voegHulpbronArrayItemToe(hulpbron.id, "begrippen", {
              begrip: "",
              uitleg: "",
              voorbeeld: "",
            })
          }
        >
          + Begrip toevoegen
        </button>
      </div>
    );
  }

  if (hulpbron.type === "stappenplan") {
    return (
      <div className="array-editor">
        <strong>Stappen</strong>

        {safeArray(hulpbron.stappen).map((stap, index) => (
          <input
            key={index}
            type="text"
            value={stap}
            onChange={(e) =>
              updateHulpbronArray(hulpbron.id, "stappen", index, e.target.value)
            }
            placeholder={`Stap ${index + 1}`}
          />
        ))}

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => voegHulpbronArrayItemToe(hulpbron.id, "stappen", "")}
        >
          + Stap toevoegen
        </button>
      </div>
    );
  }

  if (hulpbron.type === "bronkaart") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Bronnaam</strong>
          <input
            type="text"
            value={hulpbron.bronTitel || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "bronTitel", e.target.value)
            }
          />
        </label>
        <label className="werkblad-editor-veld">
          <strong>Brontekst</strong>
          <textarea
            value={hulpbron.bronTekst || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "bronTekst", e.target.value)
            }
          />
        </label>
        <label className="werkblad-editor-veld">
          <strong>Verwerkingsvraag</strong>
          <input
            type="text"
            value={hulpbron.verwerkingsvraag || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "verwerkingsvraag", e.target.value)
            }
          />
        </label>
      </>
    );
  }

  if (hulpbron.type === "kijkwijzer") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Instructie</strong>
          <textarea
            value={hulpbron.instructie || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "instructie", e.target.value)
            }
          />
        </label>

        <div className="array-editor">
          <strong>Kijkpunten</strong>
          {safeArray(hulpbron.kijkpunten).map((punt, index) => (
            <input
              key={index}
              type="text"
              value={punt}
              onChange={(e) =>
                updateHulpbronArray(
                  hulpbron.id,
                  "kijkpunten",
                  index,
                  e.target.value
                )
              }
              placeholder={`Kijkpunt ${index + 1}`}
            />
          ))}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              voegHulpbronArrayItemToe(hulpbron.id, "kijkpunten", "")
            }
          >
            + Kijkpunt toevoegen
          </button>
        </div>
      </>
    );
  }

  if (hulpbron.type === "casuskaart") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Situatie</strong>
          <textarea
            value={hulpbron.situatie || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "situatie", e.target.value)
            }
          />
        </label>

        <div className="array-editor">
          <strong>Vragen bij de casus</strong>
          {safeArray(hulpbron.vragen).map((vraag, index) => (
            <input
              key={index}
              type="text"
              value={vraag}
              onChange={(e) =>
                updateHulpbronArray(hulpbron.id, "vragen", index, e.target.value)
              }
              placeholder={`Vraag ${index + 1}`}
            />
          ))}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => voegHulpbronArrayItemToe(hulpbron.id, "vragen", "")}
          >
            + Vraag toevoegen
          </button>
        </div>
      </>
    );
  }

  if (hulpbron.type === "voorbeeldkaart") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Voorbeeld</strong>
          <textarea
            value={hulpbron.voorbeeld || ""}
            onChange={(e) =>
              updateHulpbron(hulpbron.id, "voorbeeld", e.target.value)
            }
          />
        </label>
        <label className="werkblad-editor-veld">
          <strong>Uitleg bij het voorbeeld</strong>
          <textarea
            value={hulpbron.uitleg || ""}
            onChange={(e) => updateHulpbron(hulpbron.id, "uitleg", e.target.value)}
          />
        </label>
      </>
    );
  }

  return (
    <label className="werkblad-editor-veld">
      <strong>Inhoud</strong>
      <textarea
        value={hulpbron.inhoud || ""}
        onChange={(e) => updateHulpbron(hulpbron.id, "inhoud", e.target.value)}
      />
    </label>
  );
}

function HulpbronPagina({ hulpbron }) {
  return (
    <article className="werkblad-layout-a4">
      <aside className="werkblad-layout-marge" />

      <main className="werkblad-layout-inhoud">
        <header className="werkblad-layout-header">
          <p className="werkblad-layout-label">LeertaakLab · Hulpbron</p>

          <h2 className="werkblad-titel">
            {hulpbron.titel || hulpbronLabel(hulpbron.type)}
          </h2>
        </header>

        <WerkbladPreviewSectie
          titel={hulpbronLabel(hulpbron.type)}
          icoon={hulpbronIcoon(hulpbron.type)}
        >
          <HulpbronPreviewInhoud hulpbron={hulpbron} />
        </WerkbladPreviewSectie>

        <footer className="werkblad-layout-footer">
          <span>LeertaakLab</span>
          <span>Hulpbron</span>
        </footer>
      </main>
    </article>
  );
}

function HulpbronPreviewInhoud({ hulpbron }) {
  if (hulpbron.type === "theoriekaart") {
    return (
      <>
        <h4>{hulpbron.kop || "Wat moet ik weten?"}</h4>
        <p>{hulpbron.inhoud || "Vul hier de theorie in leerlingtaal in."}</p>
      </>
    );
  }

  if (hulpbron.type === "begrippenkaart") {
    return (
      <table className="werkblad-layout-tabel">
        <thead>
          <tr>
            <th>Begrip</th>
            <th>Uitleg</th>
            <th>Voorbeeld</th>
          </tr>
        </thead>
        <tbody>
          {safeArray(hulpbron.begrippen).map((begrip, index) => (
            <tr key={index}>
              <td>{begrip.begrip || "Begrip"}</td>
              <td>{begrip.uitleg || ""}</td>
              <td>{begrip.voorbeeld || ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (hulpbron.type === "stappenplan") {
    return (
      <ol className="hulpbron-stappenlijst">
        {safeArray(hulpbron.stappen).map((stap, index) => (
          <li key={index}>{stap || `Stap ${index + 1}`}</li>
        ))}
      </ol>
    );
  }

  if (hulpbron.type === "bronkaart") {
    return (
      <>
        <h4>{hulpbron.bronTitel || "Bron"}</h4>
        <p>{hulpbron.bronTekst || "Vul hier de bron in."}</p>
        {hulpbron.verwerkingsvraag && <p>{hulpbron.verwerkingsvraag}</p>}
      </>
    );
  }

  if (hulpbron.type === "kijkwijzer") {
    return (
      <>
        <p>{hulpbron.instructie || "Gebruik deze kijkwijzer tijdens de opdracht."}</p>
        <ul className="werkblad-checklist">
          {safeArray(hulpbron.kijkpunten).map((punt, index) => (
            <li key={index}>□ {punt || `Kijkpunt ${index + 1}`}</li>
          ))}
        </ul>
      </>
    );
  }

  if (hulpbron.type === "casuskaart") {
    return (
      <>
        <p>{hulpbron.situatie || "Vul hier de casus in."}</p>
        <ol>
          {safeArray(hulpbron.vragen).map((vraag, index) => (
            <li key={index}>{vraag || `Vraag ${index + 1}`}</li>
          ))}
        </ol>
      </>
    );
  }

  if (hulpbron.type === "voorbeeldkaart") {
    return (
      <>
        <p>{hulpbron.voorbeeld || "Vul hier het voorbeeld in."}</p>
        {hulpbron.uitleg && <p>{hulpbron.uitleg}</p>}
      </>
    );
  }

  return <p>{hulpbron.inhoud || "Vul hier de hulpbron in."}</p>;
}


function BouwsteenEditor({
  blok,
  index,
  totaal,
  updateBouwsteen,
  updateBouwsteenArray,
  verwijderBouwsteen,
  verplaatsBouwsteen,
}) {
  return (
    <div className="bouwsteen-editorkaart">
      <div className="bouwsteen-editorkaart-kop">
        <div>
          <span>{bouwsteenLabel(blok.type)}</span>
          <strong>Bouwsteen {index + 1}</strong>
        </div>
        <div className="bouwsteen-acties">
          <button type="button" onClick={() => verplaatsBouwsteen(blok.id, -1)} disabled={index === 0}>
            ↑
          </button>
          <button type="button" onClick={() => verplaatsBouwsteen(blok.id, 1)} disabled={index === totaal - 1}>
            ↓
          </button>
          <button type="button" onClick={() => verwijderBouwsteen(blok.id)}>
            Verwijderen
          </button>
        </div>
      </div>

      <label className="werkblad-editor-veld">
        <strong>Titel</strong>
        <input
          type="text"
          value={blok.titel || ""}
          onChange={(e) => updateBouwsteen(blok.id, "titel", e.target.value)}
        />
      </label>

      <BouwsteenVelden
        blok={blok}
        updateBouwsteen={updateBouwsteen}
        updateBouwsteenArray={updateBouwsteenArray}
      />
    </div>
  );
}

function BouwsteenVelden({ blok, updateBouwsteen, updateBouwsteenArray }) {
  if (blok.type === "qr") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Uitleg voor leerling</strong>
          <textarea
            value={blok.uitleg || ""}
            onChange={(e) => updateBouwsteen(blok.id, "uitleg", e.target.value)}
            placeholder="Bijvoorbeeld: Bekijk deze video voordat je begint."
          />
        </label>
        <label className="werkblad-editor-veld">
          <strong>Link</strong>
          <input
            type="url"
            value={blok.url || ""}
            onChange={(e) => updateBouwsteen(blok.id, "url", e.target.value)}
            placeholder="https://..."
          />
        </label>
        <label className="werkblad-editor-veld">
          <strong>Verwerkingsvraag</strong>
          <input
            type="text"
            value={blok.verwerkingsvraag || ""}
            onChange={(e) => updateBouwsteen(blok.id, "verwerkingsvraag", e.target.value)}
            placeholder="Bijvoorbeeld: Noem drie dingen die je hebt geleerd."
          />
        </label>
      </>
    );
  }

  if (blok.type === "tekst") {
    return (
      <label className="werkblad-editor-veld">
        <strong>Tekst</strong>
        <textarea
          value={blok.tekst || ""}
          onChange={(e) => updateBouwsteen(blok.id, "tekst", e.target.value)}
          placeholder="Schrijf hier de tekst voor de leerling."
        />
      </label>
    );
  }

  if (blok.type === "vraag") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Vraag</strong>
          <input
            type="text"
            value={blok.vraag || ""}
            onChange={(e) => updateBouwsteen(blok.id, "vraag", e.target.value)}
            placeholder="Typ hier de vraag."
          />
        </label>
        <label className="werkblad-editor-veld">
          <strong>Antwoordruimte</strong>
          <select
            value={blok.regels || 3}
            onChange={(e) => updateBouwsteen(blok.id, "regels", Number(e.target.value))}
          >
            <option value={3}>3 schrijflijnen</option>
            <option value={5}>5 schrijflijnen</option>
            <option value={8}>8 schrijflijnen</option>
            <option value={10}>10 schrijflijnen</option>
          </select>
        </label>
      </>
    );
  }

  if (blok.type === "invultabel") {
    return (
      <>
        <label className="werkblad-editor-veld">
          <strong>Aantal rijen</strong>
          <select
            value={blok.rijen || 3}
            onChange={(e) => updateBouwsteen(blok.id, "rijen", Number(e.target.value))}
          >
            <option value={2}>2 rijen</option>
            <option value={3}>3 rijen</option>
            <option value={4}>4 rijen</option>
            <option value={5}>5 rijen</option>
            <option value={6}>6 rijen</option>
          </select>
        </label>
        <div className="array-editor">
          <strong>Kolomtitels</strong>
          {safeArray(blok.kolommen).map((kolom, kolomIndex) => (
            <input
              key={kolomIndex}
              type="text"
              value={kolom}
              onChange={(e) => updateBouwsteenArray(blok.id, "kolommen", kolomIndex, e.target.value)}
              placeholder={`Kolom ${kolomIndex + 1}`}
            />
          ))}
        </div>
      </>
    );
  }

  return null;
}

function DeeltaakLayoutPreview({
  actieveDeeltaak,
  actieveOefening,
  tijdelijkWerkblad,
}) {
  const oefeningen = getOefeningen(actieveDeeltaak);

  return (
    <div className="werkblad-layout-preview-scherm">
      <article className="werkblad-layout-a4">
        <aside className="werkblad-layout-marge" />

        <main className="werkblad-layout-inhoud">
          <header className="werkblad-layout-header">
            <p className="werkblad-layout-label">LeertaakLab · Deeltaak</p>

            <div className="werkblad-layout-meta">
              <span>
                Deeltaak:{" "}
                {korteTitel(actieveDeeltaak?.titel) || "Naamloze deeltaak"}
              </span>
              <span>{oefeningen.length} oefening(en)</span>
            </div>

            <h2 className="werkblad-titel">
              {korteTitel(actieveDeeltaak?.titel) || "Deeltaak"}
            </h2>

            <p className="werkblad-layout-intro">
              In deze deeltaak werk je stap voor stap aan de oefeningen. Je
              gebruikt wat je leert in de praktijkcontext van de leertaak.
            </p>
          </header>

          <WerkbladPreviewSectie
            titel="Inleiding"
            icoon="/icons/book-open-cover.svg"
          >
            <p>
              {actieveDeeltaak?.werkboek?.inleiding ||
                actieveDeeltaak?.inleiding ||
                actieveDeeltaak?.beschrijving ||
                "Je gaat aan de slag met deze deeltaak. Lees de uitleg goed door en maak daarna de oefeningen."}
            </p>
          </WerkbladPreviewSectie>
          

          {actieveDeeltaak?.werkboek?.algemeneInstructie && (
            <WerkbladPreviewSectie
              titel="Algemene instructie"
              icoon="/icons/to-do-alt.svg"
            >
              <p>{actieveDeeltaak.werkboek.algemeneInstructie}</p>
            </WerkbladPreviewSectie>
          )}

<footer className="werkblad-layout-footer">
  <span>LeertaakLab</span>
  <span>1</span>
</footer>
</main>
</article>

<ZelfanalysePagina actieveDeeltaak={actieveDeeltaak} />

<KennischeckPagina actieveDeeltaak={actieveDeeltaak} />

<MijnRoutePagina actieveDeeltaak={actieveDeeltaak} />

{oefeningen.map((oefening, index) => {
        const opgeslagenWerkblad = maakWerkbladUitOefening(oefening);

        const werkblad =
          oefening.id === actieveOefening?.id
            ? {
                ...opgeslagenWerkblad,
                ...tijdelijkWerkblad,
                bouwstenen:
                  safeArray(tijdelijkWerkblad?.bouwstenen).length > 0
                    ? safeArray(tijdelijkWerkblad.bouwstenen)
                    : safeArray(opgeslagenWerkblad.bouwstenen),
                hulpbronnen:
                  safeArray(tijdelijkWerkblad?.hulpbronnen).length > 0
                    ? safeArray(tijdelijkWerkblad.hulpbronnen)
                    : safeArray(opgeslagenWerkblad.hulpbronnen),
              }
            : opgeslagenWerkblad;

        return (
          <article key={oefening.id} className="werkblad-layout-a4">
            <aside className="werkblad-layout-marge" />

            <main className="werkblad-layout-inhoud">
              <header className="werkblad-layout-header">
                <p className="werkblad-layout-label">
                  LeertaakLab · Oefening {index + 1}
                </p>

                <div className="werkblad-layout-meta">
                  <span>
                    Deeltaak:{" "}
                    {korteTitel(actieveDeeltaak?.titel) ||
                      "Naamloze deeltaak"}
                  </span>
                  <span>Route: {routeLabel(werkblad.route)}</span>
                </div>

                <h2 className="werkblad-titel">
                  {korteTitel(oefening.titel) || `Oefening ${index + 1}`}
                </h2>
              </header>

              <WerkbladPreviewSectie
                titel="Dit ga ik leren"
                icoon="/icons/target.svg"
              >
                <p>
                  {oefening.ditGaIkLeren ||
                    "Ik oefen met kennis en vaardigheden die ik nodig heb voor de leertaak."}
                </p>
              </WerkbladPreviewSectie>

              <WerkbladPreviewSectie
                titel="Wat ga ik doen?"
                icoon="/icons/to-do-alt.svg"
              >
                <p>
                  {werkblad.opdrachtTekst ||
                    "Maak de opdracht stap voor stap."}
                </p>
              </WerkbladPreviewSectie>
              {safeArray(werkblad.hulpbronnen).length > 0 && (
  <WerkbladPreviewSectie
    titel="Hulpbronnen die ik kan gebruiken"
    icoon="/icons/book-open-cover.svg"
  >
    <p>
      Gebruik deze kaarten als je extra uitleg, voorbeelden of stappen nodig hebt.
    </p>

    <ul className="werkblad-checklist">
      {safeArray(werkblad.hulpbronnen).map((hulpbron) => (
        <li key={hulpbron.id}>
          □ {hulpbron.titel || hulpbronLabel(hulpbron.type)}
        </li>
      ))}
    </ul>
  </WerkbladPreviewSectie>
)}
              {werkblad.routeAanpassing && (
                <WerkbladPreviewSectie
                  titel="Mijn route"
                  icoon="/icons/compass-alt.svg"
                >
                  <p>{werkblad.routeAanpassing}</p>
                </WerkbladPreviewSectie>
              )}
{safeArray(werkblad.bouwstenen).map((blok) => (
                <WerkbladBouwsteenPreview key={blok.id} blok={blok} />
              ))}

              <WerkbladPreviewSectie
                titel="Wat lever ik in?"
                icoon="/icons/task-checklist.svg"
              >
                <p>
                  {oefening.bewijs ||
                    "Lever je werkblad of opdracht in bij je docent."}
                </p>
              </WerkbladPreviewSectie>

              <footer className="werkblad-layout-footer">
                <span>LeertaakLab</span>
                <span>{index + 2}</span>
              </footer>
            </main>
          </article>
        );
      })}

      <BijlagenPagina
        oefeningen={oefeningen}
        actieveOefening={actieveOefening}
        tijdelijkWerkblad={tijdelijkWerkblad}
      />
    </div>
  );
}

function BijlagenPagina({
  oefeningen,
  actieveOefening,
  tijdelijkWerkblad,
}) {
  const alleHulpbronnen = [];

  oefeningen.forEach((oefening) => {
    const opgeslagenWerkblad = maakWerkbladUitOefening(oefening);

    const werkblad =
      oefening.id === actieveOefening?.id
        ? {
            ...opgeslagenWerkblad,
            ...tijdelijkWerkblad,
            hulpbronnen:
              safeArray(tijdelijkWerkblad?.hulpbronnen).length > 0
                ? safeArray(tijdelijkWerkblad.hulpbronnen)
                : safeArray(opgeslagenWerkblad.hulpbronnen),
          }
        : opgeslagenWerkblad;

    safeArray(werkblad.hulpbronnen).forEach((hulpbron) => {
      alleHulpbronnen.push({
        ...hulpbron,
        id: `${oefening.id}-${hulpbron.id}`,
      });
    });
  });

  if (alleHulpbronnen.length === 0) return null;

  return (
    <>
      <article className="werkblad-layout-a4">
        <aside className="werkblad-layout-marge" />

        <main className="werkblad-layout-inhoud">
          <header className="werkblad-layout-header">
            <p className="werkblad-layout-label">LeertaakLab · Bijlagen</p>

            <h2 className="werkblad-titel">Bijlagen</h2>

            <p className="werkblad-layout-intro">
              In de bijlagen vind je hulpbronnen die je kunt gebruiken bij de oefeningen,
              zoals theoriekaarten, begrippenkaarten, stappenplannen, bronkaarten,
              kijkwijzers, casuskaarten en voorbeeldkaarten.
            </p>
          </header>

          <WerkbladPreviewSectie
            titel="Overzicht hulpbronnen"
            icoon="/icons/book-open-cover.svg"
          >
            <ul className="werkblad-checklist">
              {alleHulpbronnen.map((hulpbron) => (
                <li key={`overzicht-${hulpbron.id}`}>
                  □ {hulpbron.titel || hulpbronLabel(hulpbron.type)}
                </li>
              ))}
            </ul>
          </WerkbladPreviewSectie>

          <footer className="werkblad-layout-footer">
            <span>LeertaakLab</span>
            <span>Bijlagen</span>
          </footer>
        </main>
      </article>

      {alleHulpbronnen.map((hulpbron) => (
        <HulpbronPagina
          key={`bijlage-${hulpbron.id}`}
          hulpbron={hulpbron}
        />
      ))}
    </>
  );
}

function ZelfanalysePagina({ actieveDeeltaak }) {
  const items = safeArray(actieveDeeltaak?.checkIn?.items);

  return (
    <article className="werkblad-layout-a4">
      <aside className="werkblad-layout-marge" />

      <main className="werkblad-layout-inhoud">
        <header className="werkblad-layout-header">
          <p className="werkblad-layout-label">LeertaakLab · Zelfanalyse</p>
        </header>

        <WerkbladPreviewSectie
          titel="Wat kan ik al?"
          icoon="/icons/task-checklist.svg"
        >
          <p>
            Kruis per zin aan wat het beste bij jou past. Dit helpt om te bepalen
            welke route je gaat volgen.
          </p>

          <table className="zelfanalyse-tabel">
            <thead>
              <tr>
                <th>Nr.</th>
                <th>Ik kan...</th>
                <th>Nog niet</th>
                <th>Met hulp</th>
                <th>Zelfstandig</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={item.id || index}>
                  <td>{index + 1}</td>
                  <td>{item.tekst || item.label || item.titel || "Ik kan..."}</td>
                  <td>□</td>
                  <td>□</td>
                  <td>□</td>
                </tr>
              ))}
            </tbody>
          </table>
        </WerkbladPreviewSectie>

        <footer className="werkblad-layout-footer">
          <span>LeertaakLab</span>
          <span>Zelfanalyse</span>
        </footer>
      </main>
    </article>
  );
}

function KennischeckPagina({ actieveDeeltaak }) {
  const vragen = safeArray(actieveDeeltaak?.checkIn?.startcheck);

  return (
    <article className="werkblad-layout-a4">
      <aside className="werkblad-layout-marge" />

      <main className="werkblad-layout-inhoud">
        <header className="werkblad-layout-header">
          <p className="werkblad-layout-label">LeertaakLab · Kennischeck</p>
        </header>

        <WerkbladPreviewSectie
          titel="Wat weet ik al?"
          icoon="/icons/assessment.svg"
        >
          <p>
            Beantwoord de vragen zo goed mogelijk. Schrijf in je eigen woorden.
          </p>

          <div className="kennischeck-lijst">
            {vragen.map((vraag, index) => (
              <div key={vraag.id || index} className="kennischeck-vraag">
                <strong>
                  {index + 1}. {vraag.vraag || vraag.tekst || "Vraag"}
                </strong>

                <WerkbladSchrijflijnen aantal={4} />
              </div>
            ))}
          </div>
        </WerkbladPreviewSectie>

        <footer className="werkblad-layout-footer">
          <span>LeertaakLab</span>
          <span>Kennischeck</span>
        </footer>
      </main>
    </article>
  );
}

function MijnRoutePagina({ actieveDeeltaak }) {
  const route = actieveDeeltaak?.checkIn?.route || {};

  return (
    <article className="werkblad-layout-a4">
      <aside className="werkblad-layout-marge" />

      <main className="werkblad-layout-inhoud">
        <header className="werkblad-layout-header">
          <p className="werkblad-layout-label">LeertaakLab · Mijn route</p>
        </header>

        <WerkbladPreviewSectie
          titel="Welke route kies ik?"
          icoon="/icons/compass-alt.svg"
        >
          <p>
            Bekijk de uitkomst van je zelfanalyse en kennischeck. Kies daarna de
            route die het beste bij jou past.
          </p>
        </WerkbladPreviewSectie>

        <div className="route-keuze-werkboek">
          <div className="route-regel">
          <p className="route-titel">
  <span>Extra hulp</span>
</p>
            <p>
              {route.extraHulp ||
                "Kies deze route als je nog extra uitleg, voorbeelden of kleine stappen nodig hebt."}
            </p>
          </div>

          <div className="route-regel">
          <p className="route-titel">
  <span>Ik ga oefenen</span>
</p>
            <p>
              {route.basis ||
                "Kies deze route als je zelfstandig kunt oefenen met gewone ondersteuning."}
            </p>
          </div>

          <div className="route-regel">
          <p className="route-titel">
   <span>Uitdaging</span>
</p>
            <p>
              {route.uitdaging ||
                "Kies deze route als je meer uitdaging wilt of zelfstandiger kunt werken."}
            </p>
          </div>

          <div className="route-keuze-vak">
            <strong>Mijn gekozen route:</strong>
            <WerkbladSchrijflijnen aantal={1} />
            <div className="route-docent-afspraak">
  <strong>Afgesproken met mijn docent:</strong>
  <WerkbladSchrijflijnen aantal={3} />
</div>
          </div>
        </div>

        <footer className="werkblad-layout-footer">
          <span>LeertaakLab</span>
          <span>Mijn route</span>
        </footer>
      </main>
    </article>
  );
}

function WerkbladBouwsteenPreview({ blok }) {
  return (
    <WerkbladPreviewSectie
      titel={blok.titel || bouwsteenLabel(blok.type)}
      icoon={bouwsteenIcoon(blok.type)}
    >
      {renderBouwsteenPreview(blok)}
    </WerkbladPreviewSectie>
  );
}

function renderBouwsteenPreview(blok) {
  if (blok.type === "qr") {
    return (
      <div className="werkblad-qr-preview">
        <div className="qr-placeholder">QR</div>
        <div>
          <p>{blok.uitleg || "Scan de QR-code of gebruik de link."}</p>
          {blok.url && <p className="qr-url">{blok.url}</p>}
          {blok.verwerkingsvraag && <p>{blok.verwerkingsvraag}</p>}
        </div>
      </div>
    );
  }

  if (blok.type === "tekst") {
    return <p>{blok.tekst || "Vul hier de tekst voor de leerling in."}</p>;
  }

  if (blok.type === "vraag") {
    return (
      <div className="werkblad-layout-vraagblok">
        <p className="werkblad-layout-vraag">
          {blok.vraag || "Typ hier de vraag."}
        </p>
        <WerkbladSchrijflijnen aantal={blok.regels || 3} />
      </div>
    );
  }

  if (blok.type === "invultabel") {
    return (
      <table className="werkblad-layout-tabel">
        <thead>
          <tr>
            {safeArray(blok.kolommen).map((kolom, index) => (
              <th key={index}>{kolom || `Kolom ${index + 1}`}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: blok.rijen || 3 }).map((_, rijIndex) => (
            <tr key={rijIndex}>
              {safeArray(blok.kolommen).map((_, kolomIndex) => (
                <td key={kolomIndex}></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return null;
}

function WerkbladPreviewSectie({ titel, icoon, children }) {
  return (
    <section className="werkblad-layout-sectie">
      <div className="werkblad-layout-icoonvlak">
        {icoon && <img src={icoon} alt="" aria-hidden="true" />}
      </div>
      <div className="werkblad-layout-accent"></div>
      <div className="werkblad-layout-sectie-inhoud">
        <h3 className="werkblad-sectietitel">{titel}</h3>
        {children}
      </div>
    </section>
  );
}

function WerkbladSchrijflijnen({ aantal = 3 }) {
  return (
    <div className="werkblad-layout-schrijflijnen">
      {Array.from({ length: aantal }).map((_, index) => (
        <span key={index}></span>
      ))}
    </div>
  );
}