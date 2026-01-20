import { calculateRetirement } from "./pensionLogic";
import { calculateTimeLeft } from "./timeUtils";
import { format } from "date-fns";

// Simple test runner since we might not have a full test suite set up
function runTests() {
  console.log("Running Pension Logic Tests...");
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

  // Test 1: Jahrgang 1964 -> 67 Jahre
  // Erreichen: 01.01.2031
  // Vollendung: 31.12.2030
  // Rentenbeginn: 01.01.2031
  {
    const birth = new Date("1964-01-01");
    const result = calculateRetirement(birth);
    assert(result.retirementAgeYears === 67, "1964 should retire at 67");
    assert(result.pensionStartDate.getFullYear() === 2031, "1964 retire date year correct");
  }

  // Test 2: User example: 28.04. + Age
  // Let's assume year 1964 (Age 67).
  // Birth: 28.04.1964
  // Age reached: 28.04.2031
  // Vollendung (-1 day): 27.04.2031
  // Rentenbeginn (Next Month 1st): 01.05.2031
  {
    const birth = new Date("1964-04-28");
    const result = calculateRetirement(birth);
    const expectedStart = "01.05.2031";
    const actualStart = format(result.pensionStartDate, "dd.MM.yyyy");
    
    assert(actualStart === expectedStart, `Born 28.04.1964 -> Start ${expectedStart} (Got ${actualStart})`);
  }

  // Test 3: "Born on 1st" example (User Request)
  // Geb: 01.10.1959
  // 1959 -> 66 years + 2 months
  // Age Reached: 01.10.1959 + 66y = 01.10.2025 + 2m = 01.12.2025
  // Vollendung (-1 day): 30.11.2025
  // Rentenbeginn (Next Month 1st): 01.12.2025
  {
    const birth = new Date("1959-10-01");
    const result = calculateRetirement(birth);
    
    // Check Age Logic first
    assert(result.retirementAgeYears === 66, "1959 -> 66y");
    assert(result.retirementAgeMonths === 2, "1959 -> +2m");

    const expectedCompletion = "30.11.2025";
    const actualCompletion = format(result.completionDate, "dd.MM.yyyy");
    assert(actualCompletion === expectedCompletion, `Born 01.10.1959 -> Completion ${expectedCompletion} (Got ${actualCompletion})`);

    const expectedStart = "01.12.2025";
    const actualStart = format(result.pensionStartDate, "dd.MM.yyyy");
    assert(actualStart === expectedStart, `Born 01.10.1959 -> Start ${expectedStart} (Got ${actualStart})`);
  }
  
  // Test 4: Born on 2nd (Just to verify difference from 1st)
  // Geb: 02.10.1959
  // Age Reached: 02.12.2025
  // Vollendung: 01.12.2025
  // Rentenbeginn: 01.01.2026 (Next month!)
  {
    const birth = new Date("1959-10-02");
    const result = calculateRetirement(birth);
    const expectedStart = "01.01.2026";
    const actualStart = format(result.pensionStartDate, "dd.MM.yyyy");
    assert(actualStart === expectedStart, `Born 02.10.1959 -> Start ${expectedStart} (Got ${actualStart})`);
  }


  console.log(`Tests completed: ${passed} passed, ${failed} failed.`);
}

if (typeof window !== "undefined") {
  (window as any).__runPensionTests = runTests;
  console.log("Tests loaded. Run window.__runPensionTests() to execute.");
}
