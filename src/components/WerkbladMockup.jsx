// WerkbladMockup.jsx
import "./WerkbladMockup.css";
import flaskIcon from "/icons/flask.svg";

export default function WerkbladMockup() {
  return (
    <div className="werkblad-preview-scherm">
      <article className="werkblad-a4">
        <aside className="werkblad-marge">
          <img src={flaskIcon} alt="" />
        </aside>

        <main className="werkblad-inhoud">
          <header className="werkblad-header">
            <p className="werkblad-label">LeertaakLab · Werkblad</p>

            <div className="werkblad-meta">
              <span>Deeltaak: Kennismaken met de doelgroep</span>
              <span>Oefening: Informatie verzamelen en verwerken</span>
              <span>Route: Oefenroute</span>
            </div>

            <h1>Werkblad · Informatie uit een tekst gebruiken</h1>

            <p className="werkblad-intro">
              In dit werkblad oefen je met het lezen en verwerken van informatie.
              Je gebruikt deze informatie straks om een bewoner goed te informeren.
            </p>
          </header>

          <WerkbladSectie titel="Dit ga ik leren">
            <p>
              Ik kan informatie uit een tekst halen en gebruiken in een gesprek
              of advies.
            </p>
          </WerkbladSectie>

          <WerkbladSectie titel="Wat ga ik doen?">
            <p>
              Lees eerst de bronkaart. Beantwoord daarna de vragen. Gebruik je
              antwoorden later bij het geven van een kort advies.
            </p>
          </WerkbladSectie>

          <WerkbladSectie titel="Aan de slag">
            <div className="vraagblok">
              <p className="vraag">Vraag 1. Waar gaat de tekst over?</p>
              <Schrijflijnen aantal={3} />
            </div>

            <div className="vraagblok">
              <p className="vraag">
                Vraag 2. Welke informatie is belangrijk voor de bewoner?
              </p>
              <Schrijflijnen aantal={3} />
            </div>

            <table className="werkblad-tabel">
              <thead>
                <tr>
                  <th>Wat lees ik?</th>
                  <th>Wat betekent dit?</th>
                  <th>Wat zeg ik tegen de bewoner?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </WerkbladSectie>

          <WerkbladSectie titel="Hulp nodig?">
            <p>
              Gebruik de bronkaart, theoriekaart of stappenkaart die bij deze
              oefening hoort.
            </p>
          </WerkbladSectie>

          <WerkbladSectie titel="Wat lever ik in?">
            <p>
              Lever dit werkblad in bij je docent of gebruik je antwoorden bij je
              gesprek of presentatie.
            </p>
          </WerkbladSectie>

          <footer className="werkblad-footer">
            <span>LeertaakLab</span>
            <span>1</span>
          </footer>
        </main>
      </article>
    </div>
  );
}

function WerkbladSectie({ titel, children }) {
  return (
    <section className="werkblad-sectie">
      <div className="sectie-accent"></div>
      <div>
        <h2>{titel}</h2>
        {children}
      </div>
    </section>
  );
}

function Schrijflijnen({ aantal = 3 }) {
  return (
    <div className="schrijflijnen">
      {Array.from({ length: aantal }).map((_, index) => (
        <span key={index}></span>
      ))}
    </div>
  );
}