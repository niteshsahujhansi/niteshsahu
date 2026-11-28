"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { Code2, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon, YoutubeIcon, KaggleIcon } from "@/components/common/Icons";

export function TechnicalAssignments() {
  const { technicalAssignments } = portfolioData;

  if (!technicalAssignments || technicalAssignments.length === 0) {
    return null;
  }

  return (
    <section id="assignments" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-6">
        {/* Section Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Code2 className="w-3.5 h-3.5" />
            <span>Demos</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Technical Assessments
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl">
            Hands-on, practical proof of work across backend architectures and applied AI solutions through targeted engineering assignments, prototypes, demos, and walkthroughs.
          </p>
        </div>

        {/* Compact Ledger Container */}
        <div className="rounded-2xl border border-zinc-200/90 bg-white divide-y divide-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/40 dark:divide-zinc-800/80 shadow-xs">
          {technicalAssignments.map((item) => (
            <div
              key={item.id}
              className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30 transition first:rounded-t-2xl last:rounded-b-2xl"
            >
              {/* Left Column: Details */}
              <div className="space-y-1 min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-zinc-100 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-[13px] font-normal text-zinc-700 dark:text-zinc-300 leading-snug">
                  {item.subtitle}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-100/80 text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Column: Symmetrical Action Links & Placeholders */}
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto shrink-0 self-start md:self-center text-xs pt-3 md:pt-0 border-t md:border-t-0 border-zinc-100 dark:border-zinc-800">
                {/* GitHub */}
                {item.githubUrl ? (
                  <a
                    href={item.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white transition"
                    title="View GitHub Repository"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                  </a>
                ) : (
                  <span
                    className="inline-flex items-center gap-1.5 text-zinc-400/70 dark:text-zinc-600 cursor-default select-none"
                    title="GitHub Repository (Coming Soon)"
                  >
                    <GithubIcon className="w-3.5 h-3.5 opacity-40" />
                    <span>GitHub</span>
                  </span>
                )}

                <span className="text-zinc-300 dark:text-zinc-700 hidden md:inline">•</span>

                {/* YouTube or Kaggle */}
                {item.kaggleUrl ? (
                  <a
                    href={item.kaggleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white transition"
                    title="View Kaggle Notebook"
                  >
                    <KaggleIcon className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                    <span>Kaggle</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                  </a>
                ) : item.youtubeUrl && item.youtubeUrl.startsWith("http") ? (
                  <a
                    href={item.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white transition"
                    title="Watch YouTube Walkthrough"
                  >
                    <YoutubeIcon className="w-3.5 h-3.5" />
                    <span>YouTube</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                  </a>
                ) : (
                  <span
                    className="inline-flex items-center gap-1.5 text-zinc-400/70 dark:text-zinc-600 cursor-default select-none"
                    title="YouTube Walkthrough (Coming Soon)"
                  >
                    <YoutubeIcon className="w-3.5 h-3.5 opacity-40" />
                    <span>YouTube</span>
                  </span>
                )}

                <span className="text-zinc-300 dark:text-zinc-700 hidden md:inline">•</span>

                {/* LinkedIn */}
                {item.linkedinUrl && item.linkedinUrl.startsWith("http") ? (
                  <a
                    href={item.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white transition"
                    title="View LinkedIn Post"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                  </a>
                ) : (
                  <span
                    className="inline-flex items-center gap-1.5 text-zinc-400/70 dark:text-zinc-600 cursor-default select-none"
                    title="LinkedIn Post (Coming Soon)"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5 opacity-40" />
                    <span>LinkedIn</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
