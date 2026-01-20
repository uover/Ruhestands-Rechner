import { differenceInSeconds } from "date-fns";

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function calculateTimeLeft(targetDate: Date, now: Date = new Date()): TimeLeft {
  // Difference in seconds
  const diffInSeconds = differenceInSeconds(targetDate, now);
  
  // Clamp to 0 if passed
  const secondsRemaining = Math.max(0, diffInSeconds);

  const days = Math.floor(secondsRemaining / (24 * 60 * 60));
  const hours = Math.floor((secondsRemaining % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((secondsRemaining % (60 * 60)) / 60);
  const seconds = secondsRemaining % 60;

  return { days, hours, minutes, seconds };
}
