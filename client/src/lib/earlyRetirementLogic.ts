import { addMonths, addYears, subDays, startOfMonth, differenceInMonths } from "date-fns";
import type { RetirementInfo } from "./pensionLogic";

/** Aktueller Rentenwert (West = Ost seit Juli 2024), Stand: Juli 2025 */
export const RENTENWERT = 40.41;
export const RENTENWERT_STAND = "Juli 2025";

// ─── Abzüge für Rentner ────────────────────────────────────────────────────

/** Allgemeiner KV-Beitragssatz (gesetzlich festgelegt) */
export const KV_ALLGEMEINER_SATZ = 14.6;

/** Besteuerungsanteil der Rente nach § 22 Nr. 1 EStG.
 *  2005: 50 % → +2 %/Jahr bis 2020 (80 %) → +1 %/Jahr 2021–2022 (82 %) →
 *  +0,5 %/Jahr ab 2023 (JStG 2022). Deckelung bei 100 %.
 */
export function getBesteuerungsanteil(rentenEintrittsjahr: number): number {
  if (rentenEintrittsjahr <= 2004) return 50;
  if (rentenEintrittsjahr <= 2020) return Math.min(80, 50 + (rentenEintrittsjahr - 2005) * 2);
  if (rentenEintrittsjahr === 2021) return 81;
  if (rentenEintrittsjahr === 2022) return 82;
  return Math.min(100, 82.5 + (rentenEintrittsjahr - 2023) * 0.5);
}

/** Grundfreibetrag 2026 (§ 32a EStG) */
export const GRUNDFREIBETRAG = 11_784;

export interface PensionDeductions {
  brutto: number;
  kvAbzug: number;           // Krankenversicherung (KVdR)
  pvAbzug: number;           // Pflegeversicherung
  nettoVorSteuer: number;
  besteuerungsanteil: number; // Prozent (z. B. 84)
  steuerpflichtigJahr: number;
  grundfreibetragUeberschritten: boolean;
  geschaetzteEst: number;     // 0 wenn unter Freibetrag
}

/**
 * Berechnet alle Abzüge für eine Bruttorente.
 * @param brutto      Monatliche Bruttorente in €
 * @param zusatzbeitrag  KK-Zusatzbeitrag in % (z. B. 1.7)
 * @param kinderlos   true → Kinderlosenzuschlag PV +0.6 %
 * @param eintrittsjahr  Jahr des Rentenbeginns
 */
export function calculateDeductions(
  brutto: number,
  zusatzbeitrag: number,
  kinderlos: boolean,
  eintrittsjahr: number,
): PensionDeductions {
  // KVdR: Rentner zahlt (allgem. Satz + Zusatzbeitrag) / 2
  const kvSatz = (KV_ALLGEMEINER_SATZ + zusatzbeitrag) / 2 / 100;
  const kvAbzug = Math.round(brutto * kvSatz * 100) / 100;

  // PV: Rentner zahlt halben Grundbeitrag + ggf. Kinderlosenzuschlag
  //     Grundbeitrag 3.4 % → Rentneranteil 1.7 % + 0.6 % wenn kinderlos
  const pvSatz = (1.7 + (kinderlos ? 0.6 : 0)) / 100;
  const pvAbzug = Math.round(brutto * pvSatz * 100) / 100;

  const nettoVorSteuer = Math.round((brutto - kvAbzug - pvAbzug) * 100) / 100;

  // Steuer: Besteuerungsanteil auf Jahresbruttorente
  const besteuerungsanteil = getBesteuerungsanteil(eintrittsjahr);
  const steuerpflichtigJahr = Math.round(brutto * 12 * (besteuerungsanteil / 100));
  const grundfreibetragUeberschritten = steuerpflichtigJahr > GRUNDFREIBETRAG;

  // Grob­schätzung ESt (nur wenn über Freibetrag; vereinfachter Eingangssteuersatz ~14–24 %)
  let geschaetzteEst = 0;
  if (grundfreibetragUeberschritten) {
    const zvE = steuerpflichtigJahr - GRUNDFREIBETRAG;
    // Vereinfachter Steuersatz 20 % für kleine bis mittlere Renten
    geschaetzteEst = Math.round(zvE * 0.2 / 12);
  }

  return {
    brutto,
    kvAbzug,
    pvAbzug,
    nettoVorSteuer,
    besteuerungsanteil,
    steuerpflichtigJahr,
    grundfreibetragUeberschritten,
    geschaetzteEst,
  };
}

