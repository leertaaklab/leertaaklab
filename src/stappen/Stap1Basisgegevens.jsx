import React from "react";
import { profielModules } from "../data/profielModules";
import "./Stap1Ontwerpkader.css";

export default function Stap1Basisgegevens({ basisgegevens, updateVeld }) {
  const [openBlok, setOpenBlok] = React.useState(null);

  function toggleOpen(naam) {
    setOpenBlok((huidig) => (huidig === naam ? null : naam));
  }

  function safeArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function toggleArrayItem(veld, item) {
    const huidige = safeArray(basisgegevens[veld]);

    if (huidige.includes(item)) {
      updateVeld(
        veld,
        huidige.filter((x) => x !== item)
      );
    } else {
      updateVeld(veld, [...huidige, item]);
    }
  }

  const leerjaren = [
    "Leerjaar 1",
    "Leerjaar 2",
    "Leerjaar 3",
    "Leerjaar 4",
  ];

  const niveaus = [
    "Basisberoepsgerichte leerweg",
    "Kaderberoepsgerichte leerweg",
    "Gemengde leerweg",
    "Theoretische leerweg",
  ];

  const vakken = [
    "Nederlands",
    "Engels",
    "Wiskunde",
    "Mens & Natuur",
    "Mens & Maatschappij",
    "Burgerschap",
    "Digitale geletterdheid",
    "LOB",
    "Kunst & Cultuur",
    "Bewegen en sport",
  ];

  const profielen = Object.keys(profielModules);

  const beschikbareModules = safeArray(basisgegevens.profielen).flatMap(
    (profiel) => profielModules[profiel] || []
  );

  function KeuzeBlok({ titel, veld, opties, introductie }) {
    const gekozen = safeArray(basisgegevens[veld]);
    const open = openBlok === veld;

    return (
      <div className="summary-box keuze-blok">
        <button
          type="button"
          className={`keuze-toggle ${open ? "open" : ""}`}
          onClick={() => toggleOpen(veld)}
        >
          {titel}
        </button>

        {open && (
          <>
            {introductie && (
              <p className="keuze-toelichting">{introductie}</p>
            )}

            <div className="checkbox-group">
              {safeArray(opties).map((optie) => (
                <label key={optie} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={gekozen.includes(optie)}
                    onChange={() => toggleArrayItem(veld, optie)}
                  />
                  {optie}
                </label>
              ))}
            </div>
          </>
        )}

        <div className="keuze-samenvatting">
          {gekozen.length > 0 ? (
            <ul>
              {gekozen.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>Nog niets gekozen</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="form-block stap1">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/blueprint.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />

          <h2 className="stap-titel">Ontwerpkader</h2>
        </div>

        <p className="step-intro">
          Welkom bij LeertaakLab.
          <br />
          <br />
          Ontwerp stap voor stap een betekenisvolle leertaak voor jouw
          leerlingen.
          <br />
          <br />
          Kies hier de vakken, profielen of modules die je wilt betrekken bij de
          leertaak.
          <br />
          <br />
          Je kunt ook eerst vanuit een vraagstuk of praktijkcontext ontwerpen.
          LeertaakLab helpt je vervolgens bij het vinden van passende leerdoelen
          en vakbijdragen.
        </p>
      </header>

      <KeuzeBlok
        titel="Onderwijstype"
        veld="onderwijstype"
        opties={["vmbo", "praktijkonderwijs", "ISK", "vso", "mbo niveau 1"]}
      />

      <KeuzeBlok titel="Leerjaren" veld="leerjaren" opties={leerjaren} />

      <KeuzeBlok titel="Niveaus" veld="niveaus" opties={niveaus} />

      <KeuzeBlok
        titel="Vakken"
        veld="vakken"
        opties={vakken}
        introductie="Welke vakken wil je bewust betrekken bij deze leertaak?"
      />

      <KeuzeBlok
        titel="Profielen"
        veld="profielen"
        opties={profielen}
        introductie="Kies eventueel een profiel als dit richting geeft aan jouw ontwerp."
      />

      <KeuzeBlok
        titel="Profielmodules"
        veld="profielmodules"
        opties={beschikbareModules}
        introductie="Je hoeft niet per se een profielmodule te kiezen. Kies alleen modules die passen bij jouw onderwijscontext."
      />
    </div>
  );
}