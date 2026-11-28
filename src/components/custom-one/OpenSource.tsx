"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { GitPullRequest, GitMerge, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/common/Icons";

export function OpenSource() {
  const { openSource } = portfolioData;
  const contrib = openSource.featuredContributions[0];

  return (
    <section id="opensource" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-6">
        {/* Simple Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <GitPullRequest className="w-3.5 h-3.5" />
            <span>Open Source</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Open Source Contributions
          </h2>
        </div>

        {/* 2 Symmetrical Separate Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {/* Box 1: Commits Stat Card */}
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs flex flex-col justify-between h-full">
            <div>
              {/* Symmetrical Eyebrow Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <GithubIcon className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    GitHub Activity
                  </span>
                </div>
                <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                  {openSource.contributionsYear} Overview
                </span>
              </div>

              {/* Main Body */}
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-100">
                  {openSource.contributionsCount}
                </div>
                <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Commits in {openSource.contributionsYear}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-1 leading-relaxed">
                  Active engineering across open-source and personal repositories.
                </p>
              </div>
            </div>

            {/* Symmetrical Footer Row */}
            <div className="pt-4 mt-auto border-t border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between text-xs">
              <a
                href={openSource.repositoriesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline dark:text-zinc-100"
              >
                <span>View All Repositories</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Box 2: DeepFace Contribution Card */}
          <div className="md:col-span-2 rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs flex flex-col justify-between h-full">
            <div>
              {/* Symmetrical Eyebrow Row */}
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pb-3 mb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <GitMerge className="w-4 h-4 shrink-0 text-zinc-700 dark:text-zinc-300" />
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Open Source Contribution
                  </span>
                </div>
                <span className="text-[11px] sm:text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                  23.7K+ Stars · Face Recognition Framework
                </span>
              </div>

              {/* Main Body */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm sm:text-base font-bold text-zinc-950 dark:text-zinc-100">
                    {contrib.repo}
                  </span>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">•</span>
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    PR #{contrib.prNumber} (Merged)
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Contributed to one of the world&apos;s most widely used face recognition frameworks. Fixed an ArcFace model-loading crash, ensuring stability across modern TensorFlow releases for developers worldwide.
                </p>
              </div>
            </div>

            {/* Symmetrical Footer Row */}
            <div className="pt-4 mt-auto border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <a
                href={contrib.prUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline dark:text-zinc-100"
              >
                <span>View Pull Request #{contrib.prNumber}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>

              {contrib.issueUrl && (
                <>
                  <a
                    href={contrib.issueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    <span>Issue #1506</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
                </>
              )}

              <a
                href={contrib.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <span>Repository</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