export interface EarlyRetirementOption {
  id: string;
  label: string;
  startDate: Date;
  ageYears: number;
  ageMonths: number;
  monthsEarly: number;
  deductionPercent: number;  // z. B. 7.2
  zugangsfaktor: number;     // z. B. 0.928
  requiresLongInsurance: boolean; // true = § 236b SGB VI (45 Versicherungsjahre)
}

/**
 * Berechnet das frühestmögliche Rentenalter für § 236b SGB VI
 * (Altersrente für besonders langjährig Versicherte).
 * Ab Jahrgang 1964: 65 Jahre. Stufenweise Anhebung für 1953–1963.
 */
function getBLVAge(birthYear: number): { years: number; months: number } {
  if (birthYear <= 1952) return { years: 63, months: 0 };
  if (birthYear >= 1964) return { years: 65, months: 0 };
  // 1953: +2M, 1954: +4M, ..., 1963: +22M (= 64J 10M)
  const extraMonths = (birthYear - 1952) * 2;
  return {
    years: 63 + Math.floor(extraMonths / 12),
    months: extraMonths % 12,
  };
}

/**
 * Berechnet alle verfügbaren Frührentenoptionen.
 * – 1–4 Jahre früher (mit Abschlag 0,3 %/Monat, max. 14,4 %)
 * – Besonders langjährig Versicherte (§ 236b SGB VI, 45 VJ, kein Abschlag)
 *
 * Frühestmöglicher Beginn: Vollendung des 63. Lebensjahres (§ 36 SGB VI).
 */
export function calculateEarlyOptions(
  birthDate: Date,
  regular: RetirementInfo,
): EarlyRetirementOption[] {
  const options: EarlyRetirementOption[] = [];
  const birthYear = birthDate.getFullYear();

  // Frühestmöglicher Start: 1. des Monats nach Vollendung des 63. Lj.
  const age63reached = addYears(new Date(birthDate), 63);
  const earliest = startOfMonth(addMonths(subDays(age63reached, 1), 1));

  // --- Optionen: 1–4 Jahre früher (vorzeitige Altersrente mit Abschlag) ---
  for (let yearsEarly = 1; yearsEarly <= 4; yearsEarly++) {
    const earlyStart = startOfMonth(
      addMonths(regular.pensionStartDate, -(yearsEarly * 12)),
    );
    if (earlyStart < earliest) continue;

    const monthsEarly = yearsEarly * 12;
    const deductionPercent =
      Math.round(Math.min(monthsEarly * 0.3, 14.4) * 10) / 10;
    const zugangsfaktor =
      Math.round((1 - deductionPercent / 100) * 10000) / 10000;

    const totalAgeMonths =
      regular.retirementAgeYears * 12 +
      regular.retirementAgeMonths -
      monthsEarly;

    options.push({
      id: `early-${yearsEarly}`,
      label: yearsEarly === 1 ? "1 Jahr früher" : `${yearsEarly} Jahre früher`,
      startDate: earlyStart,
      ageYears: Math.floor(totalAgeMonths / 12),
      ageMonths: totalAgeMonths % 12,
      monthsEarly,
      deductionPercent,
      zugangsfaktor,
      requiresLongInsurance: false,
    });
  }

  // --- Option: Besonders langjährig Versicherte (§ 236b SGB VI, 45 VJ) ---
  const blvAge = getBLVAge(birthYear);
  const blvAgeReached = addMonths(addYears(new Date(birthDate), blvAge.years), blvAge.months);
  const blvStart = startOfMonth(addMonths(subDays(blvAgeReached, 1), 1));
  const blvMonthsEarly = differenceInMonths(regular.pensionStartDate, blvStart);

  if (blvMonthsEarly > 0 && blvStart >= earliest) {
    options.unshift({
      id: "blv",
      label: "Besonders langjährig Versicherte",
      startDate: blvStart,
      ageYears: blvAge.years,
      ageMonths: blvAge.months,
      monthsEarly: blvMonthsEarly,
      deductionPercent: 0,
      zugangsfaktor: 1.0,
      requiresLongInsurance: true,
    });
  }

  return options;
}

/**
 * Schätzt die monatliche Brutto-Altersrente.
 * Formel: EP × Zugangsfaktor × Rentenartfaktor (1,0) × Rentenwert
 */
export function estimateMonthlyPension(
  entgeltpunkte: number,
  zugangsfaktor: number = 1.0,
): number {
  return Math.round(entgeltpunkte * zugangsfaktor * RENTENWERT * 100) / 100;
}

