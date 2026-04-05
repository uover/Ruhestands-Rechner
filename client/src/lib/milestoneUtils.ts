import { differenceInDays, differenceInMonths } from "date-fns";

export interface Milestone {
  key: string;
  type: "days" | "months";
  value: number;
  emoji: string;
  title: string;
  message: string;
  confettiIntensity: "light" | "medium" | "heavy";
}

const DAY_MILESTONES = [2000, 1500, 1000, 500, 365, 300, 200, 100, 50, 30, 20, 10, 5, 4, 3, 2, 1];
const MONTH_MILESTONES = [24, 18, 12, 6, 3, 2, 1];

function getMilestoneConfig(
  type: "days" | "months",
  value: number
): { emoji: string; title: string; message: string; intensity: "light" | "medium" | "heavy" } {
  if (type === "months") {
    const intensity: "light" | "medium" | "heavy" = value <= 2 ? "heavy" : value <= 6 ? "medium" : "light";
    const titles: Record<number, string> = {
      24: "Noch 2 Jahre!",
      18: "Noch 18 Monate!",
      12: "Noch genau 1 Jahr!",
      6: "Noch ein halbes Jahr!",
      3: "Noch 3 Monate!",
      2: "Noch 2 Monate!",
      1: "Noch 1 Monat!",
    };
    const messages: Record<number, string> = {
      24: "Zwei Jahre bis zur Rente — der Countdown ist im Gange!",
      18: "18 Monate — Zeit, die Finanzplanung zu konkretisieren.",
      12: "Nur noch ein Jahr — jetzt den Rentenantrag vorbereiten!",
      6: "Noch 6 Monate — den Rentenantrag stellen und Krankenkasse informieren!",
      3: "Noch 3 Monate — alle Anträge sollten jetzt laufen!",
      2: "Noch 2 Monate — der Abschied vom Büroalltag naht!",
      1: "Noch 1 Monat — die Ziellinie ist in Sicht!",
    };
    return {
      emoji: value <= 3 ? "🎯" : value <= 6 ? "🔥" : "📅",
      title: titles[value] ?? `Noch ${value} Monate!`,
      message: messages[value] ?? `Noch ${value} Monate bis zur wohlverdienten Rente.`,
      intensity,
    };
  }

  // Days
  const intensity: "light" | "medium" | "heavy" = value <= 10 ? "heavy" : value <= 100 ? "medium" : "light";
  const configs: Record<number, { emoji: string; title: string; message: string }> = {
    2000: { emoji: "🌟", title: "Meilenstein: 2.000 Tage!", message: "Der Countdown beginnt — noch 2.000 Tage bis zum Ruhestand!" },
    1500: { emoji: "⭐", title: "Meilenstein: 1.500 Tage!", message: "1.500 Tage — der Weg zur Rente ist klar eingeschlagen!" },
    1000: { emoji: "🏆", title: "Meilenstein: 1.000 Tage!", message: "Noch 1.000 Tage — der große Tag rückt näher!" },
    500:  { emoji: "🎯", title: "Meilenstein: 500 Tage!", message: "500 Tage bis zur Rente — auf der Zielgeraden!" },
    365:  { emoji: "🗓️", title: "Noch genau 1 Jahr!", message: "Ein Jahr bis zur Rente — die Planung beginnt jetzt!" },
    300:  { emoji: "📆", title: "Meilenstein: 300 Tage!", message: "Noch 300 Tage — fast unter einem Jahr!" },
    200:  { emoji: "⏳", title: "Meilenstein: 200 Tage!", message: "200 Tage — das Licht am Ende des Tunnels wird heller." },
    100:  { emoji: "💯", title: "Meilenstein: 100 Tage!", message: "Noch 100 Tage — der Countdown läuft heiß!" },
    50:   { emoji: "🥂", title: "Meilenstein: 50 Tage!", message: "Noch 50 Tage — fast am Ziel!" },
    30:   { emoji: "🚀", title: "Noch 30 Tage!", message: "Ein letzter Monat — die Koffer können gepackt werden!" },
    20:   { emoji: "🔥", title: "Noch 20 Tage!", message: "20 Tage — der Abschied vom Berufsalltag ist greifbar!" },
    10:   { emoji: "🔟", title: "Noch 10 Tage!", message: "Noch zehn Tage — die Kolleginnen und Kollegen schon informiert?" },
    5:    { emoji: "✋", title: "Noch 5 Tage!", message: "Fünf Finger — fünf Tage. Gleich geschafft!" },
    4:    { emoji: "4️⃣", title: "Noch 4 Tage!", message: "Vier Tage bis zur Freiheit!" },
    3:    { emoji: "3️⃣", title: "Noch 3 Tage!", message: "Drei Tage noch — das war's fast!" },
    2:    { emoji: "2️⃣", title: "Noch 2 Tage!", message: "Übermorgen beginnt ein neues Kapitel!" },
    1:    { emoji: "🎉", title: "Noch 1 Tag!", message: "Morgen ist es soweit — herzlichen Glückwunsch vorab!" },
  };

  const cfg = configs[value];
  if (cfg) return { ...cfg, intensity };
  return {
    emoji: "📆",
    title: `Noch ${value} Tage!`,
    message: `${value} Tage bis zur Rente.`,
    intensity,
  };
}

export function checkMilestones(targetDate: Date, now: Date = new Date()): Milestone | null {
  const daysLeft = differenceInDays(targetDate, now);
  if (daysLeft < 0) return null;

  // Day milestones — exact match
  if (DAY_MILESTONES.includes(daysLeft)) {
    const key = `d${daysLeft}`;
    if (!localStorage.getItem(`pension_milestone_shown_${key}`)) {
      const { emoji, title, message, intensity } = getMilestoneConfig("days", daysLeft);
      return { key, type: "days", value: daysLeft, emoji, title, message, confettiIntensity: intensity };
    }
  }

  // Month milestones — fires on the first day the month count changes to a milestone value
  const monthsLeft = differenceInMonths(targetDate, now);
  if (MONTH_MILESTONES.includes(monthsLeft)) {
    const key = `m${monthsLeft}`;
    if (!localStorage.getItem(`pension_milestone_shown_${key}`)) {
      const { emoji, title, message, intensity } = getMilestoneConfig("months", monthsLeft);
      return { key, type: "months", value: monthsLeft, emoji, title, message, confettiIntensity: intensity };
    }
  }

  return null;
}

export function markMilestoneShown(key: string) {
  localStorage.setItem(`pension_milestone_shown_${key}`, "true");
}

/** Dev helper: clears all milestone flags so they trigger again */
export function resetAllMilestones() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith("pension_milestone_shown_"))
    .forEach((k) => localStorage.removeItem(k));
}
