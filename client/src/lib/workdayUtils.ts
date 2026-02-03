import { isWeekend, eachDayOfInterval, addDays } from "date-fns";

export type Bundesland = 'BW' | 'BY' | 'BE' | 'BB' | 'HB' | 'HH' | 'HE' | 'MV' | 'NI' | 'NW' | 'RP' | 'SL' | 'SN' | 'ST' | 'SH' | 'TH';

export const BUNDESLAENDER: Record<Bundesland, string> = {
  BW: 'Baden-Württemberg',
  BY: 'Bayern',
  BE: 'Berlin',
  BB: 'Brandenburg',
  HB: 'Bremen',
  HH: 'Hamburg',
  HE: 'Hessen',
  MV: 'Mecklenburg-Vorpommern',
  NI: 'Niedersachsen',
  NW: 'Nordrhein-Westfalen',
  RP: 'Rheinland-Pfalz',
  SL: 'Saarland',
  SN: 'Sachsen',
  ST: 'Sachsen-Anhalt',
  SH: 'Schleswig-Holstein',
  TH: 'Thüringen',
};

function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

export function getHolidays(year: number, state: Bundesland): Date[] {
  const easter = getEasterSunday(year);
  const holidays: Date[] = [
    new Date(year, 0, 1), // Neujahr
    new Date(year, 4, 1), // Tag der Arbeit
    new Date(year, 9, 3), // Tag der Deutschen Einheit
    new Date(year, 11, 25), // 1. Weihnachtstag
    new Date(year, 11, 26), // 2. Weihnachtstag
    addDays(easter, -2), // Karfreitag
    addDays(easter, 1), // Ostermontag
    addDays(easter, 39), // Christi Himmelfahrt
    addDays(easter, 50), // Pfingstmontag
  ];

  // State specific
  if (['BW', 'BY', 'ST'].includes(state)) holidays.push(new Date(year, 0, 6)); // Heilige Drei Könige
  if (state === 'BE') holidays.push(new Date(year, 2, 8)); // Frauentag
  if (state === 'TH') holidays.push(new Date(year, 8, 20)); // Weltkindertag
  if (['BB', 'MV', 'SN', 'ST', 'TH', 'HH', 'HB', 'NI', 'SH'].includes(state)) holidays.push(new Date(year, 9, 31)); // Reformationstag
  if (['BW', 'BY', 'NW', 'RP', 'SL'].includes(state)) holidays.push(new Date(year, 10, 1)); // Allerheiligen
  if (state === 'BY') holidays.push(new Date(year, 7, 15)); // Mariä Himmelfahrt (in BY regional, hier vereinfacht für ganz BY)
  if (state === 'SN') {
    // Buß- und Bettag (Mittwoch vor dem 23. Nov)
    const nov23 = new Date(year, 10, 23);
    const dayOfWeek = nov23.getDay();
    const daysToSubtract = dayOfWeek === 0 ? 4 : (dayOfWeek + 3) % 7 || 7;
    holidays.push(addDays(nov23, -daysToSubtract));
  }
  if (['BW', 'BY', 'HE', 'NW', 'RP', 'SL'].includes(state)) holidays.push(addDays(easter, 60)); // Fronleichnam

  return holidays.map(d => {
    d.setHours(0,0,0,0);
    return d;
  });
}

export function calculateNetWorkingDays(start: Date, end: Date, state: Bundesland, totalVacation: number) {
  if (start >= end) return { totalDays: 0, weekendDays: 0, holidayDays: 0, workingDays: 0, netDays: 0 };
  
  const interval = eachDayOfInterval({ start, end: addDays(end, -1) }); // End exclusive
  const years = Array.from(new Set(interval.map(d => d.getFullYear())));
  const allHolidays = years.flatMap(y => getHolidays(y, state));
  const holidayStrings = new Set(allHolidays.map(h => h.toDateString()));

  let weekendDays = 0;
  let holidayDays = 0;
  let workingDays = 0;

  interval.forEach(day => {
    const isWknd = isWeekend(day);
    const isHol = holidayStrings.has(day.toDateString());

    if (isWknd) {
      weekendDays++;
    } else if (isHol) {
      holidayDays++;
    } else {
      workingDays++;
    }
  });

  const netDays = Math.max(0, workingDays - totalVacation);

  return {
    totalDays: interval.length,
    weekendDays,
    holidayDays,
    workingDays,
    netDays
  };
}