/**
 * Erzeugt Datenpunkte (jährlich) für den kumulativen Einkommensvergleich.
 *
 * Vergleich startet ab earlyStart (davor sind beide Szenarien identisch —
 * die Person arbeitet in beiden Fällen und verdient ihr Gehalt).
 *
 * Szenario A (Warten auf Regelrente):
 *   earlyStart → regularStart : +salaryA / Monat (weiter in Vollzeit)
 *   ab regularStart            : +pensionA / Monat
 *
 * Szenario B (Frühzeitige Rente):
 *   ab earlyStart              : +pensionB / Monat
 *   earlyStart → earlyStart + zuverdienstMonths : +zuverdienst / Monat zusätzlich
 *
 * @param salaryA           Aktuelles Bruttogehalt (Opportunitätskosten in Szenario A)
 * @param zuverdienst       Monatl. Zuverdienst nach Frührenteneintritt (0 = keiner)
 * @param zuverdienstMonths Anzahl Monate, die der Zuverdienst gezahlt wird
 */
export function buildComparisonData(
  regularStart: Date,
  earlyStart: Date,
  pensionA: number,
  pensionB: number,
  salaryA: number,
  zuverdienst: number,
  zuverdienstMonths: number,
): { year: number; scenarioA: number; scenarioB: number }[] {
  const endYear = regularStart.getFullYear() + 20;

  const data: { year: number; scenarioA: number; scenarioB: number }[] = [];
  let cumA = 0;
  let cumB = 0;
  let monthsSinceEarlyStart = 0;

  for (let year = earlyStart.getFullYear(); year <= endYear; year++) {
    const monthStart = year === earlyStart.getFullYear() ? earlyStart.getMonth() : 0;

    for (let month = monthStart; month < 12; month++) {
      const date = new Date(year, month, 1);
      if (date > new Date(endYear, 11, 31)) break;

      // Szenario A: Gehalt solange noch nicht in Regelrente, dann Regelrente
      if (date < regularStart) {
        cumA += salaryA;
      } else {
        cumA += pensionA;
      }

      // Szenario B: Frührente ab earlyStart + Zuverdienst für zuverdienstMonths
      cumB += pensionB;
      if (zuverdienstMonths > 0 && monthsSinceEarlyStart < zuverdienstMonths) {
        cumB += zuverdienst;
      }

      monthsSinceEarlyStart++;
    }

    data.push({ year, scenarioA: Math.round(cumA), scenarioB: Math.round(cumB) });
  }

  return data;
}

/** Gibt das erste Jahr zurück, in dem Szenario A Szenario B einholt (oder null). */
export function findBreakEvenYear(
  data: { year: number; scenarioA: number; scenarioB: number }[],
): number | null {
  for (let i = 1; i < data.length; i++) {
    if (
      data[i - 1].scenarioA < data[i - 1].scenarioB &&
      data[i].scenarioA >= data[i].scenarioB
    ) {
      return data[i].year;
    }
  }
  return null;
}

export interface SensitivityDataPoint {
  zuverdienst: number;
  advantage20: number;
  breakEvenYear: number | null;
}

/**
 * Berechnet für verschiedene Zuverdienst-Beträge den kumulativen Vorteil
 * von Szenario B (Frührente) nach 20 Jahren.
 * Ermöglicht eine Sensitivitätsanalyse: ab welchem Zuverdienst lohnt sich der Vorruhestand?
 *
 * @param salaryA          Aktuelles Bruttogehalt in Szenario A
 * @param zuverdienstMonths Anzahl Monate mit Zuverdienst
 */
export function buildSensitivityData(
  regularStart: Date,
  earlyStart: Date,
  pensionA: number,
  pensionB: number,
  salaryA: number,
  zuverdienstMonths: number,
): SensitivityDataPoint[] {
  const maxZ = Math.max(salaryA > 0 ? salaryA : 2000, 2000);
  // 10 Schritte, aufgerundet auf volle 100 €
  const step = Math.max(100, Math.ceil(maxZ / 10 / 100) * 100);

  const result: SensitivityDataPoint[] = [];

  for (let z = 0; z <= maxZ + step * 0.5; z += step) {
    const data = buildComparisonData(
      regularStart,
      earlyStart,
      pensionA,
      pensionB,
      salaryA,
      z,
      zuverdienstMonths,
    );
    if (data.length === 0) continue;
    const last = data[data.length - 1];
    result.push({
      zuverdienst: z,
      advantage20: last.scenarioB - last.scenarioA,
      breakEvenYear: findBreakEvenYear(data),
    });
  }

  return result;
}
