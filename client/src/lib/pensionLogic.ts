import { addMonths, addYears } from "date-fns";

export interface RetirementInfo {
  birthDate: Date;
  retirementDate: Date;
  retirementAgeYears: number;
  retirementAgeMonths: number;
}

/**
 * Berechnet das Regelrenteneintrittsalter nach § 235 SGB VI
 * (Anhebung der Regelaltersgrenze)
 */
export function calculateRetirement(birthDate: Date): RetirementInfo {
  const year = birthDate.getFullYear();
  let addedMonths = 0;
  let baseAge = 65;

  if (year < 1947) {
    baseAge = 65;
    addedMonths = 0;
  } else if (year >= 1947 && year <= 1958) {
    // 1947: +1 Monat, 1948: +2 Monate, ..., 1958: +12 Monate (also 66 Jahre)
    baseAge = 65;
    addedMonths = year - 1946;
  } else if (year >= 1959 && year <= 1963) {
    // 1959: 66 + 2 Monate
    // 1960: 66 + 4 Monate
    // 1961: 66 + 6 Monate
    // 1962: 66 + 8 Monate
    // 1963: 66 + 10 Monate
    baseAge = 66;
    addedMonths = (year - 1958) * 2;
  } else {
    // ab 1964: 67 Jahre
    baseAge = 67;
    addedMonths = 0;
  }

  // Normalisierung der Monate (falls > 12)
  const totalMonths = addedMonths;
  const yearsToAdd = baseAge + Math.floor(totalMonths / 12);
  const monthsToAdd = totalMonths % 12;

  // Rentenbeginn: Geburtstag + Jahre + Monate
  // Wichtig: § 187 Abs. 2 BGB und § 188 Abs. 2 BGB -> Fristende
  // Rentenbeginn ist i.d.R. der erste Tag des Folgemonats nach Erreichen des Alters?
  // § 99 SGB VI: "Eine Rente ... wird von dem Kalendermonat an geleistet, zu dessen Beginn die Anspruchsvoraussetzungen erfüllt sind..."
  // D.h. wenn man am 15. Mai das Alter erreicht, beginnt Rente am 1. Juni?
  // Oder beginnt sie AM Geburtstag?
  // "Die Regelaltersrente beginnt mit Erreichen der Regelaltersgrenze."
  // Für die Countdown-Zwecke nehmen wir den exakten Zeitpunkt des Erreichens (Geburtstag + X Jahre).
  // Manche Rechner nehmen den 1. des Folgemonats.
  // Wir nehmen hier das exakte Datum ("Erreichen der Altersgrenze"), da der User "Countdown bis Renteneintritt" will.
  // Falls der User den Rentenbeginn (Zahlung) meint, wäre das oft der 1. des nächsten Monats.
  // Wir bleiben beim Erreichen der Altersgrenze als "Ziel".
  
  let retirementDate = addYears(birthDate, yearsToAdd);
  retirementDate = addMonths(retirementDate, monthsToAdd);
  
  // Set to start of day? Or exact birth time?
  // Let's set to 00:00:00 of that day for simplicity as requested ("setze Zeit auf 00:00:00")
  retirementDate.setHours(0, 0, 0, 0);

  return {
    birthDate,
    retirementDate,
    retirementAgeYears: yearsToAdd,
    retirementAgeMonths: monthsToAdd,
  };
}
