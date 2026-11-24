"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ColorTheme = "light" | "dark";
export type DesignVibe = "minimalist" | "bento" | "terminal";

interface PortfolioContextType {
  theme: ColorTheme;
  setTheme: (theme: ColorTheme) => void;
  design: DesignVibe;
  setDesign: (design: DesignVibe) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ColorTheme>("light");
  const [design, setDesignState] = useState<DesignVibe>("minimalist");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("ns_portfolio_theme") as ColorTheme | null;
      const savedDesign = localStorage.getItem("ns_portfolio_design") as DesignVibe | null;

      if (savedTheme) {
        setThemeState(savedTheme);
        if (savedTheme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } else {
        document.documentElement.classList.remove("dark");
      }

      if (savedDesign) {
        setDesignState(savedDesign);
      }
    } catch {
      // localStorage may not be available in private browsing or server rendering
    }
  }, []);

  const setTheme = (newTheme: ColorTheme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem("ns_portfolio_theme", newTheme);
    } catch {
      // ignore
    }
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const setDesign = (newDesign: DesignVibe) => {
    setDesignState(newDesign);
    try {
      localStorage.setItem("ns_portfolio_design", newDesign);
    } catch {
      // ignore
    }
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
