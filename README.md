# Ruhestands-Rechner

**Wie viele Tage noch bis zur Rente?**

Ein persönlicher Ruhestandsplaner — verfügbar als Web-App, Windows-Anwendung und Android-App. Alle Daten werden ausschließlich lokal gespeichert.

---

## Features

### Dashboard
- **Countdown** — Live-Anzeige der verbleibenden Tage, Stunden, Minuten und Sekunden bis zum offiziellen Rentenbeginn
- **Rentenbeginn-Berechnung** — Automatische Berechnung gemäß § 235 & § 99 SGB VI (Regelaltersgrenze je nach Geburtsjahrgang)
- **Netto-Arbeitstage** — Verbleibende Arbeitstage abzüglich Wochenenden, gesetzlicher Feiertage und Urlaub
- **Bundesland-spezifische Feiertage** — Alle 16 Bundesländer mit korrekten Feiertagen
- **Urlaubskalkulation** — Resturlaub + volle Folgejahre + anteiliger Urlaub im Rentenjahr
- **Meilenstein-Toasts** — Animierte Benachrichtigungen mit Konfetti bei runden Tages- und Monats-Meilensteinen

### Rentenrechner
- **Nettorente berechnen** — Eingabe: Entgeltpunkte, KK-Zusatzbeitrag, Kinderlosigkeit
- **Abzugsaufschlüsselung** — Brutto → KVdR → Pflegeversicherung → Nettorente
- **Steuer-Einschätzung** — Grün (unter Grundfreibetrag) oder Amber (mit Grobschätzung)
- **Rentenwert 2025** — Aktueller Rentenwert 40,41 € (gültig ab Juli 2025)

### Vorruhestand-Vergleich
- **Kumulativer Einkommensvergleich** — Regelrente vs. Frührente über die Zeit
- **Break-even-Analyse** — Wann sich der spätere Renteneintritt amortisiert
- **Sensitivitätsdiagramm** — Ab welchem Zuverdienst lohnt sich der Vorruhestand
- **Frei konfigurierbar** — Gehalt, Rentenhöhen, Zuverdienst, Zeiträume

### Checkliste
- **Dynamische Timeline** — 7 Aufgaben mit Fristen relativ zum persönlichen Rentendatum
- **Farbkodierter Status** — Upcoming / Soon (≤90 Tage) / Urgent (≤30 Tage) / Overdue / Erledigt
- **Offizielle Links** — DRV, BMAS, BZSt, ELSTER direkt in jeder Aufgabe verlinkt
- **Fortschrittsbalken** — Übersicht erledigter Aufgaben
- **Kalender-Export (.ics)** — Alle Fristen als Ganztagstermine importierbar

### Allgemein
- **Personalisierung** — Name, Bundesland, Urlaubstage — alles individuell einstellbar
- **Design-Themes** — 4 Farbthemen: Deep Space, Waldnacht, Sonnenuntergang, Tageslicht
- **Datenschutz** — Keine Server, kein Login, kein Tracking — alle Daten nur lokal (localStorage)

---

## Plattformen

| Plattform | Status | Technologie |
|-----------|--------|-------------|
| Web-Browser | ✅ | React / Vite |
| Windows (Installer) | ✅ | Electron + electron-builder |
| Android | ✅ | Capacitor |
| iOS | Geplant | Capacitor (erfordert Mac/Xcode) |

---

## Berechnung

### Rentenbeginn (§ 235 SGB VI)

| Geburtsjahrgang | Regelaltersgrenze |
|----------------|-------------------|
| vor 1947 | 65 Jahre |
| 1947–1958 | 65 Jahre + 1–12 Monate (stufenweise) |
| 1959–1963 | 66 Jahre + 2–10 Monate (stufenweise) |
| 1964 und später | 67 Jahre |

Der **offizielle Rentenbeginn** ist der erste Tag des Monats, der auf die Vollendung des Rentenalters folgt.

### Netto-Arbeitstage

```
Netto-Arbeitstage = Arbeitstage (Mo–Fr) − Feiertage (Bundesland) − Gesamturlaub

Gesamturlaub = Resturlaub aktuelles Jahr
             + (volle Folgejahre × Jahresurlaub)
             + (anteilig im Rentenjahr: Monate/12 × Jahresurlaub)
```

