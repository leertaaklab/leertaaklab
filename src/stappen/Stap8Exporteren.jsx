import { useMemo, useRef, useState } from "react";
import "./Stap8Exporteren.css";
import leertaaklabLogo from "../assets/leertaaklab-logo.png";


function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function tekst(value, fallback = "") {
  if (value === null || value === undefined) return fallback;
  const stringValue = String(value).trim();
  return stringValue || fallback;
}

function korteTitel(titel = "") {
  return String(titel)
    .replace(/^Deeltaak\s+\d+\s*·\s*/i, "")
    .replace(/^Oefening\s+\d+\s*·\s*/i, "")
    .trim();
}


function tekstgrootteClass(tekstgrootte) {
  if (tekstgrootte === "compact") return "tekst-compact";
  if (tekstgrootte === "ruim") return "tekst-ruim";
  return "tekst-standaard";
}

function lettertypeWaarde(lettertype) {
  if (lettertype === "Source Sans Pro") {
    return '"Source Sans 3", "Source Sans Pro", Arial, sans-serif';
  }

  if (lettertype === "Atkinson Hyperlegible") {
    return '"Atkinson Hyperlegible", Arial, sans-serif';
  }

  if (lettertype === "Calibri") {
    return 'Calibri, Arial, sans-serif';
  }

  return 'Aptos, Calibri, Arial, sans-serif';
}



function haalHulpbronnen(oefening) {
  return [
    ...safeArray(oefening?.werkblad?.hulpbronnen),
    ...safeArray(oefening?.hulpbronnen),
  ];
}

function haalWerkbladOnderdelen(oefening) {
  return [
    ...safeArray(oefening?.werkblad?.onderdelen),
    ...safeArray(oefening?.werkbladOnderdelen),
    ...safeArray(oefening?.onderdelen),
  ];
}

function tekstUitObject(item, velden = []) {
  for (const veld of velden) {
    if (tekst(item?.[veld])) return tekst(item[veld]);
  }

  return "";
}

function waardeAlsRegels(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => tekst(item?.tekst || item?.label || item?.titel || item))
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\n+/)
      .map((regel) => tekst(regel))
      .filter(Boolean);
  }

  if (value && typeof value === "object") {
    return [
      tekst(
        value.tekst ||
          value.label ||
          value.titel ||
          value.beschrijving ||
          value.inhoud
      ),
    ].filter(Boolean);
  }

  return [];
}

function toonbareWaarde(value) {
  if (value === null || value === undefined || value === "") return "";

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return tekst(item);

        return tekst(
          item?.label ||
            item?.titel ||
            item?.naam ||
            item?.vak ||
            item?.tekst ||
            item?.waarde ||
            item
        );
      })
      .filter(Boolean)
      .join(", ");
  }

  if (typeof value === "object") {
    return tekst(
      value.label ||
        value.titel ||
        value.naam ||
        value.tekst ||
        value.waarde ||
        value.beschrijving
    );
  }

  return tekst(value);
}

function prettigeLabel(veld) {
  const labels = {
    titel: "Titel",
    vraagstuk: "Vraagstuk",
    probleemstelling: "Vraagstuk",
    praktijkcontext: "Praktijkcontext",
    praktijkcontexten: "Praktijkcontext",
    context: "Context",
    doelgroep: "Doelgroep",
    doelgroepOmschrijving: "Doelgroep",
    leerjaar: "Leerjaar",
    niveau: "Niveau",
    leerweg: "Leerweg",
    klas: "Klas",
    schooltype: "Schooltype",
    profiel: "Profiel",
    profielvak: "Profielvak",
    sector: "Sector",
    vakken: "Vakgebieden",
    vakgebieden: "Vakgebieden",
    modules: "Modules",
    profielModules: "Profielmodules",
    periode: "Periode",
    duur: "Duur",
    locatie: "Locatie",
    school: "School",
    opdrachtgever: "Opdrachtgever",
    beroepscontext: "Beroepscontext",
    eindproduct: "Eindproduct",
    bewijs: "Bewijs van leren",
    opbrengst: "Opbrengst",
    bedoeling: "Bedoeling",
    aanleiding: "Aanleiding",
  };

  if (labels[veld]) return labels[veld];

  return String(veld)
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function maakBasisgegevensRegels(basisgegevens = {}, velden = []) {
  return velden
    .map((veld) => ({
      label: prettigeLabel(veld),
      waarde: toonbareWaarde(basisgegevens?.[veld]),
    }))
    .filter((regel) => tekst(regel.waarde));
}

function maakExtraBasisgegevensRegels(basisgegevens = {}, alGebruikt = []) {
  const overslaan = new Set([
    ...alGebruikt,
    "inleiding",
    "checkIn",
    "checkin",
    "ikKanZinnen",
    "startcheck",
    "startCheck",
    "samenstelling",
  ]);

  return Object.entries(basisgegevens)
    .filter(([veld, value]) => !overslaan.has(veld) && tekst(toonbareWaarde(value)))
    .map(([veld, value]) => ({
      label: prettigeLabel(veld),
      waarde: toonbareWaarde(value),
    }));
}


function blobNaarDataUri(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);

    reader.readAsDataURL(blob);
  });
}

