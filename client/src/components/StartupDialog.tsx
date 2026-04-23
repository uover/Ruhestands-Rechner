import { useState } from "react";
import { MapPin, Umbrella, User, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BUNDESLAENDER, type Bundesland } from "@/lib/workdayUtils";

interface StartupDialogProps {
  open: boolean;
  onConfirm: (bundesland: Bundesland, resturlaub: number, name: string) => void;
}

export function StartupDialog({ open, onConfirm }: StartupDialogProps) {
  const [name, setName] = useState(
    localStorage.getItem("pension_name") || ""
  );
  const [bundesland, setBundesland] = useState<Bundesland>(
    (localStorage.getItem("pension_state") as Bundesland) || "NW"
  );
  const [resturlaub, setResturlaub] = useState(
    Number(localStorage.getItem("pension_vacation_current")) || 0
  );
  const currentYear = new Date().getFullYear();

  const handleConfirm = () => {
    localStorage.setItem("pension_name", name.trim());
    localStorage.setItem("pension_state", bundesland);
    localStorage.setItem("pension_vacation_current", resturlaub.toString());
    localStorage.setItem("pension_profile_confirmed", "true");
    onConfirm(bundesland, resturlaub, name.trim());
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="sm:max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            Willkommen – Angaben bestätigen
          </DialogTitle>
          <DialogDescription>
            Bitte prüfen Sie Ihre Angaben. Diese werden für die tägliche
            Berechnung der Netto-Arbeitstage verwendet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Name (optional) */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <User className="w-3 h-3" /> Name / Spitzname{" "}
              <span className="normal-case text-muted-foreground/60">(optional)</span>
            </Label>
            <Input
              type="text"
              placeholder="z. B. Max"
              value={name}
              maxLength={30}
              onChange={(e) => setName(e.target.value)}
              className="bg-background/50"
            />
          </div>

          {/* Bundesland */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3 h-3" /> Bundesland
            </Label>
            <Select
              value={bundesland}
              onValueChange={(v) => setBundesland(v as Bundesland)}
            >
              <SelectTrigger className="bg-background/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(BUNDESLAENDER).map(([code, stateName]) => (
                  <SelectItem key={code} value={code}>
                    {stateName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Resturlaub */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Umbrella className="w-3 h-3" /> Resturlaub {currentYear} (Tage)
            </Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={resturlaub}
              onChange={(e) =>
                setResturlaub(Math.max(0, Number(e.target.value)))
              }
              className="bg-background/50"
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleConfirm} className="w-full">
            Bestätigen & Starten
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