Feiertage werden auf Basis des [Meeus/Jones/Butcher-Algorithmus](https://en.wikipedia.org/wiki/Date_of_Easter) für bewegliche Feiertage (Ostern, Pfingsten etc.) sowie fixer gesetzlicher Feiertage berechnet.

### Nettorente

```
Bruttorente  = Entgeltpunkte × aktueller Rentenwert (40,41 €)
KVdR         = Bruttorente × (allgemeiner KV-Satz 14,6% + Zusatzbeitrag) / 2
PV           = Bruttorente × Pflegesatz (mit/ohne Kinderlosenzuschlag) / 2
Nettorente   ≈ Bruttorente − KVdR − PV
```

---

## Installation & Entwicklung

### Voraussetzungen

- [Node.js](https://nodejs.org/) >= 18
- npm >= 9

### Projekt starten

```bash
# Repository klonen
git clone https://github.com/uover/Ruhestands-Rechner.git
cd Ruhestands-Rechner

# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten
npm run dev

# Web-App bauen
npm run build
```

---

## Windows-App bauen

```bash
# Installer bauen (erzeugt release/Ruhestands-Rechner Setup x.x.x.exe)
npm run electron:build
```

Der fertige NSIS-Installer befindet sich anschließend im Ordner `release/`.

---

## Android-App bauen

### Voraussetzungen

- [Android Studio](https://developer.android.com/studio) installiert
- Android SDK (wird von Android Studio automatisch heruntergeladen)

```bash
# Web-Assets bauen und in Android-Projekt synchronisieren
npm run android:sync

# Android-Projekt in Android Studio öffnen
npm run android:open
```

In Android Studio dann: **Run** zum Starten auf einem Gerät/Emulator
oder **Build → Generate Signed Bundle / APK** für eine release-APK.

---

## Projektstruktur

```
Ruhestands-Rechner/
├── client/                   # React-Frontend (Vite + TypeScript)
│   └── src/
│       ├── components/       # UI-Komponenten
│       │   ├── Layout.tsx                  # Header, Tab-Nav, Footer, Dialoge
│       │   ├── PensionCalculatorCard.tsx   # Rentenbetrags-Rechner
│       │   ├── EarlyRetirementCard.tsx     # Vorruhestand-Vergleich
│       │   ├── RetirementChecklistCard.tsx # Checkliste mit Fristen
│       │   ├── MilestoneToastProvider.tsx  # Meilenstein-Toasts + Konfetti
│       │   ├── Countdown.tsx
│       │   ├── WorkdayStats.tsx
│       │   ├── StartupDialog.tsx
│       │   └── ThemeSelector.tsx
│       ├── lib/
│       │   ├── retirementContext.tsx    # Geteilter App-State (Context)
│       │   ├── pensionLogic.ts          # Rentenberechnung (§235/§99 SGB VI)
│       │   ├── earlyRetirementLogic.ts  # Vorruhestand + Nettorente-Logik
│       │   ├── milestoneUtils.ts        # Meilenstein-Erkennung
│       │   ├── workdayUtils.ts          # Feiertagsberechnung (alle 16 BL)
│       │   └── theme.tsx                # Theme-Provider
│       └── pages/
│           ├── home.tsx          # Dashboard (Countdown, Arbeitstage)
│           ├── rechner.tsx       # Rentenrechner
│           ├── vorruhestand.tsx  # Vorruhestand-Vergleich
│           └── checkliste.tsx    # Checkliste mit Fristen
├── electron/                 # Electron-Wrapper (Windows-App)
│   ├── main.js
│   └── preload.js
├── android/                  # Capacitor Android-Projekt
├── capacitor.config.ts       # Capacitor-Konfiguration
└── package.json
```

---

## Technologien

| Bereich | Technologie |
|---------|------------|
| Frontend | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build | [Vite 7](https://vite.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| UI-Komponenten | [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) |
| Animationen | [Framer Motion](https://www.framer.motion.com/) |
| Routing | [Wouter](https://github.com/molefrog/wouter) |
| Diagramme | [Recharts](https://recharts.org/) |
| Desktop | [Electron 41](https://www.electronjs.org/) + [electron-builder](https://www.electron.build/) |
| Mobil | [Capacitor 8](https://capacitorjs.com/) |
| Datums-Lib | [date-fns](https://date-fns.org/) |

---

## Datenschutz

Alle eingegebenen Daten (Geburtsdatum, Name, Bundesland, Urlaubstage, Rentenwerte) werden **ausschließlich im localStorage des Browsers bzw. Geräts** gespeichert. Es findet **keine Übertragung an Server** statt. Die App funktioniert vollständig offline.

---

## Rechtlicher Hinweis

Alle Angaben ohne Gewähr. Das tatsächliche Renteneintrittsalter, der genaue Rentenbeginn und die Rentenhöhe sind stets dem offiziellen Rentenbescheid der **Deutschen Rentenversicherung** zu entnehmen.

---

## Lizenz

MIT License — siehe [LICENSE](LICENSE)
