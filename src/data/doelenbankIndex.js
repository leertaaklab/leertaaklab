import { doelenbankNederlandsOnderbouw } from "./doelenbankNederlands";
import { doelenbankEngelsOnderbouw } from "./doelenbankEngels";
import { doelenbankWiskundeOnderbouw } from "./doelenbankWiskunde";
import { doelenbankBurgerschapOnderbouw } from "./doelenbankBurgerschap";
import { doelenbankDigitaleGeletterdheidOnderbouw } from "./doelenbankDigitaleGeletterdheid";
import { doelenbankLOBOnderbouw } from "./doelenbankLOB";
import { doelenbankMensNatuurOnderbouw } from "./doelenbankMensNatuur";
import { doelenbankMensMaatschappijOnderbouw } from "./doelenbankMensMaatschappij";
import { doelenbankKunstCultuurOnderbouw } from "./doelenbankKunstCultuur";
import { doelenbankBewegenSportOnderbouw } from "./doelenbankBewegenSport";

import { doelenbankVmboKernZorgWelzijn } from "./doelenbankVmboKernZorgWelzijn";
import { doelenbankVmboKernDienstverleningProducten } from "./doelenbankVmboKernDienstverleningProducten";
import { doelenbankVmboKernGroen } from "./doelenbankVmboKernGroen";

import { doelenbankZwMensGezondheid } from "./doelenbankZwMensGezondheid";
import { doelenbankZwMensOmgeving } from "./doelenbankZwMensOmgeving";
import { doelenbankZwMensActiviteit } from "./doelenbankZwMensActiviteit";
import { doelenbankZwMensZorg } from "./doelenbankZwMensZorg";

import { doelenbankGroenGroeneProductie } from "./doelenbankGroenGroeneProductie";
import { doelenbankGroenTussenProductieVerkoop } from "./doelenbankGroenTussenProductieVerkoop";
import { doelenbankGroenVergroeningStedelijkeOmgeving } from "./doelenbankGroenVergroeningStedelijkeOmgeving";
import { doelenbankGroenVormgevingVerkoop } from "./doelenbankGroenVormgevingVerkoop";

import { doelenbankDpActiviteitOpdrachtgever } from "./doelenbankDpActiviteitOpdrachtgever";
import { doelenbankDpMultimedialeProducten } from "./doelenbankDpMultimedialeProducten";
import { doelenbankDpPresenterenPromotenVerkopen } from "./doelenbankDpPresenterenPromotenVerkopen";
import { doelenbankDpProductMakenVerbeteren } from "./doelenbankDpProductMakenVerbeteren";

const safe = (arr) =>
  Array.isArray(arr) ? arr : [];

// 🔵 SLO ONDERBOUW

const doelenbankOnderbouw = [
  ...safe(doelenbankNederlandsOnderbouw),
  ...safe(doelenbankEngelsOnderbouw),
  ...safe(doelenbankWiskundeOnderbouw),
  ...safe(doelenbankBurgerschapOnderbouw),
  ...safe(doelenbankDigitaleGeletterdheidOnderbouw),
  ...safe(doelenbankLOBOnderbouw),
  ...safe(doelenbankMensNatuurOnderbouw),
  ...safe(doelenbankMensMaatschappijOnderbouw),
  ...safe(doelenbankKunstCultuurOnderbouw),
  ...safe(doelenbankBewegenSportOnderbouw),
];

// 🟢 VMBO PROFIELKERNEN

const doelenbankProfielkern = [
  ...safe(doelenbankVmboKernZorgWelzijn),
  ...safe(doelenbankVmboKernDienstverleningProducten),
  ...safe(doelenbankVmboKernGroen),
];

// 🟣 VMBO PROFIELMODULES

const doelenbankProfielmodules = [
  // Zorg & Welzijn
  ...safe(doelenbankZwMensGezondheid),
  ...safe(doelenbankZwMensOmgeving),
  ...safe(doelenbankZwMensActiviteit),
  ...safe(doelenbankZwMensZorg),

  // Groen
  ...safe(doelenbankGroenGroeneProductie),
  ...safe(doelenbankGroenTussenProductieVerkoop),
  ...safe(doelenbankGroenVergroeningStedelijkeOmgeving),
  ...safe(doelenbankGroenVormgevingVerkoop),

  // Dienstverlening & Producten
  ...safe(doelenbankDpActiviteitOpdrachtgever),
  ...safe(doelenbankDpMultimedialeProducten),
  ...safe(doelenbankDpPresenterenPromotenVerkopen),
  ...safe(doelenbankDpProductMakenVerbeteren),
];

// 🔥 COMPLETE DOELENBANK

export const doelenbankAlle = [
  ...doelenbankOnderbouw,
  ...doelenbankProfielkern,
  ...doelenbankProfielmodules,
];