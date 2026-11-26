"use client";

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

export type ColorTheme = "light" | "dark";
export type DesignVibe = "minimalist" | "custom-one";

const THEME_STORAGE_KEY = "ns_portfolio_theme";
const DESIGN_STORAGE_KEY = "ns_portfolio_design";
const STORAGE_CHANGE_EVENT = "ns-portfolio-storage-change";
const VALID_THEMES: ColorTheme[] = ["light", "dark"];
const VALID_DESIGNS: DesignVibe[] = ["minimalist", "custom-one"];

interface PortfolioContextType {
  theme: ColorTheme;
  setTheme: (theme: ColorTheme) => void;
  design: DesignVibe;
  setDesign: (design: DesignVibe) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getThemeSnapshot(): ColorTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ColorTheme | null;
    if (saved && VALID_THEMES.includes(saved)) {
      return saved;
    }
  } catch {
    // localStorage may not be available in private browsing
  }
  return "light";
}

function getDesignSnapshot(): DesignVibe {
  try {
    const saved = localStorage.getItem(DESIGN_STORAGE_KEY) as DesignVibe | null;
    if (saved && VALID_DESIGNS.includes(saved)) {
      return saved;
    }
  } catch {
    // localStorage may not be available in private browsing
  }
  return "minimalist";
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToStorage,
    getThemeSnapshot,
    () => "light" as ColorTheme
  );
  const design = useSyncExternalStore(
    subscribeToStorage,
    getDesignSnapshot,
    () => "minimalist" as DesignVibe
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const setTheme = (newTheme: ColorTheme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle("dark", newTheme === "dark");
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  };

  const setDesign = (newDesign: DesignVibe) => {
    try {
      localStorage.setItem(DESIGN_STORAGE_KEY, newDesign);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  };

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        setTheme,
        design,
        setDesign,
        isSettingsOpen,
        setIsSettingsOpen,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return context;
}
