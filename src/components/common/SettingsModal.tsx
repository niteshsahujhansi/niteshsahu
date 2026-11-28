"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePortfolio, DesignVibe } from "@/context/PortfolioContext";
import { X, Sparkles, Layout, FlaskConical, ArrowUpRight } from "lucide-react";

export function SettingsModal() {
  const { design, setDesign, isSettingsOpen, setIsSettingsOpen } =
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
  }[] = [
    {
      id: "minimalist",
      title: "Minimalist & Clean",
      description: "Crisp typography, high readability, refined white & black aesthetic.",
      icon: Layout,
    },
    {
      id: "custom-one",
      title: "Custom One",
      description: "Independent custom theme workspace built for design experimentation.",
      icon: Sparkles,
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 transition-all z-10"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h3
              id="settings-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Settings & Preferences
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Customize portfolio design vibe and view mode.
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
                  onClick={() => setDesign(opt.id)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-800/60"
                      : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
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
                      {isSelected && (
                        <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
                          Active
                        </span>
                      )}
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

        {/* Subtle Experimental Playground Link & Footer Info */}
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Preferences saved to your browser.
          </p>
          <Link
            href="/playground"
            onClick={() => setIsSettingsOpen(false)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition"
          >
            <FlaskConical className="w-3 h-3" />
            <span>UI Playground</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
