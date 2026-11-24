"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio, ColorTheme, DesignVibe } from "@/context/PortfolioContext";
import { X, Sun, Moon, Sparkles, Layout, Terminal } from "lucide-react";

export function SettingsModal() {
  const { theme, setTheme, design, setDesign, isSettingsOpen, setIsSettingsOpen } =
    usePortfolio();
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSettingsOpen(false);
      }
    };
    if (isSettingsOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSettingsOpen, setIsSettingsOpen]);

  if (!isSettingsOpen) return null;

  const designOptions: {
    id: DesignVibe;
    title: string;
    description: string;
    icon: React.ElementType;
    available: boolean;
  }[] = [
    {
      id: "minimalist",
      title: "Minimalist & Clean",
      description: "Crisp typography, high readability, refined white & black aesthetic.",
      icon: Layout,
      available: true,
    },
    {
      id: "bento",
      title: "Modern Bento Grid",
      description: "Modular card-based layout featuring rich metrics and tech cards.",
      icon: Sparkles,
      available: false,
    },
    {
      id: "terminal",
      title: "Dev Terminal",
      description: "Monospace CLI aesthetic for terminal lovers.",
      icon: Terminal,
      available: false,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={() => setIsSettingsOpen(false)}
      />

      {/* Modal Dialog */}
      <div
        ref={modalRef}
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 transition-all z-10"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Settings & Preferences
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Customize theme mode and portfolio design vibe.
            </p>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Mode Section */}
        <div className="py-4 border-b border-zinc-100 dark:border-zinc-800">
          <label className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-2.5">
            Appearance
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border transition ${
                theme === "light"
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900 shadow-xs"
                  : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300"
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border transition ${
                theme === "dark"
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900 shadow-xs"
                  : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Mode</span>
            </button>
          </div>
        </div>

        {/* Design Vibe Section */}
        <div className="pt-4">
          <label className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-2.5">
            Portfolio Design Vibe
          </label>
          <div className="space-y-2">
            {designOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = design === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!opt.available}
                  onClick={() => opt.available && setDesign(opt.id)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-800/60"
                      : opt.available
                      ? "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                      : "border-zinc-200/50 opacity-50 cursor-not-allowed dark:border-zinc-800/40"
                  }`}
                >
                  <div
                    className={`mt-0.5 p-1.5 rounded-lg border ${
                      isSelected
                        ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                        : "border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {opt.title}
                      </span>
                      {isSelected ? (
                        <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
                          Active
                        </span>
                      ) : !opt.available ? (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                          Next up
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-4 text-[11px] text-center text-zinc-400 dark:text-zinc-500">
          Preferences are automatically saved to your browser.
        </p>
      </div>
    </div>
  );
}
