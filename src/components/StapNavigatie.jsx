import React from "react";

const stapIconen = [
  "blueprint.svg",
  "objects-column.svg",
  "square-crosshair.svg",
  "master-plan.svg",
  "layers.svg",
  "flask.svg",
  "text-box-edit.svg",
  "file-export.svg",
];

export default function StapNavigatie({
  stappen,
  stap,
  setStap,
  gaNaarStart,
}) {
  return (
    <nav className="stap-menu" aria-label="Stappen">
      <button
        type="button"
        className="stap-menu-item stap-menu-start"
        onClick={gaNaarStart}
      >
        <span className="stap-menu-actief-lijn" />

        <img
          src="/icons/compass-alt.svg"
          alt=""
          className="stap-menu-icoon"
          aria-hidden="true"
        />

        <span className="stap-menu-tekst">Start in het Lab</span>
      </button>

      {stappen.map((stapNaam, index) => {
        const stapNummer = index + 1;
        const actief = stap === stapNummer;

        return (
          <button
            key={`${stapNummer}-${stapNaam}`}
            type="button"
            className={`stap-menu-item ${actief ? "actief" : ""}`}
            onClick={() => setStap(stapNummer)}
          >
            <span className="stap-menu-actief-lijn" />

            <img
              src={`/icons/${stapIconen[index]}`}
              alt=""
              className="stap-menu-icoon"
              aria-hidden="true"
            />

            <span className="stap-menu-tekst">{stapNaam}</span>
          </button>
        );
      })}
    </nav>
  );
}