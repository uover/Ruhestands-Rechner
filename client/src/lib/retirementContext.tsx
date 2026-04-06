import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { calculateRetirement, type RetirementInfo } from "@/lib/pensionLogic";
import type { Bundesland } from "@/lib/workdayUtils";

interface RetirementContextValue {
  retirementInfo: RetirementInfo | null;
  name: string;
  statsKey: number;
  showStartupDialog: boolean;
  netDays: number;
  handleSaveDate: (birthDate: Date) => void;
  handleStartupConfirm: (bundesland: Bundesland, resturlaub: number, name: string) => void;
  handleReset: () => void;
  setNetDays: (n: number) => void;
}

const RetirementContext = createContext<RetirementContextValue | null>(null);

export function RetirementProvider({ children }: { children: ReactNode }) {
  const [retirementInfo, setRetirementInfo] = useState<RetirementInfo | null>(null);
  const [netDays, setNetDays] = useState(0);
  const [name, setName] = useState(() => localStorage.getItem("pension_name") || "");
  const [showStartupDialog, setShowStartupDialog] = useState(false);
  const [statsKey, setStatsKey] = useState(0);

  useEffect(() => {
    const savedDate = localStorage.getItem("pension_birthdate");
    if (savedDate) {
      const birthDate = new Date(savedDate);
      if (!isNaN(birthDate.getTime())) {
        setRetirementInfo(calculateRetirement(birthDate));
        setShowStartupDialog(true);
      }
    }
  }, []);

  const handleSaveDate = (birthDate: Date) => {
    localStorage.setItem("pension_birthdate", birthDate.toISOString());
    setRetirementInfo(calculateRetirement(birthDate));
    setShowStartupDialog(true);
  };

  const handleStartupConfirm = (
    _bundesland: Bundesland,
    _resturlaub: number,
    confirmedName: string,
  ) => {
    setName(confirmedName);
    setShowStartupDialog(false);
    setStatsKey((k) => k + 1);
  };

  const handleReset = () => {
    localStorage.removeItem("pension_birthdate");
    localStorage.removeItem("pension_name");
    setRetirementInfo(null);
    setName("");
  };

  return (
    <RetirementContext.Provider
      value={{
        retirementInfo,
        name,
        statsKey,
        showStartupDialog,
        netDays,
        handleSaveDate,
        handleStartupConfirm,
        handleReset,
        setNetDays,
      }}
    >
      {children}
    </RetirementContext.Provider>
  );
}

export function useRetirement() {
  const ctx = useContext(RetirementContext);
  if (!ctx) throw new Error("useRetirement must be used inside RetirementProvider");
  return ctx;
}
