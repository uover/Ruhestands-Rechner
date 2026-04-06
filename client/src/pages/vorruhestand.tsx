import { useRetirement } from "@/lib/retirementContext";
import { EarlyRetirementCard } from "@/components/EarlyRetirementCard";

export default function Vorruhestand() {
  const { retirementInfo } = useRetirement();

  if (!retirementInfo) {
    return (
      <p className="text-muted-foreground text-sm text-center py-10">
        Bitte zuerst das Geburtsdatum auf dem Dashboard eingeben.
      </p>
    );
  }

  return <EarlyRetirementCard retirementInfo={retirementInfo} />;
}
