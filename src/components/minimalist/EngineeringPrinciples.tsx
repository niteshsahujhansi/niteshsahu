"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { Compass, Network, Code2, ShieldCheck, Sparkles } from "lucide-react";

export function EngineeringPrinciples() {
  const { principles } = portfolioData;

  const iconMap: Record<string, React.ElementType> = {
    Network,
    Code2,
    ShieldCheck,
    Compass,
  };

  return (
    <section id="principles" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-8">
        {/* Section Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Compass className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
            <span>Core Principles</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Engineering Principles
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Design laws, architectural patterns, and quality practices I keep top-of-mind across the entire software development lifecycle.
          </p>
        </div>

        {/* 4-Pillar 2x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {principles.map((pillar) => {
            const Icon = iconMap[pillar.iconName] || Sparkles;

            return (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition"
              >
                <div>
                  {/* Pillar Header (simplified, no rules count) */}
                  <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-100">
                      {pillar.title}
                    </h3>
                  </div>

                  {/* Principles Badges */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {pillar.principles.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100/90 text-zinc-800 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-700/80 transition"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
