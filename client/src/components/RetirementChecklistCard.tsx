import { useMemo, useState } from "react";
import { addDays, addMonths, differenceInDays, format, isBefore } from "date-fns";
import { de } from "date-fns/locale";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  ExternalLink,
  Download,
  Info,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Clock,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// ─── Daten ─────────────────────────────────────────────────────────────────

interface ChecklistLink {
  label: string;
  url: string;
}

interface ChecklistItemDef {
  id: string;
  monthsBefore: number;
  title: string;
  description: string;
  tip?: string;
  links: ChecklistLink[];
}

const ITEMS: ChecklistItemDef[] = [
  {
    id: "renteninformation",
    monthsBefore: 24,
    title: "Renteninformation prüfen",
    description:
      "Die DRV sendet jährlich eine Renteninformation. Alle Versicherungszeiten und Entgeltpunkte sorgfältig prüfen — Korrekturen sind jetzt noch unkompliziert möglich.",
    tip: "Fehlende Zeiten (z. B. Studium, Kindererziehung, Wehrdienstzeiten, Auslandszeiten) können bei der DRV nachgemeldet werden. Je früher, desto einfacher die Klärung.",
    links: [
      {
        label: "DRV – Rentenauskunft anfordern",
        url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Online-Services/informationen_anfordern.html",
      },
      {
        label: "DRV – Formularcenter",
        url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Online-Services/Formularsuche/formularsuche_node.html",
      },
    ],
  },
  {
    id: "rentenberatung",
    monthsBefore: 12,
    title: "Rentenberatung bei der DRV buchen",
    description:
      "Eine persönliche Beratung bei der Deutschen Rentenversicherung klärt offene Fragen zu Rentenhöhe, Abzügen und optimalem Renteneintritt. Termine sind oft Wochen im Voraus ausgebucht — frühzeitig buchen!",
    tip: "Telefonische Beratung ist unter 0800 1000 4800 (kostenlos, Mo–Fr) kurzfristiger verfügbar. Alle relevanten Unterlagen (Renteninformation, Versicherungsnummer) griffbereit halten.",
    links: [
      {
        label: "DRV – Beratungstermin vereinbaren",
        url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Online-Services/beratungstermin_vereinbaren/beratungstermin_vereinbaren.html",
      },
    ],
  },
  {
    id: "rentenantrag",
    monthsBefore: 6,
    title: "Rentenantrag stellen",
    description:
      "Den Rentenantrag (Formular R0100) frühzeitig einreichen — empfohlen 6 Monate vor Rentenbeginn. Die Rente wird frühestens ab dem Monat gezahlt, in dem der Antrag eingeht. Rückwirkende Zahlung ist auf 3 Monate begrenzt.",
    tip: "Der Online-Antrag (E-Antrag) ist der schnellste Weg und kann rund um die Uhr gestellt werden. Alternativ beim zuständigen DRV-Träger oder der Gemeindeverwaltung persönlich abgeben.",
    links: [
      {
        label: "DRV – Online-Antrag (E-Antrag)",
        url: "https://www.deutsche-rentenversicherung.de/SharedDocs/Online-Tools/DE/E-Services/E-Antrag.html",
      },
      {
        label: "DRV – Formular R0100 (PDF)",
        url: "https://www.deutsche-rentenversicherung.de/SharedDocs/Formulare/DE/_pdf/R0100.html",
      },
      {
        label: "DRV – Wie beantrage ich meine Rente?",
        url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Kurz-vor-der-Rente/Wie-beantrage-ich-meine-Rente/wie-beantrage-ich-meine-rente_node.html",
      },
    ],
  },
  {
    id: "kvdr",
    monthsBefore: 6,
    title: "KVdR – Krankenversicherung der Rentner klären",
    description:
      "Die Mitgliedschaft in der Krankenversicherung der Rentner (KVdR) wird automatisch mit dem Rentenantrag beantragt. Voraussetzung: mindestens 9/10 der zweiten Hälfte des Erwerbslebens in der gesetzlichen Krankenversicherung versichert.",
    tip: "Wer die KVdR-Voraussetzungen nicht erfüllt, bleibt freiwillig Mitglied in der GKV — mit deutlich höheren Beiträgen. Jetzt prüfen, ob ein Wechsel in die PKV oder Strategien zur Erfüllung der 9/10-Regel sinnvoll sind.",
    links: [
      {
        label: "DRV – KVdR Erklärung",
        url: "https://www.deutsche-rentenversicherung.de/SharedDocs/Glossareintraege/DE/K/kvdr.html",
      },
      {
        label: "DRV – Formularpaket Versichertenrente (inkl. KVdR)",
        url: "https://www.deutsche-rentenversicherung.de/SharedDocs/Formulare/DE/Formularpakete/01_versicherte/02_rente/_DRV_Paket_Rente_Versichertenrente.html",
      },
    ],
  },
  {
    id: "betriebsrente",
    monthsBefore: 3,
    title: "Betriebsrente beantragen",
    description:
      "Betriebliche Altersversorgung (bAV) direkt beim Arbeitgeber, der Pensionskasse, dem Versorgungswerk oder der Direktversicherung beantragen. Die Auszahlung beginnt nicht automatisch.",
    tip: "Unterlagen vom Arbeitgeber anfordern: Versorgungszusage, Beitragsnachweise, Kontakt zur Pensionskasse. Darauf achten, ob eine einmalige Kapitalauszahlung oder monatliche Rente steuerlich günstiger ist.",
    links: [
      {
        label: "BMAS – Betriebliche Altersversorgung",
        url: "https://www.bmas.de/DE/Soziales/Rente-und-Altersvorsorge/Zusaetzliche-Altersvorsorge/Betriebliche-Altersversorgung/betriebliche-altersvorsorge-art.html",
      },
    ],
  },
  {
    id: "riester",
    monthsBefore: 3,
    title: "Riester- / Rürup-Rente beantragen",
    description:
      "Auszahlung der Riester- oder Rürup-Rente beim jeweiligen Anbieter (Bank / Versicherung) beantragen. Die Auszahlung beginnt nicht automatisch — Vertrag aktiv kündigen oder Auszahlungsphase einleiten.",
    tip: "Riester-Verträge können bis zu 30 % als Einmalauszahlung ausgezahlt werden, der Rest als Leibrente. Steuerliche Folgen (nachgelagerte Besteuerung) vorab mit einem Steuerberater klären.",
    links: [
      {
        label: "BZSt – Riester-Altersvorsorge",
        url: "https://www.bzst.de/DE/Privatpersonen/Vorsorge/Altersvorsorge/altersvorsorge_node.html",
      },
    ],
  },
  {
    id: "elstam",
    monthsBefore: 2,
    title: "ELStAM / Lohnsteuer-Abzugsmerkmale prüfen",
    description:
      "Renten werden als Einkommen versteuert. Über ELSTER können Lohnsteuer-Abzugsmerkmale (Steuerklasse, Freibeträge) geprüft und ggf. angepasst werden — z. B. Antrag auf Lohnsteuer-Ermäßigung stellen.",
    tip: "Ein Lohnsteuer-Freibetrag kann beim Finanzamt beantragt werden, wenn hohe Sonderausgaben oder außergewöhnliche Belastungen absehbar sind. Das senkt den monatlichen Steuerabzug auf die Rente.",
    links: [
      {
        label: "ELSTER – ELStAM für Privatpersonen",
        url: "https://www.elster.de/elsterweb/infoseite/elstam_(privatpersonen)",
      },
      {
        label: "BZSt – ELStAM Infoseite",
        url: "https://www.bzst.de/DE/Privatpersonen/ELStAM/ELStAM_node.html",
      },
    ],
  },
];