async function afbeeldingNaarDataUri(src) {
  if (!src || src.startsWith("data:")) return src;

  try {
    const response = await fetch(src);

    if (!response.ok) return src;

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("image/svg")) {
      const svgTekst = await response.text();

      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgTekst)}`;
    }

    const blob = await response.blob();
    const dataUri = await blobNaarDataUri(blob);

    return dataUri || src;
  } catch {
    return src;
  }
}

async function prepareerAfbeeldingenVoorPdf(root) {
  const afbeeldingen = Array.from(root?.querySelectorAll("img") || []);

  await Promise.all(
    afbeeldingen.map(async (afbeelding) => {
      const huidigPad =
        afbeelding.getAttribute("src") || afbeelding.currentSrc || "";

      if (!huidigPad || huidigPad.startsWith("data:")) return;

      const dataUri = await afbeeldingNaarDataUri(huidigPad);

      if (dataUri && dataUri !== huidigPad) {
        afbeelding.setAttribute("src", dataUri);
      }
    })
  );
}

async function wachtOpAfbeeldingen(root) {
  const afbeeldingen = Array.from(root?.querySelectorAll("img") || []);

  await Promise.all(
    afbeeldingen.map(
      (afbeelding) =>
        new Promise((resolve) => {
          if (afbeelding.complete) {
            resolve();
            return;
          }

          afbeelding.onload = resolve;
          afbeelding.onerror = resolve;
        })
    )
  );
}


const kleurOpties = [
  { id: "goud", label: "Goud", waarde: "#c9a227" },
  { id: "groen", label: "Groen", waarde: "#5f7f52" },
  { id: "blauw", label: "Blauw", waarde: "#4f6f8f" },
  { id: "paars", label: "Paars", waarde: "#76608a" },
  { id: "rood", label: "Rood", waarde: "#9b4f4f" },
  { id: "eigen", label: "Eigen kleur", waarde: "" },
];

const lettertypeOpties = [
  "Aptos",
  "Calibri",
  "Source Sans Pro",
  "Atkinson Hyperlegible",
];

const tekstgrootteOpties = [
  { id: "compact", label: "Compact", omschrijving: "Meer tekst op één pagina" },
  { id: "standaard", label: "Standaard", omschrijving: "Aanbevolen werkboekopmaak" },
  { id: "ruim", label: "Ruim", omschrijving: "Grotere tekst en meer witruimte" },
];

function deeltaakPrintKey(deeltaak, index) {
  return String(deeltaak?.id || deeltaak?.titel || `deeltaak-${index}`);
}

const standaardSamenstelling = {
  voorblad: true,
  colofon: true,
  inhoudsopgave: true,
  inleiding: true,
  checkin: true,
  startcheck: true,
  mijnRoute: true,
  oefeningen: true,
  bijlagen: true,
};

export default function Stap8Exporteren({ basisgegevens = {}, deeltaken = [] }) {
  const standaardTitel =
    basisgegevens.vraagstuk ||
    korteTitel(deeltaken?.[0]?.titel) ||
    "Titel van het werkboek";

  const standaardOndertitel =
    basisgegevens.praktijkcontexten?.[0] ||
    basisgegevens.praktijkcontext ||
    "Praktijkcontext";

  const [instellingen, setInstellingen] = useState({
    titel: standaardTitel,
    ondertitel: standaardOndertitel,
    toonVakken: true,

    kleurKeuze: "goud",
    kleur: "#c9a227",
    eigenKleur: "#c9a227",

    lettertype: "Aptos",
    tekstgrootte: "standaard",

    schoollogo: null,
    schoollogoPreview: "",
    bannerFoto: null,
    bannerFotoPreview: "",

    leerlingNaam: "",
    leerjaar: tekst(
      basisgegevens.leerjaar ||
        basisgegevens.klas ||
        basisgegevens.niveau ||
        basisgegevens.niveaus
    ),
    route: "",

    auteurs: [""],
    school: "",
    versie: "1.0",
    laatstBijgewerkt: new Date().toLocaleDateString("nl-NL"),

    samenstelling: standaardSamenstelling,
  });

  const [exportStatus, setExportStatus] = useState("idle");
  const [exportMelding, setExportMelding] = useState("");
  const [openBlok, setOpenBlok] = useState("voorblad");
  const [printDeeltaken, setPrintDeeltaken] = useState({});

  const voorbladPreviewRef = useRef(null);
  const colofonPreviewRef = useRef(null);
  const werkboekPdfRef = useRef(null);

  const vakken = safeArray(basisgegevens.vakken);

  const actieveKleur =
    instellingen.kleurKeuze === "eigen"
      ? instellingen.eigenKleur
      : instellingen.kleur;

  const aantalOefeningen = useMemo(
    () =>
      safeArray(deeltaken).reduce(
        (totaal, deeltaak) =>
          totaal + safeArray(deeltaak.oefeningen).length,
        0
      ),
    [deeltaken]
  );

  const alleBijlagen = useMemo(() => {
    const bijlagen = [];

    safeArray(deeltaken).forEach((deeltaak) => {
      safeArray(deeltaak.oefeningen).forEach((oefening) => {
        haalHulpbronnen(oefening).forEach((hulpbron) => {
          bijlagen.push({
            ...hulpbron,
            deeltaakTitel: deeltaak.titel,
            oefeningTitel: oefening.titel,
          });
        });
      });
    });

    return bijlagen;
  }, [deeltaken]);

  const tePrintenDeeltaken = useMemo(
    () =>
      safeArray(deeltaken).filter((deeltaak, index) => {
        const key = deeltaakPrintKey(deeltaak, index);
        return printDeeltaken[key] !== false;
      }),
    [deeltaken, printDeeltaken]
  );

  const tePrintenBijlagen = useMemo(() => {
    const bijlagen = [];

    safeArray(tePrintenDeeltaken).forEach((deeltaak) => {
      safeArray(deeltaak.oefeningen).forEach((oefening) => {
        haalHulpbronnen(oefening).forEach((hulpbron) => {
          bijlagen.push({
            ...hulpbron,
            deeltaakTitel: deeltaak.titel,
            oefeningTitel: oefening.titel,
          });
        });
      });
    });

    return bijlagen;
  }, [tePrintenDeeltaken]);


  function updateInstelling(veld, waarde) {
    setInstellingen((prev) => ({
      ...prev,
      [veld]: waarde,
    }));
  }

  function updateSamenstelling(veld, waarde) {
    setInstellingen((prev) => ({
      ...prev,
      samenstelling: {
        ...prev.samenstelling,
        [veld]: waarde,
      },
    }));
  }

  function kiesKleur(optie) {
    setInstellingen((prev) => ({
      ...prev,
      kleurKeuze: optie.id,
      kleur: optie.id === "eigen" ? prev.kleur : optie.waarde,
    }));
  }

  function verwerkAfbeelding(veld, previewVeld, bestand) {
    if (!bestand) return;

    const url = URL.createObjectURL(bestand);

    setInstellingen((prev) => ({
      ...prev,
      [veld]: bestand,
      [previewVeld]: url,
    }));
  }

  function updateAuteur(index, waarde) {
    setInstellingen((prev) => ({
      ...prev,
      auteurs: safeArray(prev.auteurs).map((auteur, i) =>
        i === index ? waarde : auteur
      ),
    }));
  }

  function voegAuteurToe() {
    setInstellingen((prev) => ({
      ...prev,
      auteurs: [...safeArray(prev.auteurs), ""],
    }));
  }

  function verwijderAuteur(index) {
    setInstellingen((prev) => ({
      ...prev,
      auteurs: safeArray(prev.auteurs).filter((_, i) => i !== index),
    }));
  }

  function wisselOpenBlok(blok) {
    setOpenBlok((huidig) => (huidig === blok ? "" : blok));
  }

  function updatePrintDeeltaak(deeltaak, index, waarde) {
    const key = deeltaakPrintKey(deeltaak, index);

    setPrintDeeltaken((prev) => ({
      ...prev,
      [key]: Boolean(waarde),
    }));
  }

  function selecteerAlleDeeltaken(waarde) {
    const nieuweSelectie = {};

    safeArray(deeltaken).forEach((deeltaak, index) => {
      nieuweSelectie[deeltaakPrintKey(deeltaak, index)] = Boolean(waarde);
    });

    setPrintDeeltaken(nieuweSelectie);
  }

  // Later vervangen door server-PDF:
  // dezelfde .pdf-export-container kan dan via een API door Playwright/Chromium
  // als echte PDF worden gerenderd, zonder html2canvas.
  async function printWerkboekPdf(modus = "werkboek") {
    const isPreview = modus === "preview";

    setExportStatus("bezig");
    setExportMelding(
      isPreview
        ? "Preview wordt klaargezet. Kies daarna 'Opslaan als PDF'."
        : "Werkboek wordt klaargezet. Kies daarna 'Opslaan als PDF'."
    );

    try {
      const container = werkboekPdfRef.current;

      if (!container) {
        throw new Error("Er is geen werkboekpreview gevonden om te printen.");
      }

      await prepareerAfbeeldingenVoorPdf(container);
      await wachtOpAfbeeldingen(container);

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      const printClass = isPreview
        ? "print-stap8-preview"
        : "print-stap8-werkboek";

      const cleanup = () => {
        document.body.classList.remove("print-stap8-preview");
        document.body.classList.remove("print-stap8-werkboek");
        window.removeEventListener("afterprint", cleanup);

        setExportStatus("klaar");
        setExportMelding(
          "Kies in het printvenster voor 'Opslaan als PDF'. Dit is nu de scherpe exportroute: preview = PDF."
        );
      };

      document.body.classList.remove("print-stap8-preview");
      document.body.classList.remove("print-stap8-werkboek");
      document.body.classList.add(printClass);

      window.addEventListener("afterprint", cleanup, { once: true });

      setTimeout(() => {
        window.print();
      }, 80);
    } catch (error) {
      console.error(error);
      document.body.classList.remove("print-stap8-preview");
      document.body.classList.remove("print-stap8-werkboek");

      setExportStatus("fout");
      setExportMelding(
        "De preview kon niet worden klaargezet. Controleer of de werkboekpreview geladen is."
      );
    }
  }

  async function exporteerPreviewPdf() {
    await printWerkboekPdf("preview");
  }

  async function exporteerVolledigWerkboekPdf() {
    await printWerkboekPdf("werkboek");
  }



  return (
    <div className="stap8">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/file-export.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />
          <h2 className="stap-titel">Exporteren</h2>
        </div>
      </header>

      <p className="step-intro">
        Maak van je ontwerp een leerlingwerkboek als PDF. Word-export,
        docentenhandleiding, antwoordmodel en PowerPoint komen later.
      </p>

      <section className="stap8-overzicht-compact" aria-label="Exportproducten">
        <div>
          <strong>Nu beschikbaar</strong>
          <span>Leerlingwerkboek als PDF</span>
        </div>

        <div>
          <strong>Later</strong>
          <span>Word · docentenhandleiding · antwoordmodel · startpresentatie</span>
        </div>
      </section>

      <section className="stap8-layout">
        <div className="stap8-paneel">
          <InklapBlok
            titel="Voorblad instellen"
            open={openBlok === "voorblad"}
            onToggle={() => wisselOpenBlok("voorblad")}
          >
            <label className="stap8-veld">
              <strong>Titel werkboek</strong>
              <input
                type="text"
                value={instellingen.titel}
                onChange={(e) => updateInstelling("titel", e.target.value)}
                placeholder="Bijvoorbeeld: Kennismaking met de doelgroep"
              />
            </label>

            <label className="stap8-veld">
              <strong>Praktijkcontext / ondertitel</strong>
              <input
                type="text"
                value={instellingen.ondertitel}
                onChange={(e) => updateInstelling("ondertitel", e.target.value)}
                placeholder="Bijvoorbeeld: Het Zorgerf Putten"
              />
            </label>

            <div className="stap8-drie-kolommen">
              <label className="stap8-veld">
                <strong>Naam leerling</strong>
                <input
                  type="text"
                  value={instellingen.leerlingNaam}
                  onChange={(e) =>
                    updateInstelling("leerlingNaam", e.target.value)
                  }
                  placeholder="Leeg laten voor invullijn"
                />
              </label>

              <label className="stap8-veld">
                <strong>Leerjaar / klas</strong>
                <input
                  type="text"
                  value={instellingen.leerjaar}
                  onChange={(e) => updateInstelling("leerjaar", e.target.value)}
                  placeholder="Bijv. leerjaar 3"
                />
              </label>

              <label className="stap8-veld">
                <strong>Route</strong>
                <input
                  type="text"
                  value={instellingen.route}
                  onChange={(e) => updateInstelling("route", e.target.value)}
                  placeholder="Extra hulp / basis / uitdaging"
                />
              </label>
            </div>

            <label className="stap8-checkbox">
              <input
                type="checkbox"
                checked={instellingen.toonVakken}
                onChange={(e) =>
                  updateInstelling("toonVakken", e.target.checked)
                }
              />
              <span>Vakgebieden tonen op het voorblad</span>
            </label>

            <div className="stap8-upload-rij">
              <label className="stap8-upload">
                <strong>Schoollogo</strong>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    verwerkAfbeelding(
                      "schoollogo",
                      "schoollogoPreview",
                      e.target.files?.[0]
                    )
                  }
                />
              </label>

              <label className="stap8-upload">
                <strong>Bannerfoto</strong>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    verwerkAfbeelding(
                      "bannerFoto",
                      "bannerFotoPreview",
                      e.target.files?.[0]
                    )
                  }
                />
              </label>
            </div>
          </InklapBlok>

          <InklapBlok
            titel="Werkboekstijl"
            open={openBlok === "stijl"}
            onToggle={() => wisselOpenBlok("stijl")}
          >
            <div className="kleur-keuzes">
              {kleurOpties.map((kleur) => (
                <button
                  key={kleur.id}
                  type="button"
                  className={
                    instellingen.kleurKeuze === kleur.id
                      ? "kleur-keuze actief"
                      : "kleur-keuze"
                  }
                  onClick={() => kiesKleur(kleur)}
                >
                  <span
                    className="kleur-bol"
                    style={{
                      backgroundColor:
                        kleur.id === "eigen"
                          ? instellingen.eigenKleur
                          : kleur.waarde,
                    }}
                  />
                  {kleur.label}
                </button>
              ))}
            </div>

            {instellingen.kleurKeuze === "eigen" && (
              <label className="stap8-veld eigen-kleur-veld">
                <strong>Kies eigen kleur</strong>
                <input
                  type="color"
                  value={instellingen.eigenKleur}
                  onChange={(e) =>
                    updateInstelling("eigenKleur", e.target.value)
                  }
                />
              </label>
            )}

            <div className="stap8-twee-kolommen">
              <label className="stap8-veld">
                <strong>Lettertype</strong>
                <select
                  value={instellingen.lettertype}
                  onChange={(e) =>
                    updateInstelling("lettertype", e.target.value)
                  }
                >
                  {lettertypeOpties.map((lettertype) => (
                    <option key={lettertype} value={lettertype}>
                      {lettertype}
                    </option>
                  ))}
                </select>
              </label>

              <label className="stap8-veld">
                <strong>Tekstgrootte</strong>
                <select
                  value={instellingen.tekstgrootte}
                  onChange={(e) =>
                    updateInstelling("tekstgrootte", e.target.value)
                  }
                >
                  {tekstgrootteOpties.map((optie) => (
                    <option key={optie.id} value={optie.id}>
                      {optie.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <p className="stap8-hint">
              Compact = meer tekst op één pagina. Ruim = grotere leesbaarheid
              en meer witruimte.
            </p>
          </InklapBlok>

          <InklapBlok
            titel="Colofon"
            open={openBlok === "colofon"}
            onToggle={() => wisselOpenBlok("colofon")}
          >
            <div className="stap8-veld">
              <strong>Auteur(s)</strong>

              {safeArray(instellingen.auteurs).map((auteur, index) => (
                <div key={index} className="auteur-regel">
                  <input
                    type="text"
                    value={auteur}
                    onChange={(e) => updateAuteur(index, e.target.value)}
                    placeholder={`Auteur ${index + 1}`}
                  />

                  {safeArray(instellingen.auteurs).length > 1 && (
                    <button
                      type="button"
                      onClick={() => verwijderAuteur(index)}
                    >
                      Verwijderen
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                className="btn btn-secondary auteur-toevoegen"
                onClick={voegAuteurToe}
              >
                Auteur toevoegen
              </button>
            </div>

            <label className="stap8-veld">
              <strong>School</strong>
              <input
                type="text"
                value={instellingen.school}
                onChange={(e) => updateInstelling("school", e.target.value)}
                placeholder="Naam school"
              />
            </label>

            <div className="stap8-twee-kolommen">
              <label className="stap8-veld">
                <strong>Versie</strong>
                <input
                  type="text"
                  value={instellingen.versie}
                  onChange={(e) => updateInstelling("versie", e.target.value)}
                />
              </label>

              <label className="stap8-veld">
                <strong>Laatst bijgewerkt</strong>
                <input
                  type="text"
                  value={instellingen.laatstBijgewerkt}
                  onChange={(e) =>
                    updateInstelling("laatstBijgewerkt", e.target.value)
                  }
                />
              </label>
            </div>
          </InklapBlok>

          <InklapBlok
            titel="Werkboek samenstellen"
            open={openBlok === "samenstelling"}
            onToggle={() => wisselOpenBlok("samenstelling")}
          >
            <p className="stap8-hint">
              Het werkboek wordt opgebouwd per deeltaak. Elke deeltaak kan een
              eigen zelfanalyse, kennischeck, Mijn route en oefeningen krijgen.
            </p>

            <div className="samenstelling-lijst">
              {[
                ["voorblad", "Voorblad"],
                ["colofon", "Colofon"],
                ["inhoudsopgave", "Inhoudsopgave"],
                ["inleiding", "Inleiding"],
                ["checkin", "Zelfanalyse per deeltaak"],
                ["startcheck", "Kennischeck per deeltaak"],
                ["mijnRoute", "Mijn route per deeltaak"],
                ["oefeningen", "Deeltaken en oefeningen"],
                ["bijlagen", "Bijlagen"],
              ].map(([veld, label]) => (
                <label key={veld} className="samenstelling-regel">
                  <input
                    type="checkbox"
                    checked={Boolean(instellingen.samenstelling[veld])}
                    onChange={(e) =>
                      updateSamenstelling(veld, e.target.checked)
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="print-deeltaken-keuze">
              <div className="print-deeltaken-kop">
                <strong>Welke deeltaken printen?</strong>

                <div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-mini"
                    onClick={() => selecteerAlleDeeltaken(true)}
                  >
                    Alles
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-mini"
                    onClick={() => selecteerAlleDeeltaken(false)}
                  >
                    Geen
                  </button>
                </div>
              </div>

              {safeArray(deeltaken).length === 0 ? (
                <p className="stap8-hint">Er zijn nog geen deeltaken om te printen.</p>
              ) : (
                <div className="print-deeltaken-lijst">
                  {safeArray(deeltaken).map((deeltaak, index) => {
                    const key = deeltaakPrintKey(deeltaak, index);
                    const geselecteerd = printDeeltaken[key] !== false;

                    return (
                      <label key={key} className="print-deeltaak-regel">
                        <input
                          type="checkbox"
                          checked={geselecteerd}
                          onChange={(e) =>
                            updatePrintDeeltaak(deeltaak, index, e.target.checked)
                          }
                        />
                        <span>
                          {korteTitel(deeltaak.titel) || `Deeltaak ${index + 1}`}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </InklapBlok>

          <section className="summary-box export-acties">
            <h3>Export</h3>

            <p>
              Print het leerlingwerkboek als scherpe PDF. Alleen de aangevinkte
              onderdelen en de geselecteerde deeltaken worden meegenomen.
            </p>

            <div className="export-knoppen">
              <button
                type="button"
                className="btn btn-primary"
                onClick={exporteerVolledigWerkboekPdf}
                disabled={exportStatus === "bezig"}
              >
                {exportStatus === "bezig"
                  ? "PDF maken…"
                  : "PDF maken van preview"}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={exporteerPreviewPdf}
                disabled={exportStatus === "bezig"}
              >
                PDF-preview voorblad + colofon
              </button>

              <button type="button" className="btn btn-secondary" disabled>
                Word-export later
              </button>
            </div>

            {exportMelding && (
              <p className={`stap8-export-melding ${exportStatus}`}>
                {exportMelding}
              </p>
            )}
          </section>
        </div>

        <div className="stap8-previewpaneel">
          <section className="summary-box">
            <div className="preview-kop">
              <h3>Preview voorblad</h3>
              <span>
                {safeArray(deeltaken).length} deeltaken · {aantalOefeningen}{" "}
                oefeningen
              </span>
            </div>

            <VoorbladPreview
              previewRef={voorbladPreviewRef}
              instellingen={instellingen}
              basisgegevens={basisgegevens}
              vakken={vakken}
              actieveKleur={actieveKleur}
            />
          </section>

          <section className="summary-box">
            <h3>Werkboekoverzicht</h3>

            <WerkboekOverzicht
              instellingen={instellingen}
              deeltaken={tePrintenDeeltaken}
              alleBijlagen={tePrintenBijlagen}
            />
          </section>

          <section className="summary-box">
            <h3>Colofon preview</h3>

            <ColofonPreview
              previewRef={colofonPreviewRef}
              instellingen={instellingen}
              basisgegevens={basisgegevens}
              vakken={vakken}
              actieveKleur={actieveKleur}
            />
          </section>
        </div>
      </section>

      <div className="pdf-export-laag" aria-hidden="true">
        <VolledigWerkboekPdf
          containerRef={werkboekPdfRef}
          instellingen={instellingen}
          basisgegevens={basisgegevens}
          deeltaken={tePrintenDeeltaken}
          vakken={vakken}
          alleBijlagen={tePrintenBijlagen}
          actieveKleur={actieveKleur}
        />
      </div>
    </div>
  );
}


function InklapBlok({ titel, open, onToggle, children }) {
  return (
    <section className={open ? "summary-box stap8-inklap open" : "summary-box stap8-inklap"}>
      <button
        type="button"
        className="stap8-inklap-kop"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span>{titel}</span>
        <span className="stap8-inklap-pijl" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && <div className="stap8-inklap-inhoud">{children}</div>}
    </section>
  );
}


function LeertaakLabLogo() {
  return (
    <>
      <img
        src={leertaaklabLogo}
        alt="LeertaakLab"
        className="leertaaklab-logo-img"
        onError={(event) => {
          event.currentTarget.style.display = "none";

          const fallback = event.currentTarget.nextElementSibling;
          if (fallback) fallback.style.display = "inline-block";
        }}
      />
      <span className="leertaaklab-logo-fallback">LeertaakLab</span>
    </>
  );
}

function VoorbladPreview({
  previewRef,
  instellingen,
  basisgegevens,
  vakken,
  actieveKleur,
}) {
  const auteurs = safeArray(instellingen.auteurs).filter(Boolean);
  const doelgroep = tekst(
    basisgegevens.doelgroep || basisgegevens.doelgroepOmschrijving
  );
  const leerlingNaam = tekst(instellingen.leerlingNaam);
  const leerjaar = tekst(
    instellingen.leerjaar ||
      basisgegevens.leerjaar ||
      basisgegevens.klas ||
      basisgegevens.niveau ||
      basisgegevens.niveaus
  );
  const route = tekst(instellingen.route);
  const heeftSchoollogo = Boolean(instellingen.schoollogoPreview);
  const heeftBanner = Boolean(instellingen.bannerFotoPreview);

  return (
    <article
      ref={previewRef}
      className={`voorblad-a4 ${tekstgrootteClass(instellingen.tekstgrootte)}`}
      style={{
        "--werkboek-kleur": actieveKleur,
        fontFamily: lettertypeWaarde(instellingen.lettertype),
      }}
    >
      <header className="voorblad-logo-rij">
        <div className="voorblad-logo-vak">
          {heeftSchoollogo ? (
            <img src={instellingen.schoollogoPreview} alt="Schoollogo" className="schoollogo-afbeelding" />
          ) : (
            <span className="voorblad-soort">Leerlingwerkboek</span>
          )}
        </div>

        <div className="voorblad-leertaaklab-logo">
          <LeertaakLabLogo />
        </div>
      </header>

      <main className="voorblad-midden">
        <p className="voorblad-label">LeertaakLab · werkboek</p>
        <div className="voorblad-accentlijn" />

        <h1>{instellingen.titel || "Titel van het werkboek"}</h1>

        {instellingen.ondertitel && (
          <p className="voorblad-ondertitel">{instellingen.ondertitel}</p>
        )}

        {instellingen.toonVakken && safeArray(vakken).length > 0 && (
          <p className="voorblad-vakken">{safeArray(vakken).join(" · ")}</p>
        )}

        <div className="voorblad-meta-blok">
          {doelgroep && <p>Doelgroep: {doelgroep}</p>}

          {auteurs.length > 0 && (
            <p>Auteurs: {auteurs.join(" · ")}</p>
          )}
        </div>

        <div className="voorblad-leerlinggegevens">
          <div>
            <strong>Naam leerling</strong>
            <span>{leerlingNaam}</span>
          </div>

          <div>
            <strong>Leerjaar / klas</strong>
            <span>{leerjaar}</span>
          </div>

          <div>
            <strong>Route</strong>
            <span>{route}</span>
          </div>
        </div>
      </main>

      <footer className={heeftBanner ? "voorblad-banner met-foto" : "voorblad-footerlijn"}>
        {heeftBanner ? (
          <img src={instellingen.bannerFotoPreview} alt="Bannerfoto" className="voorblad-banner-afbeelding" />
        ) : null}
      </footer>
    </article>
  );
}

function WerkboekOverzicht({ instellingen, deeltaken, alleBijlagen }) {
  const samenstelling = instellingen.samenstelling || standaardSamenstelling;
  const inhoudsopgaveItems = maakInhoudsopgaveItems({
    samenstelling,
    deeltaken,
    alleBijlagen,
  });

  return (
    <div className="werkboek-overzicht">
      {samenstelling.voorblad && (
        <OverzichtRegel
          titel="Voorblad"
          meta="Titel, praktijkcontext, vakken en foto"
        />
      )}

      {samenstelling.colofon && (
        <OverzichtRegel
          titel="Colofon"
          meta="Auteurs, school, versie en laatst bijgewerkt"
        />
      )}

      {samenstelling.inhoudsopgave && (
        <OverzichtRegel
          titel="Inhoudsopgave"
          meta="Overzicht van onderdelen met paginanummers"
        />
      )}

      {samenstelling.inleiding && (
        <OverzichtRegel
          titel="Inleiding"
          meta="Korte introductie op de leertaak"
        />
      )}

      {samenstelling.checkin && (
        <OverzichtRegel titel="Zelfanalyse" meta="Per deeltaak: dit kan ik al" />
      )}

      {samenstelling.startcheck && (
        <OverzichtRegel titel="Kennischeck" meta="Per deeltaak: wat weet ik al?" />
      )}

      {samenstelling.mijnRoute && (
        <OverzichtRegel
          titel="Mijn route"
          meta="Per deeltaak: extra hulp, basis of uitdaging"
        />
      )}

      {samenstelling.oefeningen && (
        <div className="overzicht-groep">
          <strong>Oefeningen</strong>

          {safeArray(deeltaken).length === 0 && (
            <p>Nog geen deeltaken beschikbaar.</p>
          )}

          {safeArray(deeltaken).map((deeltaak, deeltaakIndex) => (
            <div
              key={deeltaak.id || deeltaakIndex}
              className="overzicht-deeltaak"
            >
              <span>{korteTitel(deeltaak.titel) || "Naamloze deeltaak"}</span>

              <ul>
                {safeArray(deeltaak.oefeningen).map(
                  (oefening, oefeningIndex) => (
                    <li key={oefening.id || oefeningIndex}>
                      Oefening {oefeningIndex + 1}:{" "}
                      {korteTitel(oefening.titel) || "Nieuwe oefening"}
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>
      )}

      {samenstelling.bijlagen && (
        <div className="overzicht-groep">
          <strong>Bijlagen</strong>

          {safeArray(alleBijlagen).length === 0 ? (
            <p>Nog geen bijlagen toegevoegd.</p>
          ) : (
            <ul>
              {safeArray(alleBijlagen).map((bijlage, index) => (
                <li key={bijlage.id || index}>{bijlage.titel || "Hulpbron"}</li>
              ))}
            </ul>
          )}
        </div>
      )}


    </div>
  );
}

function OverzichtRegel({ titel, meta }) {
  return (
    <div className="overzicht-regel">
      <strong>{titel}</strong>
      <span>{meta}</span>
    </div>
  );
}

function ColofonPreview({
  previewRef,
  instellingen,
  basisgegevens,
  vakken,
  actieveKleur,
}) {
  const auteurs = safeArray(instellingen.auteurs).filter(Boolean);
  const doelgroep = tekst(
    basisgegevens.doelgroep || basisgegevens.doelgroepOmschrijving
  );
  const praktijkcontext = tekst(
    basisgegevens.praktijkcontext ||
      basisgegevens.praktijkcontexten?.[0] ||
      instellingen.ondertitel
  );

  const regels = [
    ["Titel", instellingen.titel || "Titel van het werkboek"],
    ["Praktijkcontext", praktijkcontext || "Nog niet ingevuld"],
    [
      "Vakgebieden",
      safeArray(vakken).length > 0 ? vakken.join(", ") : "Nog niet ingevuld",
    ],
    ["Doelgroep", doelgroep || "Nog niet ingevuld"],
    [
      "Auteur(s)",
      auteurs.length > 0 ? auteurs.join(", ") : "Nog niet ingevuld",
    ],
    ["School", instellingen.school || "Nog niet ingevuld"],
    ["Versie", instellingen.versie || "1.0"],
    ["Laatst bijgewerkt", instellingen.laatstBijgewerkt || "Nog niet ingevuld"],
  ];

  return (
    <article
      ref={previewRef}
      className={`colofon-preview kwart-onder ${tekstgrootteClass(
        instellingen.tekstgrootte
      )}`}
      style={{
        "--werkboek-kleur": actieveKleur,
        fontFamily: lettertypeWaarde(instellingen.lettertype),
      }}
    >
      <section className="colofon-kaart">
        <div className="colofon-marge">
          <span />
        </div>

        <div className="colofon-inhoud">
          <p className="colofon-label">Colofon</p>
          <h4>Gegevens van dit werkboek</h4>

          <dl>
            {regels.map(([label, waarde]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{waarde}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </article>
  );
}



function maakInhoudsopgaveItems({ samenstelling, deeltaken, alleBijlagen }) {
  const items = [];
  let pagina = 1;

  if (samenstelling?.voorblad) pagina += 1;

  if (samenstelling?.colofon) {
    items.push({ titel: "Colofon", pagina, niveau: 0 });
    pagina += 1;
  }

  if (samenstelling?.inhoudsopgave) {
    pagina += 1;
  }

  if (samenstelling?.inleiding) {
    items.push({ titel: "Inleiding", pagina, niveau: 0 });
    pagina += 1;
  }

  if (samenstelling?.oefeningen) {
    safeArray(deeltaken).forEach((deeltaak, deeltaakIndex) => {
      items.push({
        titel: korteTitel(deeltaak.titel) || `Deeltaak ${deeltaakIndex + 1}`,
        pagina,
        niveau: 0,
      });
      pagina += 1;

      if (samenstelling?.checkin) {
        items.push({ titel: "Zelfanalyse", pagina, niveau: 1 });
        pagina += 1;
      }

      if (samenstelling?.startcheck) {
        items.push({ titel: "Kennischeck", pagina, niveau: 1 });
        pagina += 1;
      }

      if (samenstelling?.mijnRoute) {
        items.push({ titel: "Mijn route", pagina, niveau: 1 });
        pagina += 1;
      }

      safeArray(deeltaak.oefeningen).forEach((oefening, oefeningIndex) => {
        items.push({
          titel:
            korteTitel(oefening.titel) || `Oefening ${oefeningIndex + 1}`,
          pagina,
          niveau: 1,
        });
        pagina += 1;

        haalWerkbladOnderdelen(oefening).forEach((onderdeel, onderdeelIndex) => {
          items.push({
            titel: korteTitel(
              onderdeel.titel ||
                onderdeel.label ||
                onderdeel.naam ||
                `${typeLabel(onderdeelType(onderdeel))} ${onderdeelIndex + 1}`
            ),
            pagina,
            niveau: 2,
          });
          pagina += 1;
        });

        haalHulpbronnen(oefening).forEach((hulpbron, hulpbronIndex) => {
          items.push({
            titel: korteTitel(
              hulpbron.titel ||
                hulpbron.label ||
                hulpbron.naam ||
                `${typeLabel(onderdeelType(hulpbron))} ${hulpbronIndex + 1}`
            ),
            pagina,
            niveau: 2,
          });
          pagina += 1;
        });
      });
    });
  }

  if (samenstelling?.bijlagen) {
    const bijlagen = safeArray(alleBijlagen);

    if (bijlagen.length === 0) {
      items.push({ titel: "Bijlagen", pagina, niveau: 0 });
      pagina += 1;
    } else {
      bijlagen.forEach((bijlage, index) => {
        items.push({
          titel: tekst(bijlage.titel || bijlage.naam, `Bijlage ${index + 1}`),
          pagina,
          niveau: index === 0 ? 0 : 1,
        });
        pagina += 1;
      });
    }
  }

  return items;
}

function VolledigWerkboekPdf({
  containerRef,
  instellingen,
  basisgegevens,
  deeltaken,
  vakken,
  alleBijlagen,
  actieveKleur,
}) {
  const samenstelling = instellingen.samenstelling || standaardSamenstelling;
  const inhoudsopgaveItems = maakInhoudsopgaveItems({
    samenstelling,
    deeltaken,
    alleBijlagen,
  });

  return (
    <div
      ref={containerRef}
      className={`pdf-export-container ${tekstgrootteClass(
        instellingen.tekstgrootte
      )}`}
      style={{
        "--werkboek-kleur": actieveKleur,
        fontFamily: lettertypeWaarde(instellingen.lettertype),
      }}
    >
      {samenstelling.voorblad && (
        <VoorbladPreview
          previewRef={null}
          instellingen={instellingen}
          basisgegevens={basisgegevens}
          vakken={vakken}
          actieveKleur={actieveKleur}
        />
      )}

      {samenstelling.colofon && (
        <ColofonPreview
          previewRef={null}
          instellingen={instellingen}
          basisgegevens={basisgegevens}
          vakken={vakken}
          actieveKleur={actieveKleur}
        />
      )}

      {samenstelling.inhoudsopgave && (
        <PdfInhoudsopgavePagina items={inhoudsopgaveItems} />
      )}

      {samenstelling.inleiding && (
        <PdfInleidingPagina
          instellingen={instellingen}
          basisgegevens={basisgegevens}
          vakken={vakken}
        />
      )}

      {samenstelling.oefeningen && (
        <PdfDeeltakenPaginas
          deeltaken={deeltaken}
          samenstelling={samenstelling}
        />
      )}

      {samenstelling.bijlagen && (
        <PdfBijlagenPaginas bijlagen={alleBijlagen} />
      )}
    </div>
  );
}



const werkboekIconen = {
  inhoudsopgave: "/icons/task-checklist.svg",
  overzicht: "/icons/task-checklist.svg",
  inleiding: "/icons/book-open-cover.svg",
  deeltaak: "/icons/layers.svg",
  zelfanalyse: "/icons/task-checklist.svg",
  kennischeck: "/icons/square-crosshair.svg",
  route: "/icons/compass-alt.svg",
  oefening: "/icons/text-box-edit.svg",
  bijlage: "/icons/paperclip-vertical.svg",
  hulpbron: "/icons/paperclip-vertical.svg",
  fallback: "/icons/file-export.svg",
};

function bepaalWerkboekIcoon(type = "") {
  const key = String(type).toLowerCase();

  if (key.includes("inhoud") || key.includes("overzicht")) return werkboekIconen.inhoudsopgave;
  if (key.includes("inleiding")) return werkboekIconen.inleiding;
  if (key.includes("zelfanalyse") || key.includes("check-in")) return werkboekIconen.zelfanalyse;
  if (key.includes("kennis") || key.includes("start")) return werkboekIconen.kennischeck;
  if (key.includes("route")) return werkboekIconen.route;
  if (key.includes("oefening")) return werkboekIconen.oefening;
  if (key.includes("bijlage") || key.includes("hulpbron")) return werkboekIconen.bijlage;
  if (key.includes("deeltaak")) return werkboekIconen.deeltaak;

  return werkboekIconen.fallback;
}

function WerkboekIcoon({ type = "" }) {
  const src = bepaalWerkboekIcoon(type);

  return (
    <img
      className="werkboek-icoon"
      src={src}
      alt=""
      aria-hidden="true"
      onError={(event) => {
        if (event.currentTarget.src.includes(werkboekIconen.fallback)) {
          event.currentTarget.style.display = "none";
          return;
        }

        event.currentTarget.src = werkboekIconen.fallback;
      }}
    />
  );
}

function WerkboekPagina({ label, titel, kinderen, children, icoon, type }) {
  const icoonType = icoon || type || label || titel;

  return (
    <article className="werkboekpagina-a4">
      <div className="werkboekpagina-layout">
        <aside className="werkboekpagina-marge">
          <WerkboekIcoon type={icoonType} />
          <span />
        </aside>

        <main className="werkboekpagina-inhoud">
          {label && <p className="werkboekpagina-label">{label}</p>}
          <h2>{titel}</h2>
          {kinderen || children}
        </main>
      </div>

      <footer className="werkboekpagina-voet">
        <div className="werkboekpagina-voetlijn" />
        <div className="werkboekpagina-voettekst">
          <span>LeertaakLab</span>
          <span>{label || titel}</span>
        </div>
      </footer>
    </article>
  );
}

function PdfInhoudsopgavePagina({ items }) {
  return (
    <WerkboekPagina label="Overzicht" titel="Inhoudsopgave" icoon="inhoudsopgave">
      <nav className="pdf-inhoudsopgave" aria-label="Inhoudsopgave">
        {safeArray(items).map((item, index) => (
          <div
            key={`${item.titel}-${index}`}
            className={
              item.niveau > 0
                ? "pdf-inhoudsopgave-regel sub"
                : "pdf-inhoudsopgave-regel"
            }
          >
            <span>{item.titel}</span>
            <i />
            <strong>{item.pagina}</strong>
          </div>
        ))}
      </nav>
    </WerkboekPagina>
  );
}

function PdfInleidingPagina({ instellingen, basisgegevens, vakken }) {
  const praktijkcontext = tekst(
    basisgegevens.praktijkcontext ||
      basisgegevens.praktijkcontexten?.[0] ||
      instellingen.ondertitel
  );

  const profielOfModule = toonbareWaarde(
    basisgegevens.profielModules ||
      basisgegevens.modules ||
      basisgegevens.profielvak ||
      basisgegevens.profiel
  );

  const niveau = toonbareWaarde(
    basisgegevens.niveaus ||
      basisgegevens.niveau ||
      basisgegevens.leerweg ||
      basisgegevens.leerjaar
  );

  const inleidingRegels = [
    {
      label: "Vraagstuk",
      waarde: toonbareWaarde(basisgegevens.vraagstuk || instellingen.titel),
    },
    {
      label: "Praktijkcontext",
      waarde: praktijkcontext,
    },
    {
      label: "Vakgebieden",
      waarde:
        safeArray(vakken).length > 0
          ? vakken.join(", ")
          : toonbareWaarde(basisgegevens.vakken || basisgegevens.vakgebieden),
    },
    {
      label: "Profiel / module",
      waarde: profielOfModule,
    },
    {
      label: "Niveau",
      waarde: niveau,
    },
    {
      label: "Voor wie",
      waarde: toonbareWaarde(
        basisgegevens.doelgroepen ||
          basisgegevens.doelgroep ||
          basisgegevens.doelgroepOmschrijving
      ),
    },
    {
      label: "Je werkt toe naar",
      waarde: toonbareWaarde(
        basisgegevens.eindproducten ||
          basisgegevens.eindproduct ||
          basisgegevens.bewijs
      ),
    },
  ].filter((regel) => tekst(regel.waarde));

  return (
    <WerkboekPagina label="Inleiding" titel="Waar gaat dit werkboek over?" icoon="inleiding">
      <p>
        {tekst(
          basisgegevens.inleiding,
          `In dit werkboek werk je aan de leertaak ${tekst(
            instellingen.titel,
            ""
          )}. Je oefent stap voor stap wat je nodig hebt om de opdracht in de praktijkcontext uit te voeren.`
        )}
      </p>

      <PdfInfoBlok titel="Over deze leertaak" regels={inleidingRegels} />
    </WerkboekPagina>
  );
}

function PdfCheckInPagina({ basisgegevens, deeltaken }) {
  const checkZinnen = [
    ...safeArray(basisgegevens.checkIn),
    ...safeArray(basisgegevens.checkin),
    ...safeArray(basisgegevens.ikKanZinnen),
    ...safeArray(deeltaken).flatMap((deeltaak) =>
      safeArray(
        deeltaak.checkIn || deeltaak.ikKanZinnen || deeltaak.kernhandelingen
      )
    ),
  ];

  const uniekeCheckZinnen = [
    ...new Set(
      checkZinnen
        .map((item) => tekst(item?.tekst || item?.zin || item))
        .filter(Boolean)
    ),
  ];

  const zinnen =
    uniekeCheckZinnen.length > 0
      ? uniekeCheckZinnen
      : [
          "Ik kan uitleggen wat ik ga leren in deze leertaak.",
          "Ik kan aangeven welke hulp ik nodig heb.",
          "Ik kan mijn werk controleren en verbeteren.",
        ];

  return (
    <WerkboekPagina label="Zelfanalyse" titel="Dit kan ik al">
      <p className="pdf-hint">
        Geef per zin aan wat nu bij jou past: Nog niet, Met hulp of Zelfstandig.
      </p>

      <table className="pdf-check-tabel">
        <thead>
          <tr>
            <th>Ik kan…</th>
            <th>Nog niet</th>
            <th>Met hulp</th>
            <th>Zelfstandig</th>
          </tr>
        </thead>
        <tbody>
          {zinnen.map((zin, index) => (
            <tr key={index}>
              <td>{zin}</td>
              <td>□</td>
              <td>□</td>
              <td>□</td>
            </tr>
          ))}
        </tbody>
      </table>
    </WerkboekPagina>
  );
}

function PdfStartcheckPagina({ basisgegevens, deeltaken }) {
  const vragen = [
    ...safeArray(basisgegevens.startcheck),
    ...safeArray(basisgegevens.startCheck),
    ...safeArray(deeltaken).flatMap((deeltaak) =>
      safeArray(deeltaak.startcheck || deeltaak.startCheck)
    ),
  ];

  const startvragen =
    vragen.length > 0
      ? vragen
      : [
          { vraag: "Wat weet je al over deze praktijkcontext?" },
          { vraag: "Welke woorden of begrippen herken je al?" },
          { vraag: "Wat lijkt je nog lastig aan deze leertaak?" },
        ];

  return (
    <WerkboekPagina label="Kennischeck" titel="Wat weet ik al?">
      <div className="pdf-vragenlijst">
        {startvragen.map((vraag, index) => (
          <div key={index} className="pdf-vraag">
            <strong>
              {index + 1}. {tekst(vraag?.vraag || vraag?.tekst || vraag)}
            </strong>
            <span />
            <span />
          </div>
        ))}
      </div>
    </WerkboekPagina>
  );
}

function PdfMijnRoutePagina() {
  return (
    <WerkboekPagina label="Route" titel="Mijn route">
      <p>
        Bekijk je zelfanalyse en kennischeck. Kies daarna samen met je docent welke
        route het beste past.
      </p>

      <table className="pdf-route-tabel">
        <thead>
          <tr>
            <th>Route</th>
            <th>Past bij</th>
            <th>Mijn keuze</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Extra hulp</td>
            <td>Ik heb nog uitleg, voorbeelden en begeleiding nodig.</td>
            <td>□</td>
          </tr>
          <tr>
            <td>Basis</td>
            <td>Ik kan met gewone begeleiding aan de slag.</td>
            <td>□</td>
          </tr>
          <tr>
            <td>Uitdaging</td>
            <td>Ik kan al veel zelfstandig en wil verdieping.</td>
            <td>□</td>
          </tr>
        </tbody>
      </table>
    </WerkboekPagina>
  );
}

function PdfDeeltakenPaginas({ deeltaken, samenstelling }) {
  if (safeArray(deeltaken).length === 0) {
    return (
      <WerkboekPagina label="Deeltaken" titel="Deeltaken en oefeningen">
        <p>Er zijn nog geen deeltaken beschikbaar.</p>
      </WerkboekPagina>
    );
  }

  return (
    <>
      {safeArray(deeltaken).map((deeltaak, deeltaakIndex) => (
        <DeeltaakPdfBlok
          key={deeltaak.id || deeltaakIndex}
          deeltaak={deeltaak}
          deeltaakIndex={deeltaakIndex}
          samenstelling={samenstelling}
        />
      ))}
    </>
  );
}

function haalDeeltaakCheckZinnen(deeltaak) {
  const zinnen = [
    ...safeArray(deeltaak.checkIn),
    ...safeArray(deeltaak.checkin),
    ...safeArray(deeltaak.ikKanZinnen),
    ...safeArray(deeltaak.kernhandelingen),
  ];

  const uniekeZinnen = [
    ...new Set(
      zinnen
        .map((item) => tekst(item?.tekst || item?.zin || item?.label || item))
        .filter(Boolean)
    ),
  ];

  return uniekeZinnen.length > 0
    ? uniekeZinnen
    : [
        "Ik kan uitleggen wat ik in deze deeltaak ga oefenen.",
        "Ik kan aangeven wat ik al zelfstandig kan.",
        "Ik kan aangeven welke hulp ik nodig heb.",
      ];
}

function haalDeeltaakStartvragen(deeltaak) {
  const vragen = [
    ...safeArray(deeltaak.startcheck),
    ...safeArray(deeltaak.startCheck),
    ...safeArray(deeltaak.instaptoets),
    ...safeArray(deeltaak.startvragen),
  ];

  return vragen.length > 0
    ? vragen
    : [
        { vraag: "Wat weet je al over deze deeltaak?" },
        { vraag: "Welke woorden of begrippen herken je al?" },
        { vraag: "Wat lijkt je nog lastig aan deze deeltaak?" },
      ];
}

function DeeltaakPdfBlok({ deeltaak, deeltaakIndex, samenstelling }) {
  const oefeningen = safeArray(deeltaak.oefeningen);

  return (
    <>
      <WerkboekPagina
        label="Deeltaak"
        titel={korteTitel(deeltaak.titel) || "Naamloze deeltaak"}
      >
        {tekst(deeltaak.beschrijving || deeltaak.uitleg || deeltaak.leerlinguitleg) && (
          <p>{tekst(deeltaak.beschrijving || deeltaak.uitleg || deeltaak.leerlinguitleg)}</p>
        )}

        <PdfInfoBlok
          titel="Over deze deeltaak"
          regels={[
            {
              label: "Handelingscluster",
              waarde: toonbareWaarde(deeltaak.handelingscluster || deeltaak.cluster),
            },
            {
              label: "Vakgebieden",
              waarde: toonbareWaarde(deeltaak.vakken),
            },
            {
              label: "Aantal oefeningen",
              waarde: oefeningen.length ? `${oefeningen.length}` : "Nog niet ingevuld",
            },
          ]}
        />

        {oefeningen.length > 0 && (
          <ul className="pdf-compacte-lijst">
            {oefeningen.map((oefening, index) => (
              <li key={oefening.id || index}>
                Oefening {index + 1}: {korteTitel(oefening.titel) || "Nieuwe oefening"}
              </li>
            ))}
          </ul>
        )}
      </WerkboekPagina>

      {samenstelling?.checkin && (
        <DeeltaakCheckInPdfPagina
          deeltaak={deeltaak}
          deeltaakIndex={deeltaakIndex}
        />
      )}

      {samenstelling?.startcheck && (
        <DeeltaakStartcheckPdfPagina
          deeltaak={deeltaak}
          deeltaakIndex={deeltaakIndex}
        />
      )}

      {samenstelling?.mijnRoute && (
        <DeeltaakRoutePdfPagina
          deeltaak={deeltaak}
          deeltaakIndex={deeltaakIndex}
        />
      )}

      {oefeningen.map((oefening, oefeningIndex) => (
        <OefeningPdfPagina
          key={oefening.id || oefeningIndex}
          oefening={oefening}
          oefeningIndex={oefeningIndex}
          deeltaakTitel={korteTitel(deeltaak.titel) || "Deeltaak"}
        />
      ))}
    </>
  );
}

function DeeltaakCheckInPdfPagina({ deeltaak, deeltaakIndex }) {
  const zinnen = haalDeeltaakCheckZinnen(deeltaak);

  return (
    <WerkboekPagina
      label="Zelfanalyse"
      titel="Dit kan ik al"
      icoon="zelfanalyse"
    >
      <p className="pdf-hint">
        Geef per zin aan wat nu bij jou past: Nog niet, Met hulp of Zelfstandig.
      </p>

      <table className="pdf-check-tabel">
        <thead>
          <tr>
            <th>Ik kan…</th>
            <th>Nog niet</th>
            <th>Met hulp</th>
            <th>Zelfstandig</th>
          </tr>
        </thead>
        <tbody>
          {zinnen.map((zin, index) => (
            <tr key={index}>
              <td>{zin}</td>
              <td>□</td>
              <td>□</td>
              <td>□</td>
            </tr>
          ))}
        </tbody>
      </table>
    </WerkboekPagina>
  );
}

function DeeltaakStartcheckPdfPagina({ deeltaak, deeltaakIndex }) {
  const vragen = haalDeeltaakStartvragen(deeltaak);

  return (
    <WerkboekPagina
      label="Kennischeck"
      titel="Wat weet ik al?"
      icoon="kennischeck"
    >
      <div className="pdf-vragenlijst">
        {vragen.map((vraag, index) => (
          <div key={index} className="pdf-vraag">
            <strong>
              {index + 1}. {tekst(vraag?.vraag || vraag?.tekst || vraag)}
            </strong>
            <span />
            <span />
          </div>
        ))}
      </div>
    </WerkboekPagina>
  );
}

function DeeltaakRoutePdfPagina({ deeltaak, deeltaakIndex }) {
  return (
    <WerkboekPagina
      label="Mijn route"
      titel="Mijn route"
      icoon="route"
    >
      <p>
        Bekijk je zelfanalyse en kennischeck. Kies daarna samen met je docent
        welke route het beste past voor deze deeltaak.
      </p>

      <table className="pdf-route-tabel">
        <thead>
          <tr>
            <th>Route</th>
            <th>Past bij</th>
            <th>Mijn keuze</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Extra hulp</td>
            <td>Ik heb nog uitleg, voorbeelden en begeleiding nodig.</td>
            <td>□</td>
          </tr>
          <tr>
            <td>Basis</td>
            <td>Ik kan met gewone begeleiding aan de slag.</td>
            <td>□</td>
          </tr>
          <tr>
            <td>Uitdaging</td>
            <td>Ik kan al veel zelfstandig en wil verdieping.</td>
            <td>□</td>
          </tr>
        </tbody>
      </table>
    </WerkboekPagina>
  );
}

function OefeningPdfPagina({ oefening, oefeningIndex, deeltaakTitel }) {
  const onderdelen = [
    ["Dit ga ik leren", oefening.ditGaIkLeren || oefening.leerdoel || oefening.leerdoelen],
    ["Wat moet ik weten?", oefening.watMoetIkWeten || oefening.kennis || oefening.theorie],
    ["Werkvorm", oefening.werkvorm],
    ["Just-in-time", oefening.justInTime || oefening.justintime || oefening.hulp],
    ["Waar gebruik ik dit voor?", oefening.waarGebruikIkDitVoor || oefening.toepassing],
    ["Wat lever ik in?", oefening.bewijs || oefening.eindproduct || oefening.product],
  ];

  const werkbladOnderdelen = haalWerkbladOnderdelen(oefening);
  const hulpbronnen = haalHulpbronnen(oefening);
  const heeftWerkmateriaal =
    werkbladOnderdelen.length > 0 || hulpbronnen.length > 0;

  return (
    <>
      <WerkboekPagina
        label="Oefening"
        titel={korteTitel(oefening.titel) || "Nieuwe oefening"}
        icoon="oefening"
      >
        {onderdelen.map(([label, waarde]) => (
          <PdfTekstOnderdeel key={label} label={label} waarde={waarde} />
        ))}

        {heeftWerkmateriaal ? (
          <section className="pdf-materiaal-overzicht">
            <h3>Werkmateriaal bij deze oefening</h3>

            {werkbladOnderdelen.length > 0 && (
              <div>
                <strong>Werkbladonderdelen</strong>
                <ul>
                  {werkbladOnderdelen.map((onderdeel, index) => (
                    <li key={onderdeel.id || index}>
                      {onderdeelTitel(
                        onderdeel,
                        `${typeLabel(onderdeelType(onderdeel))} ${index + 1}`
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hulpbronnen.length > 0 && (
              <div>
                <strong>Hulpbronnen</strong>
                <ul>
                  {hulpbronnen.map((hulpbron, index) => (
                    <li key={hulpbron.id || index}>
                      {onderdeelTitel(
                        hulpbron,
                        `${typeLabel(onderdeelType(hulpbron))} ${index + 1}`
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ) : (
          <p className="pdf-hint">
            Er is nog geen werkbladmateriaal toegevoegd aan deze oefening.
          </p>
        )}
      </WerkboekPagina>

      {werkbladOnderdelen.map((onderdeel, index) => (
        <WerkbladOnderdeelPdfPagina
          key={onderdeel.id || `werkblad-${index}`}
          onderdeel={onderdeel}
          index={index}
        />
      ))}

      {hulpbronnen.map((hulpbron, index) => (
        <HulpbronPdfPagina
          key={hulpbron.id || `hulpbron-${index}`}
          hulpbron={hulpbron}
          index={index}
        />
      ))}
    </>
  );
}

function onderdeelType(item) {
  return tekst(
    item?.type ||
      item?.soort ||
      item?.componentType ||
      item?.materiaalType ||
      item?.hulpbronType ||
      item?.categorie,
    "onderdeel"
  )
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function typeLabel(type = "") {
  const key = String(type).toLowerCase();

  if (key.includes("qr")) return "QR-bron";
  if (key.includes("tekst")) return "Tekstblok";
  if (key.includes("vraag")) return "Vraag";
  if (key.includes("invultabel") || key.includes("tabel")) return "Invultabel";
  if (key.includes("afbeeld")) return "Afbeelding";
  if (key.includes("keuze")) return "Keuzelijst";
  if (key.includes("checklist")) return "Checklist";

  if (key.includes("theorie")) return "Theoriekaart";
  if (key.includes("begrip")) return "Begrippenkaart";
  if (key.includes("bron")) return "Bronkaart";
  if (key.includes("kijk")) return "Kijkwijzer";
  if (key.includes("casus")) return "Casuskaart";
  if (key.includes("voorbeeld")) return "Voorbeeldkaart";
  if (key.includes("stap")) return "Stappenplan";

  return "Werkmateriaal";
}

function onderdeelTitel(item, fallback = "Werkmateriaal") {
  return tekst(
    item?.titel ||
      item?.label ||
      item?.naam ||
      item?.kop ||
      item?.vraag ||
      item?.vraagtekst,
    fallback
  );
}

function regelsUitVelden(item, velden = []) {
  for (const veld of velden) {
    const waarde = item?.[veld];

    if (Array.isArray(waarde)) {
      const regels = waarde
        .map((regel) =>
          tekst(
            regel?.tekst ||
              regel?.label ||
              regel?.titel ||
              regel?.vraag ||
              regel?.stap ||
              regel
          )
        )
        .filter(Boolean);

      if (regels.length > 0) return regels;
    }

    if (tekst(waarde)) {
      return String(waarde)
        .split(/\n+/)
        .map((regel) => tekst(regel))
        .filter(Boolean);
    }
  }

  return [];
}

function eersteWaarde(item, velden = []) {
  for (const veld of velden) {
    if (tekst(item?.[veld])) return tekst(item[veld]);
  }

  return "";
}

function lijstUitVelden(item, velden = []) {
  for (const veld of velden) {
    const waarde = item?.[veld];

    if (Array.isArray(waarde) && waarde.length > 0) {
      return waarde
        .map((regel) => {
          if (typeof regel === "string") return regel;

          return tekst(
            regel?.tekst ||
              regel?.label ||
              regel?.titel ||
              regel?.optie ||
              regel?.item ||
              regel?.stap ||
              regel?.vraag ||
              regel
          );
        })
        .filter(Boolean);
    }
  }

  return [];
}

function afbeeldingBron(item) {
  return tekst(
    item?.afbeeldingPreview ||
      item?.imagePreview ||
      item?.preview ||
      item?.src ||
      item?.urlAfbeelding ||
      item?.afbeeldingUrl ||
      item?.imageUrl ||
      item?.bestandPreview
  );
}

function WerkbladOnderdeelPdfPagina({ onderdeel, index }) {
  const type = onderdeelType(onderdeel);
  const label = typeLabel(type);
  const titel = onderdeelTitel(onderdeel, `${label} ${index + 1}`);

  return (
    <WerkboekPagina label={label} titel={titel} icoon="oefening">
      <WerkbladOnderdeelInhoud onderdeel={onderdeel} type={type} />
    </WerkboekPagina>
  );
}

function WerkbladOnderdeelInhoud({ onderdeel, type }) {
  if (type.includes("vraag")) {
    return <PdfVraag onderdeel={onderdeel} />;
  }

  if (type.includes("invultabel") || type.includes("tabel")) {
    return <PdfInvultabel onderdeel={onderdeel} />;
  }

  if (type.includes("qr")) {
    return <PdfQrBron onderdeel={onderdeel} />;
  }

  if (type.includes("afbeeld")) {
    return <PdfAfbeelding onderdeel={onderdeel} />;
  }

  if (type.includes("keuze")) {
    return <PdfKeuzelijst onderdeel={onderdeel} />;
  }

  if (type.includes("checklist")) {
    return <PdfChecklist onderdeel={onderdeel} />;
  }

  return <PdfTekstblok onderdeel={onderdeel} />;
}

function PdfTekstblok({ onderdeel }) {
  const regels = regelsUitVelden(onderdeel, [
    "tekst",
    "inhoud",
    "uitleg",
    "beschrijving",
    "opdracht",
    "leerlingtekst",
  ]);

  if (regels.length === 0) {
    return <p className="pdf-hint">Nog geen tekst ingevuld.</p>;
  }

  return (
    <section className="pdf-werkbladblok">
      {regels.map((regel, index) => (
        <p key={index}>{regel}</p>
      ))}
    </section>
  );
}

function PdfVraag({ onderdeel }) {
  const vraag = eersteWaarde(onderdeel, [
    "vraag",
    "vraagtekst",
    "tekst",
    "opdracht",
    "inhoud",
  ]);

  const toelichting = regelsUitVelden(onderdeel, [
    "toelichting",
    "uitleg",
    "beschrijving",
  ]);

  const aantalRegels = Number(onderdeel?.aantalRegels || onderdeel?.regels || 3);
  const antwoordRegels = Math.min(Math.max(aantalRegels || 3, 1), 8);

  return (
    <section className="pdf-vraagblok">
      {vraag && <p className="pdf-vraagtekst">{vraag}</p>}

      {toelichting.map((regel, index) => (
        <p key={index} className="pdf-hint">
          {regel}
        </p>
      ))}

      <div className="pdf-antwoordlijnen">
        {Array.from({ length: antwoordRegels }, (_, index) => (
          <span key={index} />
        ))}
      </div>
    </section>
  );
}

function PdfInvultabel({ onderdeel }) {
  const kolommenRaw = safeArray(
    onderdeel.kolommen || onderdeel.columns || onderdeel.header || onderdeel.headers
  );
  const rijenRaw = safeArray(
    onderdeel.rijen || onderdeel.rows || onderdeel.regels || onderdeel.items
  );

  const kolommen =
    kolommenRaw.length > 0
      ? kolommenRaw.map((kolom, index) =>
          tekst(kolom?.label || kolom?.titel || kolom?.naam || kolom, `Kolom ${index + 1}`)
        )
      : ["", "", ""];

  const rijen = rijenRaw.length > 0 ? rijenRaw : Array.from({ length: 4 }, () => "");

  return (
    <table className="pdf-invultabel">
      <thead>
        <tr>
          {kolommen.map((kolom, index) => (
            <th key={index}>{kolom || `Kolom ${index + 1}`}</th>
          ))}
        </tr>
      </thead>

      <tbody>
        {rijen.map((rij, rijIndex) => {
          const cellen = Array.isArray(rij)
            ? rij
            : safeArray(rij?.cellen || rij?.cells || rij?.waarden);

          return (
            <tr key={rijIndex}>
              {kolommen.map((_, kolomIndex) => (
                <td key={kolomIndex}>
                  {tekst(cellen[kolomIndex]?.tekst || cellen[kolomIndex], " ")}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function PdfQrBron({ onderdeel }) {
  const link = eersteWaarde(onderdeel, ["link", "url", "bron", "href"]);
  const tekstregels = regelsUitVelden(onderdeel, ["tekst", "inhoud", "uitleg", "beschrijving"]);

  return (
    <section className="pdf-bronblok">
      {tekstregels.map((regel, index) => (
        <p key={index}>{regel}</p>
      ))}

      {link ? (
        <p className="pdf-bronlink">{link}</p>
      ) : (
        <p className="pdf-hint">QR-bron nog niet ingevuld.</p>
      )}

      <div className="pdf-qr-placeholder">QR</div>
    </section>
  );
}

function PdfAfbeelding({ onderdeel }) {
  const src = afbeeldingBron(onderdeel);
  const bijschrift = eersteWaarde(onderdeel, ["bijschrift", "caption", "omschrijving", "tekst"]);

  return (
    <section className="pdf-afbeeldingblok">
      {src ? (
        <img src={src} alt={bijschrift || "Afbeelding"} />
      ) : (
        <div className="pdf-afbeelding-placeholder">Afbeelding</div>
      )}

      {bijschrift && <p>{bijschrift}</p>}
    </section>
  );
}

function PdfKeuzelijst({ onderdeel }) {
  const opties = lijstUitVelden(onderdeel, ["opties", "keuzes", "items", "antwoorden"]);

  if (opties.length === 0) {
    return <PdfTekstblok onderdeel={onderdeel} />;
  }

  return (
    <ul className="pdf-checkboxlijst">
      {opties.map((optie, index) => (
        <li key={index}>
          <span>□</span>
          <p>{optie}</p>
        </li>
      ))}
    </ul>
  );
}

function PdfChecklist({ onderdeel }) {
  const items = lijstUitVelden(onderdeel, ["items", "stappen", "checks", "punten"]);

  if (items.length === 0) {
    return <PdfTekstblok onderdeel={onderdeel} />;
  }

  return (
    <ul className="pdf-checkboxlijst">
      {items.map((item, index) => (
        <li key={index}>
          <span>□</span>
          <p>{item}</p>
        </li>
      ))}
    </ul>
  );
}

function HulpbronPdfPagina({ hulpbron, index }) {
  const type = onderdeelType(hulpbron);
  const label = typeLabel(type);
  const titel = onderdeelTitel(hulpbron, `${label} ${index + 1}`);

  return (
    <WerkboekPagina label={label} titel={titel} icoon="bijlage">
      <HulpbronInhoud hulpbron={hulpbron} type={type} />
    </WerkboekPagina>
  );
}

function HulpbronInhoud({ hulpbron, type }) {
  if (type.includes("begrip")) {
    return <PdfBegrippenkaart hulpbron={hulpbron} />;
  }

  if (type.includes("stap")) {
    return <PdfStappenplan hulpbron={hulpbron} />;
  }

  if (type.includes("kijk")) {
    return <PdfKijkwijzer hulpbron={hulpbron} />;
  }

  if (type.includes("casus")) {
    return <PdfCasuskaart hulpbron={hulpbron} />;
  }

  if (type.includes("bron") || type.includes("qr")) {
    return <PdfBronkaart hulpbron={hulpbron} />;
  }

  if (type.includes("voorbeeld")) {
    return <PdfVoorbeeldkaart hulpbron={hulpbron} />;
  }

  return <PdfTheoriekaart hulpbron={hulpbron} />;
}

function PdfTheoriekaart({ hulpbron }) {
  const regels = regelsUitVelden(hulpbron, [
    "tekst",
    "inhoud",
    "theorie",
    "uitleg",
    "beschrijving",
    "leerlingtekst",
  ]);

  return (
    <section className="pdf-hulpbronblok">
      {regels.length > 0 ? (
        regels.map((regel, index) => <p key={index}>{regel}</p>)
      ) : (
        <p className="pdf-hint">Nog geen inhoud ingevuld.</p>
      )}
    </section>
  );
}

function PdfBegrippenkaart({ hulpbron }) {
  const begrippen = safeArray(hulpbron.begrippen || hulpbron.termen || hulpbron.items);

  if (begrippen.length === 0) {
    return <PdfTheoriekaart hulpbron={hulpbron} />;
  }

  return (
    <dl className="pdf-begrippenlijst">
      {begrippen.map((begrip, index) => (
        <div key={index}>
          <dt>{tekst(begrip.begrip || begrip.term || begrip.woord || begrip.titel || begrip)}</dt>
          <dd>{tekst(begrip.uitleg || begrip.betekenis || begrip.omschrijving || begrip.voorbeeld)}</dd>
        </div>
      ))}
    </dl>
  );
}

function PdfStappenplan({ hulpbron }) {
  const stappen = lijstUitVelden(hulpbron, ["stappen", "items", "regels"]);

  if (stappen.length === 0) {
    return <PdfTheoriekaart hulpbron={hulpbron} />;
  }

  return (
    <ol className="pdf-stappenlijst">
      {stappen.map((stap, index) => (
        <li key={index}>{stap}</li>
      ))}
    </ol>
  );
}

function PdfKijkwijzer({ hulpbron }) {
  const punten = lijstUitVelden(hulpbron, ["kijkpunten", "vragen", "items", "checks"]);

  if (punten.length === 0) {
    return <PdfTheoriekaart hulpbron={hulpbron} />;
  }

  return (
    <ul className="pdf-checkboxlijst">
      {punten.map((punt, index) => (
        <li key={index}>
          <span>□</span>
          <p>{punt}</p>
        </li>
      ))}
    </ul>
  );
}

function PdfCasuskaart({ hulpbron }) {
  return (
    <section className="pdf-casusblok">
      <PdfTheoriekaart hulpbron={hulpbron} />
    </section>
  );
}

function PdfBronkaart({ hulpbron }) {
  const link = eersteWaarde(hulpbron, ["link", "url", "bron", "href"]);
  const regels = regelsUitVelden(hulpbron, ["tekst", "inhoud", "uitleg", "beschrijving"]);

  return (
    <section className="pdf-bronblok">
      {regels.map((regel, index) => (
        <p key={index}>{regel}</p>
      ))}

      {link && <p className="pdf-bronlink">{link}</p>}
    </section>
  );
}

function PdfVoorbeeldkaart({ hulpbron }) {
  return <PdfTheoriekaart hulpbron={hulpbron} />;
}

function PdfBijlagenPaginas({ bijlagen }) {
  if (safeArray(bijlagen).length === 0) {
    return (
      <WerkboekPagina label="Bijlagen" titel="Bijlagen">
        <p>Er zijn nog geen bijlagen toegevoegd.</p>
      </WerkboekPagina>
    );
  }

  return (
    <>
      {safeArray(bijlagen).map((bijlage, index) => (
        <WerkboekPagina
          key={bijlage.id || index}
          label={`Bijlage ${index + 1}`}
          icoon="bijlage"
          titel={tekst(bijlage.titel || bijlage.naam, "Hulpbron")}
        >
          <div className="pdf-info-grid">
            <PdfInfoRegel label="Deeltaak" waarde={bijlage.deeltaakTitel} />
            <PdfInfoRegel label="Oefening" waarde={bijlage.oefeningTitel} />
            <PdfInfoRegel label="Type" waarde={bijlage.type || bijlage.soort} />
          </div>

          <PdfTekstOnderdeel
            label="Inhoud"
            waarde={tekstUitObject(bijlage, [
              "tekst",
              "inhoud",
              "uitleg",
              "beschrijving",
              "bron",
              "link",
              "url",
            ])}
          />
        </WerkboekPagina>
      ))}
    </>
  );
}

function PdfTekstOnderdeel({ label, waarde }) {
  const regels = waardeAlsRegels(waarde);
  if (regels.length === 0) return null;

  return (
    <section className="pdf-onderdeel">
      <h3>{label}</h3>

      {regels.length === 1 ? (
        <p>{regels[0]}</p>
      ) : (
        <ul>
          {regels.map((regel, index) => (
            <li key={index}>{regel}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PdfLijstOnderdeel({ label, items }) {
  const regels = safeArray(items).map((item) => tekst(item)).filter(Boolean);
  if (regels.length === 0) return null;

  return (
    <section className="pdf-onderdeel">
      <h3>{label}</h3>
      <ul>
        {regels.map((regel, index) => (
          <li key={index}>{regel}</li>
        ))}
      </ul>
    </section>
  );
}

function PdfInfoBlok({ titel, regels }) {
  const zichtbareRegels = safeArray(regels).filter((regel) =>
    tekst(regel?.waarde)
  );

  if (zichtbareRegels.length === 0) {
    return <p className="pdf-hint">Nog niet ingevuld.</p>;
  }

  return (
    <section className="pdf-info-blok">
      {titel && <h3>{titel}</h3>}

      <dl className="pdf-info-grid">
        {zichtbareRegels.map((regel, index) => (
          <div key={`${regel.label}-${index}`}>
            <dt>{regel.label}</dt>
            <dd>{regel.waarde}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function PdfInfoRegel({ label, waarde }) {
  if (!tekst(waarde)) return null;

  return (
    <div>
      <dt>{label}</dt>
      <dd>{waarde}</dd>
    </div>
  );
}

