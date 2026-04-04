import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Theme = "dark" | "forest" | "sunset" | "light";

export interface ThemeConfig {
  id: Theme;
  label: string;
  preview: { bg: string; fg: string; accent: string };
}

export const THEMES: ThemeConfig[] = [
  {
    id: "dark",
    label: "Deep Space",
    preview: { bg: "#05091a", fg: "#c8d8f0", accent: "#e2ecff" },
  },
  {
    id: "forest",
    label: "Waldnacht",
    preview: { bg: "#020d07", fg: "#b8d8c0", accent: "#6ed87a" },
  },
  {
    id: "sunset",
    label: "Sonnenuntergang",
    preview: { bg: "#100703", fg: "#e8d0b8", accent: "#f09040" },
  },
  {
    id: "light",
    label: "Tageslicht",
    preview: { bg: "#f8fafc", fg: "#1e3a5f", accent: "#2563eb" },
  },
];

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "dark",
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem("pension_theme") as Theme) || "dark"
  );

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("pension_theme", t);
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "theme-forest", "theme-sunset");
    if (theme === "light") root.classList.add("light");
    else if (theme !== "dark") root.classList.add(`theme-${theme}`);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