// ─── Hilfsfunktionen ────────────────────────────────────────────────────────

type ItemStatus = "done" | "overdue" | "urgent" | "soon" | "upcoming";

function getStatus(deadline: Date, isDone: boolean): ItemStatus {
  if (isDone) return "done";
  const today = new Date();
  if (isBefore(deadline, today)) return "overdue";
  const days = differenceInDays(deadline, today);
  if (days <= 30) return "urgent";
  if (days <= 90) return "soon";
  return "upcoming";
}

const STATUS_CONFIG: Record<
  ItemStatus,
  { color: string; borderColor: string; dotColor: string; badge: string; badgeColor: string }
> = {
  done: {
    color: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    dotColor: "bg-emerald-500",
    badge: "Erledigt",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  overdue: {
    color: "text-red-400",
    borderColor: "border-red-500/40",
    dotColor: "bg-red-500",
    badge: "Überfällig",
    badgeColor: "bg-red-500/15 text-red-400 border-red-500/30",
  },
  urgent: {
    color: "text-orange-400",
    borderColor: "border-orange-500/30",
    dotColor: "bg-orange-500",
    badge: "Dringend",
    badgeColor: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  },
  soon: {
    color: "text-amber-400",
    borderColor: "border-amber-500/30",
    dotColor: "bg-amber-500",
    badge: "In Kürze",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  upcoming: {
    color: "text-primary",
    borderColor: "border-primary/20",
    dotColor: "bg-primary",
    badge: "Geplant",
    badgeColor: "bg-primary/15 text-primary border-primary/30",
  },
};

// ─── ICS Export ─────────────────────────────────────────────────────────────

function escapeICS(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function generateICS(
  items: (ChecklistItemDef & { deadline: Date })[],
): string {
  const now = format(new Date(), "yyyyMMdd'T'HHmmss'Z'");

  const events = items
    .map((item) => {
      const start = format(item.deadline, "yyyyMMdd");
      const end = format(addDays(item.deadline, 1), "yyyyMMdd");
      const uid = `${item.id}-${start}@renten-countdown`;
      const desc =
        escapeICS(item.description) +
        (item.tip ? "\\n\\nTipp: " + escapeICS(item.tip) : "") +
        (item.links.length
          ? "\\n\\n" +
            item.links
              .map((l) => escapeICS(l.label) + ": " + l.url)
              .join("\\n")
          : "");

      return [
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${now}`,
        `DTSTART;VALUE=DATE:${start}`,
        `DTEND;VALUE=DATE:${end}`,
        `SUMMARY:Rente: ${escapeICS(item.title)}`,
        `DESCRIPTION:${desc}`,
        "CATEGORIES:Rente",
        "END:VEVENT",
      ].join("\r\n");
    })
    .join("\r\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Renten-Countdown//Renten-Checkliste//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Renten-Checkliste",
    "X-WR-TIMEZONE:Europe/Berlin",
    events,
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadICS(content: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Renten-Checkliste.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Props ──────────────────────────────────────────────────────────────────

interface RetirementChecklistCardProps {
  pensionStartDate: Date;
}

// ─── Hauptkomponente ─────────────────────────────────────────────────────────

export function RetirementChecklistCard({
  pensionStartDate,
}: RetirementChecklistCardProps) {
  const [doneIds, setDoneIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem("pension_checklist_done");
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [expandedTips, setExpandedTips] = useState<Set<string>>(new Set());

  const enrichedItems = useMemo(
    () =>
      ITEMS.map((item) => ({
        ...item,
        deadline: addMonths(pensionStartDate, -item.monthsBefore),
      })).sort((a, b) => a.deadline.getTime() - b.deadline.getTime()),
    [pensionStartDate],
  );

  const toggleDone = (id: string) => {
    setDoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem("pension_checklist_done", JSON.stringify([...next]));
      return next;
    });
  };

  const toggleTip = (id: string) => {
    setExpandedTips((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const doneCount = enrichedItems.filter((i) => doneIds.has(i.id)).length;
  const total = enrichedItems.length;
  const progressPct = Math.round((doneCount / total) * 100);

  const handleExport = () => {
    const ics = generateICS(enrichedItems);
    downloadICS(ics);
  };

  return (
    <div className="space-y-5">
      {/* ── Fortschritts-Header ── */}
      <Card className="bg-card/40 backdrop-blur-md border-white/5 shadow-xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />
            Checkliste: Fristen vor dem Renteneintritt
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">
                <span className="text-foreground font-semibold">{doneCount}</span> von{" "}
                <span className="font-semibold">{total}</span> Aufgaben erledigt
              </p>
              <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                Rentenbeginn:{" "}
                <span className="font-mono">
                  {format(pensionStartDate, "dd. MMMM yyyy", { locale: de })}
                </span>
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExport}
              className="text-xs gap-1.5 border-white/10 hover:bg-primary/10 hover:border-primary/30"
            >
              <Download className="w-3.5 h-3.5" />
              Alle als .ics exportieren
            </Button>
          </div>

          {/* Fortschrittsbalken */}
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground/50 text-right">
              {progressPct} %
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ── Timeline ── */}
      <div>
        {enrichedItems.map((item, index) => {
          const isDone = doneIds.has(item.id);
          const status = getStatus(item.deadline, isDone);
          const cfg = STATUS_CONFIG[status];
          const isLast = index === enrichedItems.length - 1;
          const daysLeft = differenceInDays(item.deadline, new Date());
          const isTipOpen = expandedTips.has(item.id);

          return (
            <div key={item.id} className="flex gap-3">
              {/* ── Timeline-Indikator ── */}
              <div className="flex flex-col items-center pt-1 flex-shrink-0">
                <div
                  className={`w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-background transition-colors ${cfg.dotColor}`}
                />
                {!isLast && (
                  <div className="w-px flex-1 mt-1 mb-0 bg-white/[0.08]" />
                )}
              </div>

              {/* ── Karten-Inhalt ── */}
              <div className={`flex-1 pb-6 ${isLast ? "pb-2" : ""}`}>
                {/* Datum-Badge */}
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border ${cfg.badgeColor}`}
                  >
                    <Clock className="w-2.5 h-2.5" />
                    {format(item.deadline, "MMMM yyyy", { locale: de })}
                  </span>
                  <span className={`text-[10px] ${cfg.color} font-medium`}>
                    {cfg.badge}
                    {!isDone && status !== "overdue" && daysLeft > 0 && (
                      <span className="text-muted-foreground font-normal ml-1">
                        · noch {daysLeft} Tage
                      </span>
                    )}
                    {status === "overdue" && (
                      <span className="text-muted-foreground font-normal ml-1">
                        · seit {Math.abs(daysLeft)} Tagen
                      </span>
                    )}
                  </span>
                </div>

                {/* Hauptkarte */}
                <Card
                  className={`bg-card/30 backdrop-blur-md border shadow-md transition-all ${cfg.borderColor} ${isDone ? "opacity-60" : ""}`}
                >
                  <CardContent className="p-4 space-y-3">
                    {/* Titel + Checkbox */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 flex-1">
                        <button
                          onClick={() => toggleDone(item.id)}
                          className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
                          aria-label={isDone ? "Als offen markieren" : "Als erledigt markieren"}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : status === "overdue" ? (
                            <AlertTriangle className="w-4 h-4 text-red-400" />
                          ) : (
                            <Circle className={`w-4 h-4 ${cfg.color}`} />
                          )}
                        </button>
                        <div>
                          <h3
                            className={`text-sm font-semibold leading-snug ${
                              isDone ? "line-through text-muted-foreground" : "text-foreground"
                            }`}
                          >
                            {item.title}
                          </h3>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {item.monthsBefore} Monate vor Rentenbeginn
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Beschreibung */}
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>

                    {/* Links */}
                    {item.links.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {item.links.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-primary hover:bg-primary/10 hover:border-primary/30 transition-colors"
                          >
                            <FileText className="w-2.5 h-2.5 flex-shrink-0" />
                            {link.label}
                            <ExternalLink className="w-2.5 h-2.5 flex-shrink-0 opacity-50" />
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Tipp (ausklappbar) */}
                    {item.tip && (
                      <div>
                        <button
                          onClick={() => toggleTip(item.id)}
                          className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Info className="w-3 h-3" />
                          Tipp anzeigen
                          {isTipOpen ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                        <AnimatePresence initial={false}>
                          {isTipOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <p className="mt-2 text-[10px] text-amber-300/80 leading-relaxed bg-amber-500/[0.06] border border-amber-500/20 rounded-lg px-3 py-2">
                                {item.tip}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hinweis */}
      <p className="text-[10px] text-muted-foreground/50 flex items-start gap-1.5 px-1">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        Alle Fristen sind Richtwerte. Individuelle Bearbeitungszeiten der Behörden können variieren.
        Der .ics-Export lässt sich in Google Calendar, Outlook und Apple Kalender importieren.
      </p>
    </div>
  );
}
