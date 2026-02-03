import { calculateRetirement } from "./pensionLogic";
import { calculateTimeLeft } from "./timeUtils";
import { calculateNetWorkingDays } from "./workdayUtils";
import { format } from "date-fns";

function runTests() {
  console.log("Running Pension Logic & Workday Tests...");
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  // Workday Tests
  {
    const start = new Date("2024-05-01"); // Tag der Arbeit (Mi)
    const end = new Date("2024-05-08"); // 1 Woche später
    const res = calculateNetWorkingDays(start, end, "NW", 0);
    // Interval: 1, 2, 3, 4, 5, 6, 7 (7 days)
    // 1 (Mi, Hol), 2 (Do, Work), 3 (Fr, Work), 4 (Sa, Wknd), 5 (So, Wknd), 6 (Mo, Work), 7 (Di, Work)
    // Working Days: 4
    assert(res.workingDays === 4, `NRW May 1-8 2024: Expected 4 working days, got ${res.workingDays}`);
    assert(res.holidayDays === 1, `NRW May 1-8 2024: Expected 1 holiday, got ${res.holidayDays}`);
  }

  // Pension Logic Tests
  {
    const birth = new Date("1964-04-28");
    const result = calculateRetirement(birth);
    assert(format(result.pensionStartDate, "dd.MM.yyyy") === "01.05.2031", "Born 28.04.1964 -> Start 01.05.2031");
  }

  console.log(`Tests completed: ${passed} passed, ${failed} failed.`);
}

if (typeof window !== "undefined") {
  (window as any).__runPensionTests = runTests;
  console.log("Tests loaded. Run window.__runPensionTests() to execute.");
}
