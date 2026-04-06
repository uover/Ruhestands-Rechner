import { useRetirement } from "@/lib/retirementContext";
import { RetirementChecklistCard } from "@/components/RetirementChecklistCard";

export default function Checkliste() {
  const { retirementInfo } = useRetirement();

  if (!retirementInfo) {
    return (
      <p className="text-muted-foreground text-sm text-center py-10">
        Bitte zuerst das Geburtsdatum auf dem Dashboard eingeben.
      </p>
    );
  }

  return (
    <RetirementChecklistCard pensionStartDate={retirementInfo.pensionStartDate} />
  );
}
