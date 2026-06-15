import React from "react";
import "./Stap2Onderwijsontwerp.css";

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

const doelgroepen = [
  "Leerlingen",
  "Jongeren",
  "Kinderen",
  "Ouderen",
  "Cliënten",
  "Bewoners",
  "Klanten",
  "Bezoekers",
  "Medewerkers",
];

const praktijkcontexten = [
  "School",
  "Wijk",
  "Zorginstelling",
  "Bedrijf",
  "Winkel",
  "Evenement",
  "Natuurgebied",
  "Sportvereniging",
  "Beroepspraktijk",
];

const betrokkenenOpties = [
  "Bewoners",
  "Cliënten",
  "Familie",
  "Vrijwilligers",
  "Medewerkers",
  "Bezoekers",
  "Klanten",
  "Leerlingen",
  "Ouders/verzorgers",
  "Praktijkbegeleider",
  "Activiteitenbegeleider",
];

const ruimtesOpties = [
  "Klaslokaal",
  "Restaurant",
  "Ontmoetingsruimte",
  "Tuin",
  "Werkplaats",
  "Keuken",
  "Winkelruimte",
  "Buitenruimte",
  "Praktijkruimte",
  "Balie/receptie",
];

const materialenOpties = [
  "Laptop",
  "Tablet",
  "Gereedschap",
  "Plantbakken",
  "Tafels",
  "Stoelen",
  "Promotiemateriaal",
  "Werkbladen",
  "Meetlint",
  "Fotocamera",
  "Keukenmaterialen",
];

const betekenisvolleHandelingenOpties = [
  "Bewoners begeleiden",
  "Hulpvragen signaleren",
  "Activiteiten organiseren",
  "Voorlichting geven",
  "Klanten adviseren",
  "Producten presenteren",
  "Gesprekken voeren",
  "Informatie verzamelen",
  "Onderzoek uitvoeren",
  "Groene ruimte ontwerpen",
  "Planten verzorgen",
  "Onderhoud uitvoeren",
  "Plannen",
  "Samenwerken",
];

const leeractiviteitenGroepen = {
  Onderzoeken: ["Onderzoeken", "Observeren", "Interviewen", "Analyseren"],
  Ontwikkelen: ["Ontwerpen", "Maken", "Uitvoeren", "Oefenen"],
  Communiceren: ["Informeren", "Presenteren", "Adviseren", "Verkopen"],
  Samenwerken: ["Samenwerken", "Organiseren", "Begeleiden", "Verzorgen"],
  Reflecteren: ["Evalueren", "Reflecteren"],
};

const eindproducten = [
  "Advies",
  "Ontwerp",
  "Presentatie",
  "Film",
  "Campagne",
  "Evenement",
  "Prototype",
  "Handleiding",
  "Product",
  "Portfolio",
  "Verslag",
  "Draaiboek",
  "Werkstuk",
];

function combineerKeuzesUitBasis(basisgegevens, veld, extraVeld) {
  return [...safeArray(basisgegevens?.[veld]), basisgegevens?.[extraVeld]].filter(
    Boolean
  );
}

function KeuzeBlok({
  titel,
  veld,
  opties,
  introductie,
  extraVeld,
  extraLabel,
  extraPlaceholder,
  basisgegevens,
  openBlok,
  toggleOpen,
  toggleArrayItem,
  updateTekstveld,
}) {
  const gekozen = combineerKeuzesUitBasis(basisgegevens, veld, extraVeld);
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
          {introductie && <p className="keuze-toelichting">{introductie}</p>}

          <div className="checkbox-group">
            {safeArray(opties).map((optie) => (
              <label key={optie} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={safeArray(basisgegevens[veld]).includes(optie)}
                  onChange={() => toggleArrayItem(veld, optie)}
                />
                {optie}
              </label>
            ))}
          </div>

          <div className="extra-invoer">
            <label className="label">{extraLabel}</label>

            <input
              className="tekstveld"
              value={basisgegevens[extraVeld] || ""}
              onChange={(e) => updateTekstveld(extraVeld, e.target.value)}
              placeholder={extraPlaceholder}
            />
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

function TekstBlok({
  titel,
  veld,
  introductie,
  placeholder,
  basisgegevens,
  openBlok,
  toggleOpen,
  updateTekstveld,
  groot = true,
}) {
  const open = openBlok === veld;
  const waarde = basisgegevens[veld] || "";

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
          {introductie && <p className="keuze-toelichting">{introductie}</p>}

          {groot ? (
            <textarea
              className="tekstveld-groot"
              value={waarde}
              onChange={(e) => updateTekstveld(veld, e.target.value)}
              placeholder={placeholder}
            />
          ) : (
            <input
              className="tekstveld"
              value={waarde}
              onChange={(e) => updateTekstveld(veld, e.target.value)}
              placeholder={placeholder}
            />
          )}
        </>
      )}

      <div className="keuze-samenvatting">
        {waarde ? (
          <ul>
            <li>{waarde}</li>
          </ul>
        ) : (
          <p>Nog niets ingevuld</p>
        )}
      </div>
    </div>
  );
}

