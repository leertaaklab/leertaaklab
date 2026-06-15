import React, { useState } from "react";
import { jsPDF } from "jspdf";
import "./StartInHetLab.css";
import logo from "./assets/leertaaklab-logo-zonder.png";

const ontwerpvragen = [
  {
    icoon: "/icons/user-check.svg",
    titel: "Voor wie ontwerpen we?",
    vraag:
      "Wie zijn onze leerlingen? Wat kunnen zij al? Waar lopen zij tegenaan?",
    opbrengst: "Beschrijving van de doelgroep",
    opbrengstVoor: "stap 1",
    schrijfregels: 4,
  },
  {
    icoon: "/icons/location-crosshairs.svg",
    titel: "Welke praktijkcontext staat centraal?",
    vraag:
      "Waar speelt het leren zich af? Welke echte situatie maakt het leren betekenisvol?",
    opbrengst: "Praktijkcontext",
    opbrengstVoor: "stap 2",
    schrijfregels: 3,
  },
  {
    icoon: "/icons/target.svg",
    titel: "Wat moeten leerlingen uiteindelijk kunnen?",
    vraag:
      "Welke taak, handeling of opbrengst willen we dat leerlingen straks kunnen uitvoeren?",
    opbrengst: "Vraagstuk of complexe taak",
    opbrengstVoor: "stap 1",
    schrijfregels: 4,
  },
  {
    icoon: "/icons/book-open-cover.svg",
    titel: "Welke vakken dragen bij?",
    vraag:
      "Welke vakken zijn betrokken? Welke kennis, vaardigheden, bronnen of voorbeelden brengen zij in?",
    opbrengst: "Vakbijdragen en bronnen",
    opbrengstVoor: "stap 1",
    schrijfregels: 6,
  },
  {
    icoon: "/icons/task-checklist.svg",
    titel: "Hoe zien we dat leerlingen het kunnen?",
    vraag:
      "Wat maken, doen of leveren leerlingen in als bewijs dat het leren gelukt is?",
    opbrengst: "Bewijs van leren",
    opbrengstVoor: "stap 1",
    schrijfregels: 4,
  },
];

const vervolgvragen = [
  "Welke input nemen we mee naar stap 1 Ontwerpkader?",
  "Welke informatie hebben we nog nodig voor stap 1?",
  "Welke input nemen we mee naar stap 2 Praktijkcontext?",
  "Welke bronnen, voorbeelden of praktijkinformatie moeten we nog verzamelen?",
];

function laadAfbeeldingAlsDataUrl(url) {
  return fetch(url)
    .then((response) => response.blob())
    .then(
      (blob) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onloadend = () => {
            const img = new Image();

            img.onload = () => {
              resolve({
                dataUrl: reader.result,
                breedte: img.naturalWidth,
                hoogte: img.naturalHeight,
              });
            };

            img.onerror = reject;
            img.src = reader.result;
          };

          reader.onerror = reject;
          reader.readAsDataURL(blob);
        })
    );
}

function voegLogoToe(doc, logoAfbeelding, x, y) {
  const maxLogoBreedte = 48;
  const maxLogoHoogte = 18;
  const verhouding = logoAfbeelding.breedte / logoAfbeelding.hoogte;

  let logoBreedte = maxLogoBreedte;
  let logoHoogte = logoBreedte / verhouding;

  if (logoHoogte > maxLogoHoogte) {
    logoHoogte = maxLogoHoogte;
    logoBreedte = logoHoogte * verhouding;
  }

  doc.addImage(
    logoAfbeelding.dataUrl,
    "PNG",
    x,
    y,
    logoBreedte,
    logoHoogte
  );
}

function tekenSchrijflijnen(doc, x, y, breedte, aantal = 3) {
  doc.setDrawColor(218, 213, 200);
  doc.setLineWidth(0.2);

  for (let i = 0; i < aantal; i += 1) {
    const regelY = y + i * 7;
    doc.line(x, regelY, x + breedte, regelY);
  }

  return y + aantal * 7;
}

