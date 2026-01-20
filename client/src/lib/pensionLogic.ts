import { addMonths, addYears, subDays, startOfMonth, addDays } from "date-fns";

export interface RetirementInfo {
  birthDate: Date;
  retirementDate: Date; // Keep for backward compatibility or rename? Let's use it as the pensionStartDate (the main target)
  completionDate: Date; // "Vollendung"
  pensionStartDate: Date; // "Rentenbeginn"
  retirementAgeYears: number;
  retirementAgeMonths: number;
}

/**
 * Berechnet das Regelrenteneintrittsalter nach § 235 SGB VI
 * (Anhebung der Regelaltersgrenze)
 * 
 * Sowie den Rentenbeginn gemäß Praxis (nächster Monatserster nach Vollendung).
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
    // 1959: 66 + 2 Monate ...
    baseAge = 66;
    addedMonths = (year - 1958) * 2;
  } else {
    // ab 1964: 67 Jahre
    baseAge = 67;
    addedMonths = 0;
  }

  // Normalisierung der Monate
  const totalMonths = addedMonths;
  const yearsToAdd = baseAge + Math.floor(totalMonths / 12);
  const monthsToAdd = totalMonths % 12;

  // 1. Datum des Erreichens (Geburtstag + Jahre + Monate)
  let ageReachedDate = addYears(birthDate, yearsToAdd);
  ageReachedDate = addMonths(ageReachedDate, monthsToAdd);
  ageReachedDate.setHours(0, 0, 0, 0);

  // 2. Datum der Vollendung = Alter erreicht - 1 Tag
  const completionDate = subDays(ageReachedDate, 1);
  completionDate.setHours(0, 0, 0, 0);

  // 3. Rentenbeginn = Erster Tag des Folgemonats nach der Vollendung
  // addMonths(completionDate, 1) -> then startOfMonth
  let pensionStartDate = startOfMonth(addMonths(completionDate, 1));
  pensionStartDate.setHours(0, 0, 0, 0);

  return {
    birthDate,
    retirementDate: pensionStartDate, // The target for the countdown is the pension start date
    completionDate,
    pensionStartDate,
    retirementAgeYears: yearsToAdd,
    retirementAgeMonths: monthsToAdd,
  };
}
