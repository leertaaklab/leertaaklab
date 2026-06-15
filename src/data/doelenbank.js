import { doelenbankZorgWelzijnKern } from "./doelenbankZorgWelzijnKern";
import { doelenbankGroenKern } from "./doelenbankGroenKern";
import { doelenbankDienstverleningProductenKern } from "./doelenbankDienstverleningProductenKern";

import { doelenbankZwMensGezondheid } from "./doelenbankZwMensGezondheid";
import { doelenbankZwMensOmgeving } from "./doelenbankZwMensOmgeving";
import { doelenbankZwMensActiviteit } from "./doelenbankZwMensActiviteit";
import { doelenbankZwMensZorg } from "./doelenbankZwMensZorg";

import { doelenbankGroenProductie } from "./doelenbankGroenProductie";
import { doelenbankGroenTussenProductieVerkoop } from "./doelenbankGroenTussenProductieVerkoop";
import { doelenbankGroenVergroening } from "./doelenbankGroenVergroening";
import { doelenbankGroenVormgevingVerkoop } from "./doelenbankGroenVormgevingVerkoop";

// 🛡️ VEILIGE SAMENVOEGING (crash-proof)
const safe = (arr, name) => {
  if (!Array.isArray(arr)) {
    console.warn(`⚠️ Doelenbank probleem in: ${name}`, arr);
    return [];
  }
  return arr;
};

export const doelenbankAlle = [
  ...safe(doelenbankZorgWelzijnKern, "Z&W Kern"),
  ...safe(doelenbankGroenKern, "Groen Kern"),
  ...safe(doelenbankDienstverleningProductenKern, "D&P Kern"),

  ...safe(doelenbankZwMensGezondheid, "Z&W Gezondheid"),
  ...safe(doelenbankZwMensOmgeving, "Z&W Omgeving"),
  ...safe(doelenbankZwMensActiviteit, "Z&W Activiteit"),
  ...safe(doelenbankZwMensZorg, "Z&W Zorg"),

  ...safe(doelenbankGroenProductie, "Groen Productie"),
  ...safe(doelenbankGroenTussenProductieVerkoop, "Groen Tussen Productie/Verkoop"),
  ...safe(doelenbankGroenVergroening, "Groen Vergroening"),
  ...safe(doelenbankGroenVormgevingVerkoop, "Groen Vormgeving/Verkoop"),
];

export const doelenbankIndex = doelenbankAlle;