function tekenVervolgBlok(doc, y, instellingen) {
  const {
    margeLinks,
    margeRechts,
    paginaBreedte,
    tekstBreedte,
    goud,
    donkerGoud,
    zwart,
    grijs,
    lichtGrijs,
  } = instellingen;

  if (y > 145) {
    doc.addPage();
    y = 28;
  }

  doc.setDrawColor(...lichtGrijs);
  doc.setLineWidth(0.25);
  doc.line(margeLinks, y - 5, paginaBreedte - margeRechts, y - 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.2);
  doc.setTextColor(...goud);
  doc.text("06", margeLinks, y + 2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.2);
  doc.setTextColor(...zwart);
  doc.text("Van startgesprek naar stap 1 en 2", margeLinks + 12, y + 2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(...grijs);

  const uitleg = doc.splitTextToSize(
    "Bespreek samen welke opbrengsten jullie meenemen naar stap 1 Ontwerpkader en stap 2 Praktijkcontext. Noteer ook welke informatie, bronnen of voorbeelden nog nodig zijn.",
    tekstBreedte - 12
  );

  doc.text(uitleg, margeLinks + 12, y + 10);

  y = y + 10 + uitleg.length * 5 + 8;

  vervolgvragen.forEach((vraag) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.6);
    doc.setTextColor(...donkerGoud);
    doc.text(vraag, margeLinks + 12, y);

    y = tekenSchrijflijnen(
      doc,
      margeLinks + 12,
      y + 7,
      tekstBreedte - 12,
      3
    );

    y += 8;
  });

  return y;
}

function voegVoettekstToe(doc, margeLinks) {
  const aantalPaginas = doc.getNumberOfPages();

  for (let pagina = 1; pagina <= aantalPaginas; pagina += 1) {
    doc.setPage(pagina);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);

    doc.text(
      "Ontwikkeld met LeertaakLab - ontwerpstudio voor complexe leertaken",
      margeLinks,
      286
    );

    doc.text(String(pagina), 190, 286);
  }
}

async function exporteerStartgesprekPdf() {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const goud = [201, 162, 39];
  const donkerGoud = [138, 111, 31];
  const zwart = [31, 31, 31];
  const grijs = [90, 90, 90];
  const lichtGrijs = [230, 226, 216];

  const paginaBreedte = 210;
  const margeLinks = 22;
  const margeRechts = 22;
  const tekstBreedte = paginaBreedte - margeLinks - margeRechts;

  try {
    const logoAfbeelding = await laadAfbeeldingAlsDataUrl(logo);
    voegLogoToe(doc, logoAfbeelding, margeLinks, 16);
  } catch {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...zwart);
    doc.text("LeertaakLab", margeLinks, 28);
  }

  let y = 52;

  doc.setDrawColor(...goud);
  doc.setLineWidth(1.2);
  doc.line(margeLinks, y - 2, margeLinks, y + 37);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...donkerGoud);
  doc.text("ONTWERPKAART", margeLinks + 8, y);
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...zwart);
  doc.text("Startgesprek", margeLinks + 8, y + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.2);
  doc.setTextColor(...grijs);

  const intro = doc.splitTextToSize(
    "Samen ontwerpen begint met een goed gesprek. Neem samen de tijd voor deze ontwerpvragen. Gebruik de opbrengsten straks als input voor stap 1 Ontwerpkader en stap 2 Praktijkcontext.",
    tekstBreedte - 8
  );

  doc.text(intro, margeLinks + 8, y + 23);

  y = 98;

  ontwerpvragen.forEach((item, index) => {
    const vraagRegels = doc.splitTextToSize(item.vraag, tekstBreedte - 12);
    const aantalSchrijfregels = item.schrijfregels || 3;

    const benodigdeHoogte =
      10 + vraagRegels.length * 5 + 4 + 9 + aantalSchrijfregels * 7 + 14;

    if (y + benodigdeHoogte > 270) {
      doc.addPage();
      y = 28;
    }

    doc.setDrawColor(...lichtGrijs);
    doc.setLineWidth(0.25);
    doc.line(margeLinks, y - 5, paginaBreedte - margeRechts, y - 5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.2);
    doc.setTextColor(...goud);
    doc.text(String(index + 1).padStart(2, "0"), margeLinks, y + 2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.2);
    doc.setTextColor(...zwart);
    doc.text(item.titel, margeLinks + 12, y + 2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    doc.setTextColor(...grijs);
    doc.text(vraagRegels, margeLinks + 12, y + 10);

    const opbrengstY = y + 10 + vraagRegels.length * 5 + 4;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.6);
    doc.setTextColor(...donkerGoud);
    doc.text(
      `Opbrengst voor ${item.opbrengstVoor}: ${item.opbrengst}`,
      margeLinks + 12,
      opbrengstY
    );

    const eindY = tekenSchrijflijnen(
      doc,
      margeLinks + 12,
      opbrengstY + 9,
      tekstBreedte - 12,
      aantalSchrijfregels
    );

    y = eindY + 11;
  });

  y = tekenVervolgBlok(doc, y, {
    margeLinks,
    margeRechts,
    paginaBreedte,
    tekstBreedte,
    goud,
    donkerGoud,
    zwart,
    grijs,
    lichtGrijs,
  });

  doc.setDrawColor(...lichtGrijs);
  doc.setLineWidth(0.25);
  doc.line(margeLinks, y - 5, paginaBreedte - margeRechts, y - 5);

  voegVoettekstToe(doc, margeLinks);

  doc.save("LeertaakLab-startgesprek.pdf");
}

