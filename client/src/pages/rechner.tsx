import { useRetirement } from "@/lib/retirementContext";
import { PensionCalculatorCard } from "@/components/PensionCalculatorCard";

export default function Rechner() {
  const { retirementInfo } = useRetirement();

  if (!retirementInfo) {
    return (
      <p className="text-muted-foreground text-sm text-center py-10">
        Bitte zuerst das Geburtsdatum auf dem Dashboard eingeben.
      </p>
    );
  }

  return (
    <PensionCalculatorCard
      pensionStartYear={retirementInfo.pensionStartDate.getFullYear()}
    />
  );
}
