import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { initViewportRuntime } from "./useViewport";

export type MyDesignTheme = "light" | "dark";

interface ThemeContextValue {
  theme: MyDesignTheme;
  setTheme: (theme: MyDesignTheme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => undefined,
  toggleTheme: () => undefined,
});

export interface MyDesignProviderProps {
  theme?: MyDesignTheme;
  defaultTheme?: MyDesignTheme;
  onThemeChange?: (theme: MyDesignTheme) => void;
  applyToDocument?: boolean;
  applyCanvas?: boolean;
  className?: string;
  children: ReactNode;
}

export function MyDesignProvider({
  theme: controlledTheme,
  defaultTheme = "light",
  onThemeChange,
  applyToDocument = true,
  applyCanvas = false,
  className = "",
  children,
}: MyDesignProviderProps) {
  const [uncontrolledTheme, setUncontrolledTheme] =
    useState<MyDesignTheme>(defaultTheme);

  const theme = controlledTheme ?? uncontrolledTheme;

  const setTheme = useCallback(
    (next: MyDesignTheme) => {
      if (controlledTheme === undefined) {
        setUncontrolledTheme(next);
      }
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [setTheme, theme]);

  useEffect(() => {
    initViewportRuntime();
  }, []);

  useEffect(() => {
    if (!applyToDocument || typeof document === "undefined") return;
    document.documentElement.dataset.myTheme = theme;
  }, [applyToDocument, theme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div
        className={`my-root${applyCanvas ? " my-root--canvas" : ""}${className ? ` ${className}` : ""}`}
        data-my-theme={theme}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
