"use client";

import React, { useState } from "react";
import { portfolioData } from "@/data/portfolioData";
import {
  Wrench,
  Server,
  Brain,
  Cloud,
  ChevronDown,
  Database,
  Network,
  Cpu,
  ShieldAlert,
  FileText,
  LineChart,
  Globe,
  Terminal,
  CheckCircle2,
  Shield,
  Layout,
  Zap,
  Code2,
  FolderKanban,
} from "lucide-react";

export function Skills() {
  const { skillCategories, technicalMatrix } = portfolioData;
  const [isExpanded, setIsExpanded] = useState(false);

  const categoryIcons: Record<string, React.ElementType> = {
    "Backend & Core": Server,
    "AI & GenAI": Brain,
    "Cloud & DevOps (AWS)": Cloud,
  };

  const domainIcons: Record<string, React.ElementType> = {
    Server,
    Database,
    Network,
    Brain,
    Cpu,
    ShieldAlert,
    FileText,
    LineChart,
    Cloud,
    Globe,
    Terminal,
    CheckCircle2,
    Shield,
    Layout,
    Zap,
    Code2,
    FolderKanban,
    Wrench,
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

        {/* Existing Flagship Cards Grid (Untouched) */}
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

        {/* In-Place Expand / Collapse Toggle Button */}
        {technicalMatrix && technicalMatrix.length > 0 && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 shadow-xs transition group cursor-pointer w-full max-w-md text-center"
            >
              <span>
                {isExpanded
                  ? "Collapse Complete Technical Matrix (18 Domains · 130+ Skills)"
                  : "Explore Complete Technical Matrix (18 Domains · 130+ Skills)"}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white transition-transform duration-300 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        )}

        {/* Expanded 18-Domain Comprehensive Matrix */}
        {isExpanded && technicalMatrix && (
          <div className="pt-4 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">
                  Comprehensive Engineering Matrix
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  18 categorized domains covering all backend systems, GenAI architectures, cloud infrastructure, and protocols.
                </p>
              </div>
              <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 hidden sm:inline">
                {technicalMatrix.length} Domains · 130+ Skills
              </span>
            </div>

            {/* Mobile View: 1 Column Sequential */}
            <div className="flex flex-col gap-6 md:hidden">
              {technicalMatrix.map((domain) => {
                const Icon = domainIcons[domain.iconName || ""] || Wrench;
                const allDomainSkills = domain.groups.flatMap((group) => group.skills);

                return (
                  <div
                    key={domain.id}
                    className="rounded-2xl border border-zinc-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs flex flex-col hover:border-zinc-300 dark:hover:border-zinc-700 transition"
                  >
                    <div>
                      {/* Category Header */}
                      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                        <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">
                          {domain.title}
                        </h3>
                      </div>

                      {/* Skills Tag Pills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {allDomainSkills.map((skill) => (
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

            {/* Desktop View: 3 True Masonry Columns (Natural Heights, Zero Wasted Space) */}
            <div className="hidden md:grid md:grid-cols-3 gap-6 items-start">
              {[0, 1, 2].map((colIndex) => (
                <div key={colIndex} className="flex flex-col gap-6">
                  {technicalMatrix
                    .filter((_, idx) => idx % 3 === colIndex)
                    .map((domain) => {
                      const Icon = domainIcons[domain.iconName || ""] || Wrench;
                      const allDomainSkills = domain.groups.flatMap((group) => group.skills);

                      return (
                        <div
                          key={domain.id}
                          className="rounded-2xl border border-zinc-200/90 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs flex flex-col hover:border-zinc-300 dark:hover:border-zinc-700 transition"
                        >
                          <div>
                            {/* Category Header */}
                            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                              <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                                <Icon className="w-4 h-4" />
                              </div>
                              <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">
                                {domain.title}
                              </h3>
                            </div>

                            {/* Skills Tag Pills */}
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {allDomainSkills.map((skill) => (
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
              ))}
            </div>

            {/* Bottom Collapse Button */}
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  const el = document.getElementById("skills");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 shadow-xs transition group cursor-pointer w-full max-w-md text-center"
              >
                <span>Collapse Complete Technical Matrix (18 Domains · 130+ Skills)</span>
                <ChevronDown className="w-4 h-4 shrink-0 text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white rotate-180" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