function LeeractiviteitenBlok({
  basisgegevens,
  openBlok,
  toggleOpen,
  toggleArrayItem,
  updateTekstveld,
  gekozenLeeractiviteiten,
}) {
  const open = openBlok === "leeractiviteiten";

  return (
    <div className="summary-box keuze-blok">
      <button
        type="button"
        className={`keuze-toggle ${open ? "open" : ""}`}
        onClick={() => toggleOpen("leeractiviteiten")}
      >
        Leeractiviteiten
      </button>

      {open && (
        <>
          <p className="keuze-toelichting">
            Welke activiteiten voeren leerlingen uit tijdens deze leertaak?
          </p>

          {Object.entries(leeractiviteitenGroepen).map(([groep, activiteiten]) => (
            <div key={groep} className="activiteit-groep">
              <h4>{groep}</h4>

              <div className="checkbox-group">
                {activiteiten.map((activiteit) => (
                  <label key={activiteit} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={safeArray(
                        basisgegevens.leeractiviteiten
                      ).includes(activiteit)}
                      onChange={() =>
                        toggleArrayItem("leeractiviteiten", activiteit)
                      }
                    />
                    {activiteit}
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div className="extra-invoer">
            <label className="label">Andere leeractiviteit</label>

            <input
              className="tekstveld"
              value={basisgegevens.andereLeeractiviteit || ""}
              onChange={(e) =>
                updateTekstveld("andereLeeractiviteit", e.target.value)
              }
              placeholder="Bijvoorbeeld: testen, experimenteren"
            />
          </div>
        </>
      )}

      <div className="keuze-samenvatting">
        {gekozenLeeractiviteiten.length > 0 ? (
          <ul>
            {gekozenLeeractiviteiten.map((item) => (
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

function PraktijkcontextIntro() {
  return (
    <div className="summary-box onderwijscontext-kaart">
      <h3>Praktijkcontext verrijken</h3>

      <p>
        LeertaakLab gebruikt deze informatie later bij het maken van
        Check-ins, opdrachten, hulpkaarten en ander leerlingmateriaal.
      </p>

      <p>
        Hoe concreter je de praktijk beschrijft, hoe beter LeertaakLab de
        vertaalslag kan maken naar herkenbare casussen, rekenopgaven,
        analysevragen, praktijkopdrachten en werkbladen.
      </p>

      <div className="context-item">
        <strong>Voorbeeld</strong>
        <p>
          Minder sterk: <em>zorginstelling</em>. Sterker:
          <em>
            {" "}
            Woonzorgcentrum De Linde, waar nieuwe bewoners elkaar nog niet
            goed kennen en leerlingen een ontmoetingsmiddag organiseren
            met bewoners, familie en vrijwilligers.
          </em>
        </p>
      </div>

      <div className="context-item">
        <strong>
          Verschil tussen betekenisvolle handelingen en leeractiviteiten
        </strong>

        <p>
          Een betekenisvolle handeling beschrijft wat mensen in de praktijk
          doen. Een leeractiviteit beschrijft hoe leerlingen leren.
        </p>

        <ul>
          <li>Bewoners begeleiden → betekenisvolle handeling</li>
          <li>Klanten adviseren → betekenisvolle handeling</li>
          <li>Plantvak ontwerpen → betekenisvolle handeling</li>
          <li>Onderzoeken → leeractiviteit</li>
          <li>Presenteren → leeractiviteit</li>
          <li>Samenwerken → leeractiviteit</li>
        </ul>
      </div>
    </div>
  );
}

export default function Stap2Context({ basisgegevens, updateBasis }) {
  const [openBlok, setOpenBlok] = React.useState(null);

  function toggleOpen(naam) {
    setOpenBlok((huidig) => (huidig === naam ? null : naam));
  }

  function toggleArrayItem(veld, item) {
    const huidige = safeArray(basisgegevens[veld]);

    if (huidige.includes(item)) {
      updateBasis(
        veld,
        huidige.filter((x) => x !== item)
      );
    } else {
      updateBasis(veld, [...huidige, item]);
    }
  }

  function updateTekstveld(veld, waarde) {
    updateBasis(veld, waarde);
  }

  const gekozenDoelgroepen = combineerKeuzesUitBasis(
    basisgegevens,
    "doelgroepen",
    "andereDoelgroep"
  );

  const gekozenPraktijkcontexten = combineerKeuzesUitBasis(
    basisgegevens,
    "praktijkcontexten",
    "anderePraktijkcontext"
  );

  const gekozenBetrokkenen = combineerKeuzesUitBasis(
    basisgegevens,
    "betrokkenen",
    "andereBetrokkene"
  );

  const gekozenRuimtes = combineerKeuzesUitBasis(
    basisgegevens,
    "ruimtes",
    "andereRuimte"
  );

  const gekozenMaterialen = combineerKeuzesUitBasis(
    basisgegevens,
    "materialen",
    "anderMateriaal"
  );

  const gekozenBeroepshandelingen = combineerKeuzesUitBasis(
    basisgegevens,
    "beroepshandelingen",
    "andereBeroepshandeling"
  );

  const gekozenLeeractiviteiten = combineerKeuzesUitBasis(
    basisgegevens,
    "leeractiviteiten",
    "andereLeeractiviteit"
  );

  const gekozenEindproducten = combineerKeuzesUitBasis(
    basisgegevens,
    "eindproducten",
    "anderEindproduct"
  );

  const activiteitZinnen = {
    Onderzoeken: "verzamelen leerlingen informatie",
    Observeren: "observeren zij de praktijk",
    Interviewen: "voeren zij gesprekken",
    Analyseren: "leggen zij verbanden",
    Ontwerpen: "werken zij ideeën uit",
    Maken: "maken zij een passend product",
    Uitvoeren: "voeren zij onderdelen uit in de praktijk",
    Organiseren: "plannen en organiseren zij de activiteit",
    Samenwerken: "werken zij samen aan een resultaat",
    Presenteren: "presenteren zij hun keuzes en opbrengsten",
    Informeren: "geven zij informatie aan anderen",
    Adviseren: "geven zij een onderbouwd advies",
    Begeleiden: "bieden zij passende ondersteuning",
    Verzorgen: "handelen zij zorgvuldig en veilig",
    Verkopen: "communiceren zij klantgericht",
    Evalueren: "beoordelen zij proces en product",
    Reflecteren: "kijken zij terug op hun leerproces",
    Oefenen: "oefenen zij met kennis en vaardigheden",
  };

  const activiteitTekst = gekozenLeeractiviteiten.length
    ? gekozenLeeractiviteiten
        .map(
          (activiteit) =>
            activiteitZinnen[activiteit] || activiteit.toLowerCase()
        )
        .join(", ")
    : "werken leerlingen met verschillende leeractiviteiten";

  const contextTekst = gekozenPraktijkcontexten.length
    ? gekozenPraktijkcontexten.join(", ").toLowerCase()
    : "een passende praktijkcontext";

  const locatieTekst = basisgegevens.locatie
    ? ` in ${basisgegevens.locatie}`
    : ` binnen ${contextTekst}`;

  const doelgroepTekst = gekozenDoelgroepen.length
    ? gekozenDoelgroepen.join(", ").toLowerCase()
    : "een passende doelgroep";


  const ruimtesTekst = gekozenRuimtes.length
    ? gekozenRuimtes.join(", ").toLowerCase()
    : "beschikbare ruimtes";

  const materialenTekst = gekozenMaterialen.length
    ? gekozenMaterialen.join(", ").toLowerCase()
    : "beschikbare materialen";

  const eindproductTekst = gekozenEindproducten.length
    ? gekozenEindproducten.join(" en ").toLowerCase()
    : "een passend eindproduct";

  const beroepshandelingTekst = gekozenBeroepshandelingen.length
    ? gekozenBeroepshandelingen.join(", ").toLowerCase()
    : "passende beroepshandelingen";

    const ontwerpbeschrijving = basisgegevens.vraagstuk
    ? `Deze leertaak speelt zich af${locatieTekst}. Leerlingen werken voor of met ${doelgroepTekst}. Zij werken aan het vraagstuk: "${basisgegevens.vraagstuk}". ${
        basisgegevens.situatie
          ? `De praktijksituatie is: ${basisgegevens.situatie}`
          : "De praktijksituatie wordt verder uitgewerkt."
      } ${
        basisgegevens.uitdaging
          ? `De belangrijkste uitdaging of behoefte is: ${basisgegevens.uitdaging}`
          : "De uitdaging of behoefte wordt verder beschreven."
      } Tijdens de leertaak ${activiteitTekst}. Binnen deze praktijk spelen de volgende betekenisvolle handelingen een rol: ${beroepshandelingTekst}.. Daarbij maken zij gebruik van ${ruimtesTekst} en ${materialenTekst}. De opbrengst verwerken zij in ${eindproductTekst}.`
    : "Vul een vraagstuk in om een ontwerpbeschrijving te genereren.";
  const keuzeBlokProps = {
    basisgegevens,
    openBlok,
    toggleOpen,
    toggleArrayItem,
    updateTekstveld,
  };

  return (
    <div className="form-block stap2">
      <header className="stap-kop">
        <div className="stap-titel-rij">
          <img
            src="/icons/objects-column.svg"
            alt=""
            className="stap-icoon-img"
            aria-hidden="true"
          />
  
          <h2 className="stap-titel">Onderwijsontwerp</h2>
        </div>
  
        <p className="step-intro">
        Beschrijf hier de praktijkvraag waar de leertaak om draait.
        <br />
        <br />
        Je kiest voor wie leerlingen werken, in welke context dit gebeurt en
        welk eindproduct daarbij past. Daarna verrijk je de praktijkcontext,
        zodat LeertaakLab later passende Check-ins, opdrachten en
        leerlingmateriaal kan voorstellen.
      </p>
    </header>

    <TekstBlok
        titel="Vraag, wens of opdracht"
        veld="vraagstuk"
        introductie="Waar start deze leertaak mee? Formuleer dit als een echte vraag, wens of opdracht uit de praktijk."
        placeholder="Bijvoorbeeld: Hoe kunnen wij ouderen helpen zich welkom te voelen?"
        basisgegevens={basisgegevens}
        openBlok={openBlok}
        toggleOpen={toggleOpen}
        updateTekstveld={updateTekstveld}
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Doelgroep"
        veld="doelgroepen"
        opties={doelgroepen}
        introductie="Voor wie of met wie voeren leerlingen deze leertaak uit?"
        extraVeld="andereDoelgroep"
        extraLabel="Andere doelgroep"
        extraPlaceholder="Bijvoorbeeld: mantelzorgers, ouders, buurtbewoners"
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Praktijkcontext"
        veld="praktijkcontexten"
        opties={praktijkcontexten}
        introductie="Waar speelt het vraagstuk zich globaal af?"
        extraVeld="anderePraktijkcontext"
        extraLabel="Andere praktijkcontext"
        extraPlaceholder="Bijvoorbeeld: kinderboerderij, buurthuis, leerwerkbedrijf"
      />

      <PraktijkcontextIntro />

      <TekstBlok
        titel="Locatie"
        veld="locatie"
        introductie="Waar speelt de leertaak concreet? Een concrete locatie helpt later bij het maken van herkenbare opdrachten."
        placeholder="Bijvoorbeeld: Woonzorgcentrum De Linde, buurthuis De Brink, schoolplein, winkelcentrum"
        basisgegevens={basisgegevens}
        openBlok={openBlok}
        toggleOpen={toggleOpen}
        updateTekstveld={updateTekstveld}
        groot={false}
      />

      <TekstBlok
        titel="Situatie"
        veld="situatie"
        introductie="Beschrijf kort wat er speelt in de praktijk. Wat gebeurt er, wat is de aanleiding of wat merken mensen?"
        placeholder="Bijvoorbeeld: Er wordt een ontmoetingsmiddag georganiseerd. Nieuwe bewoners kennen elkaar nog niet goed."
        basisgegevens={basisgegevens}
        openBlok={openBlok}
        toggleOpen={toggleOpen}
        updateTekstveld={updateTekstveld}
      />

      <TekstBlok
        titel="Uitdaging of behoefte"
        veld="uitdaging"
        introductie="Wat is het probleem, de behoefte of de kans waar leerlingen aan werken?"
        placeholder="Bijvoorbeeld: Bewoners voelen zich niet altijd betrokken. Nieuwe bewoners vinden het lastig om contact te maken."
        basisgegevens={basisgegevens}
        openBlok={openBlok}
        toggleOpen={toggleOpen}
        updateTekstveld={updateTekstveld}
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Betrokkenen"
        veld="betrokkenen"
        opties={betrokkenenOpties}
        introductie="Wie spelen een rol in de praktijkcontext?"
        extraVeld="andereBetrokkene"
        extraLabel="Andere betrokkene"
        extraPlaceholder="Bijvoorbeeld: wijkcoach, opdrachtgever, praktijkbegeleider"
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Beschikbare ruimtes"
        veld="ruimtes"
        opties={ruimtesOpties}
        introductie="Welke ruimtes kunnen leerlingen gebruiken of onderzoeken?"
        extraVeld="andereRuimte"
        extraLabel="Andere ruimte"
        extraPlaceholder="Bijvoorbeeld: beweegtuin, aula, magazijn"
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Materialen en middelen"
        veld="materialen"
        opties={materialenOpties}
        introductie="Welke materialen, middelen of hulpmiddelen zijn beschikbaar?"
        extraVeld="anderMateriaal"
        extraLabel="Ander materiaal of middel"
        extraPlaceholder="Bijvoorbeeld: flyers, bloemen, meetlint, receptenkaarten"
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Betekenisvolle handelingen in de praktijk"
        veld="beroepshandelingen"
        opties={betekenisvolleHandelingenOpties}
        introductie={`
        Beschrijf welke concrete handelingen mensen in deze praktijk uitvoeren.
        Het gaat niet om hoe leerlingen leren, maar om wat professionals,
        vrijwilligers, bewoners, medewerkers of andere betrokkenen daadwerkelijk doen.
        LeertaakLab gebruikt deze informatie later voor Check-ins, casussen,
        deeltaken en opdrachten.
        `}
        extraVeld="andereBeroepshandeling"
        extraLabel="Andere beroepshandeling"
        extraPlaceholder="Bijvoorbeeld: activeren, ontvangen, begeleiden bij keuze"
      />

      <LeeractiviteitenBlok
        basisgegevens={basisgegevens}
        openBlok={openBlok}
        toggleOpen={toggleOpen}
        toggleArrayItem={toggleArrayItem}
        updateTekstveld={updateTekstveld}
        gekozenLeeractiviteiten={gekozenLeeractiviteiten}
      />

      <KeuzeBlok
        {...keuzeBlokProps}
        titel="Eindproduct"
        veld="eindproducten"
        opties={eindproducten}
        introductie="Wat leveren leerlingen uiteindelijk op?"
        extraVeld="anderEindproduct"
        extraLabel="Ander eindproduct"
        extraPlaceholder="Bijvoorbeeld: draaiboek, maquette, adviesgesprek"
      />

      <div className="summary-box onderwijscontext-kaart">
        <h3>Onderwijsontwerp & contextbank</h3>

        <div className="context-item">
          <strong>Vraagstuk</strong>
          <p>{basisgegevens.vraagstuk || "Nog geen vraagstuk ingevuld"}</p>
        </div>

        <div className="context-item">
          <strong>Doelgroep</strong>
          <p>{gekozenDoelgroepen.join(", ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
          <strong>Praktijkcontext</strong>
          <p>{gekozenPraktijkcontexten.join(", ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
          <strong>Locatie</strong>
          <p>{basisgegevens.locatie || "Nog niet ingevuld"}</p>
        </div>

        <div className="context-item">
          <strong>Situatie</strong>
          <p>{basisgegevens.situatie || "Nog niet ingevuld"}</p>
        </div>

        <div className="context-item">
          <strong>Uitdaging of behoefte</strong>
          <p>{basisgegevens.uitdaging || "Nog niet ingevuld"}</p>
        </div>

        <div className="context-item">
          <strong>Betrokkenen</strong>
          <p>{gekozenBetrokkenen.join(", ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
          <strong>Ruimtes</strong>
          <p>{gekozenRuimtes.join(", ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
          <strong>Materialen en middelen</strong>
          <p>{gekozenMaterialen.join(", ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
        <strong>Betekenisvolle handelingen</strong>
          <p>{gekozenBeroepshandelingen.join(" • ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
          <strong>Leeractiviteiten</strong>
          <p>{gekozenLeeractiviteiten.join(" • ") || "Nog niet gekozen"}</p>
        </div>

        <div className="context-item">
          <strong>Eindproduct</strong>
          <p>{gekozenEindproducten.join(", ") || "Nog niet gekozen"}</p>
        </div>

        <div className="onderwijscontext-verhaal">
          <strong>Ontwerpbeschrijving</strong>
          <p>{ontwerpbeschrijving}</p>
        </div>
      </div>
    </div>
  );
}
