import { useState } from "react";
import { Palette, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { THEMES, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-white/10"
          title="Design ändern"
        >
          <Palette className="w-5 h-5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Palette className="w-4 h-4 text-primary" />
            Design auswählen
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 py-1">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTheme(t.id);
                setOpen(false);
              }}
              className={cn(
                "relative flex flex-col items-start gap-2 p-3 rounded-xl border-2 transition-all hover:scale-[1.03] active:scale-[0.98]",
                theme === t.id
                  ? "border-primary shadow-lg shadow-primary/10"
                  : "border-border/60 hover:border-primary/50"
              )}
              style={{ backgroundColor: t.preview.bg }}
            >
              {/* Mini colour preview strips */}
              <div className="w-full flex flex-col gap-1 px-1">
                <div
                  className="h-2 w-full rounded-full"
                  style={{ backgroundColor: t.preview.accent }}
                />
                <div
                  className="h-1.5 w-3/4 rounded-full opacity-50"
                  style={{ backgroundColor: t.preview.fg }}
                />
                <div
                  className="h-1.5 w-1/2 rounded-full opacity-30"
                  style={{ backgroundColor: t.preview.fg }}
                />
              </div>

              <span
                className="text-[11px] font-semibold tracking-wide"
                style={{ color: t.preview.fg }}
              >
                {t.label}
              </span>

              {theme === t.id && (
                <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-primary-foreground" />
                </div>
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
