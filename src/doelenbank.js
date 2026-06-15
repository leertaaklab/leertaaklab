import { doelenbankNederlandsOnderbouw } from "./data/doelenbankNederlands";
import { doelenbankEngelsOnderbouw } from "./data/doelenbankEngels";
import { doelenbankWiskundeOnderbouw } from "./data/doelenbankWiskunde";

import { doelenbankBurgerschapOnderbouw } from "./data/doelenbankBurgerschap";
import { doelenbankMensNatuurOnderbouw } from "./data/doelenbankMensNatuur";
import { doelenbankMensMaatschappijOnderbouw } from "./data/doelenbankMensMaatschappij";
import { doelenbankKunstCultuurOnderbouw } from "./data/doelenbankKunstCultuur";

export const doelenbankAlle = [
  ...doelenbankNederlandsOnderbouw,
  ...doelenbankEngelsOnderbouw,
  ...doelenbankWiskundeOnderbouw,
  ...doelenbankBurgerschapOnderbouw,
  ...doelenbankMensNatuurOnderbouw,
  ...doelenbankMensMaatschappijOnderbouw,
  ...doelenbankKunstCultuurOnderbouw
];