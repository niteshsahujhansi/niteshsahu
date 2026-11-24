"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { Wrench, Server, Brain, Cloud } from "lucide-react";

export function Skills() {
  const { skillCategories } = portfolioData;

  const categoryIcons: Record<string, React.ElementType> = {
    "Backend & Core": Server,
    "AI & GenAI": Brain,
    "Cloud & DevOps (AWS)": Cloud,
  };

  return (
    <section id="skills" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-8">
        {/* Section Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Wrench className="w-3.5 h-3.5" />
            <span>Technical Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Skills & Tech Stack
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            A comprehensive overview of backend technologies, AI/LLM frameworks, and cloud services I use in production.
          </p>
        </div>

        {/* Categorized Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skillCategories.map((cat) => {
            const Icon = categoryIcons[cat.category] || Wrench;
            return (
              <div
                key={cat.category}
                className="rounded-2xl border border-zinc-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition"
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">
                      {cat.category}
                    </h3>
                  </div>

                  {/* Skills Tag Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cat.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100/90 text-zinc-800 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-800 transition"
                      >
                        {skill}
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