export default function StartInHetLab({ onStart }) {
  const [toonStartgesprek, setToonStartgesprek] = useState(false);

  return (
    <main className="startlab-scherm">
      <section className="startlab-home" aria-labelledby="startlab-titel">
        <header className="startlab-logo-rij">
          <img src={logo} alt="LeertaakLab" className="startlab-logo" />
        </header>

        <section className="startlab-home-tekst">
          <p className="startlab-label">Start in het Lab</p>

          <h1 id="startlab-titel" className="visueel-verborgen">
            LeertaakLab
          </h1>

          <p className="startlab-lead">
            LeertaakLab helpt docententeams om samen complexe leertaken te
            ontwerpen.
          </p>

          <p className="startlab-intro">
            Begin met een startgesprek of ga direct naar de ontwerpomgeving.
            Daarna bouw je stap voor stap aan leerdoelen, deeltaken,
            werkmateriaal en export.
          </p>
        </section>

        <footer className="startlab-home-acties">
          <button
            type="button"
            className="startlab-knop-primair"
            onClick={() => setToonStartgesprek(true)}
          >
            Startgesprek openen
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            className="startlab-knop-secundair"
            onClick={onStart}
          >
            Direct naar LeertaakLab
          </button>
        </footer>
      </section>

      {toonStartgesprek && (
        <StartgesprekModal
          vragen={ontwerpvragen}
          onSluiten={() => setToonStartgesprek(false)}
          onStart={onStart}
        />
      )}
    </main>
  );
}

function StartgesprekModal({ vragen, onSluiten, onStart }) {
  return (
    <div className="startlab-modal-laag" role="dialog" aria-modal="true">
      <section className="startlab-modal">
        <header className="startlab-modal-kop">
          <div>
            <p className="startlab-label">Startgesprek</p>

            <h2>Bespreek samen de basis van jullie leertaak</h2>

            <p>
              Neem samen de tijd voor deze ontwerpvragen. De opbrengsten gebruik
              je straks als input voor stap 1 Ontwerpkader en stap 2
              Praktijkcontext.
            </p>
          </div>

          <button
            type="button"
            className="startlab-sluitknop"
            onClick={onSluiten}
            aria-label="Startgesprek sluiten"
          >
            ×
          </button>
        </header>

        <section
          className="startlab-vragen"
          aria-label="Vragen voor het startgesprek"
        >
          {vragen.map((item) => (
            <details key={item.titel} className="startlab-vraagkaart">
              <summary>
                <span className="startlab-icoonvak">
                  <img src={item.icoon} alt="" aria-hidden="true" />
                </span>

                <span className="startlab-vraagtitel">{item.titel}</span>

                <span className="startlab-opbrengst">
                  Naar {item.opbrengstVoor}: {item.opbrengst}
                </span>

                <span className="startlab-pijl" aria-hidden="true">
                  ›
                </span>
              </summary>

              <div className="startlab-vraaginhoud">
                <p>{item.vraag}</p>
              </div>
            </details>
          ))}

          <details className="startlab-vraagkaart">
            <summary>
              <span className="startlab-icoonvak">
                <img src="/icons/compass-alt.svg" alt="" aria-hidden="true" />
              </span>

              <span className="startlab-vraagtitel">
                Van startgesprek naar stap 1 en 2
              </span>

              <span className="startlab-opbrengst">
                Input voor ontwerp
              </span>

              <span className="startlab-pijl" aria-hidden="true">
                ›
              </span>
            </summary>

            <div className="startlab-vraaginhoud">
              <p>
                Bespreek welke opbrengsten jullie meenemen naar stap 1
                Ontwerpkader en stap 2 Praktijkcontext. Noteer ook welke
                informatie, bronnen of voorbeelden nog nodig zijn.
              </p>
            </div>
          </details>
        </section>

        <footer className="startlab-modal-acties">
          <button
            type="button"
            className="startlab-knop-secundair"
            onClick={exporteerStartgesprekPdf}
          >
            Download gespreksvragen
          </button>

          <button
            type="button"
            className="startlab-knop-primair"
            onClick={onStart}
          >
            Start met ontwerpen
            <span aria-hidden="true">→</span>
          </button>
        </footer>
      </section>
    </div>
  );
}