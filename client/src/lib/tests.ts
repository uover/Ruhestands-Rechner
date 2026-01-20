import { calculateRetirement } from "./pensionLogic";
import { calculateTimeLeft } from "./timeUtils";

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
  {
    const birth = new Date("1964-01-01");
    const result = calculateRetirement(birth);
    assert(result.retirementAgeYears === 67, "1964 should retire at 67");
    assert(result.retirementAgeMonths === 0, "1964 should have 0 extra months");
    assert(result.retirementDate.getFullYear() === 2031, "1964 retire date year correct");
  }

  // Test 2: Jahrgang 1958 -> 66 Jahre
  {
    const birth = new Date("1958-01-01");
    const result = calculateRetirement(birth);
    assert(result.retirementAgeYears === 66, "1958 should retire at 66");
  }

  // Test 3: Countdown Logic
  {
    const now = new Date("2026-01-20T10:00:00");
    const target = new Date("2028-04-28T00:00:00");
    const timeLeft = calculateTimeLeft(target, now);
    
    // Total days approx: (2 years * 365) + approx 3 months
    // 2026 -> 2027 (365)
    // 2027 -> 2028 (366 leap year?) 2028 is leap year
    // Jan 20 2026 to Jan 20 2028 = 365 + 365 = 730 days
    // Jan 20 2028 to Apr 28 2028 = 31 (Jan rem) + 29 (Feb) + 31 (Mar) + 28 (Apr) = 119
    // Total approx 849 days. Definitely > 7.
    
    assert(timeLeft.days > 800, `Days remaining (${timeLeft.days}) should be > 800 for 2026->2028`);
    assert(timeLeft.days < 900, `Days remaining (${timeLeft.days}) should be < 900 for 2026->2028`);
  }

  // Test 4: Countdown Past
  {
    const now = new Date("2030-01-01T00:00:00");
    const target = new Date("2028-04-28T00:00:00");
    const timeLeft = calculateTimeLeft(target, now);
    
    assert(timeLeft.days === 0, "Past date should have 0 days");
    assert(timeLeft.hours === 0, "Past date should have 0 hours");
  }

  console.log(`Tests completed: ${passed} passed, ${failed} failed.`);
}

// Check if running in a context where we can execute this
if (typeof window !== "undefined") {
  (window as any).__runPensionTests = runTests;
  console.log("Tests loaded. Run window.__runPensionTests() to execute.");
}
