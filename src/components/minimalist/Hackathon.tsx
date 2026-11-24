"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { Trophy, ArrowUpRight, Award } from "lucide-react";
import { GithubIcon } from "@/components/common/Icons";

export function Hackathon() {
  const { hackathons } = portfolioData;
  const item = hackathons[0];

  return (
    <section id="hackathon" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-6">
        {/* Simple Section Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Trophy className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Hackathon Spotlight</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Solo AI Hackathon Achievement
          </h2>
        </div>

        {/* Spotlight Card */}
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs space-y-4">
          {/* Top Eyebrow / Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-zinc-100 dark:border-zinc-800/80">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                <span>{item.event}</span>
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <span className="text-zinc-600 dark:text-zinc-400">
                {item.organizer}
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <span className="text-zinc-500 dark:text-zinc-400">
                {item.partners}
              </span>
            </div>

            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">
              {item.date}
            </span>
          </div>

          {/* Project Details */}
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-100">
                  {item.projectTitle}
                </h3>
                <span className="text-xs text-zinc-300 dark:text-zinc-700">•</span>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {item.projectSubtitle}
                </span>
              </div>

              {/* Compact Minimalist Badges */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 border border-zinc-200/70 dark:border-zinc-700">
                  Position 67 · Score: {item.score}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60">
                  7-Hour Solo Build
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60">
                  10+ Features
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60">
                  Ideas into Reality post Problem Statement Reveal
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60">
                  Real-World Healthcare Impact
                </span>
              </div>
            </div>

            {/* 3-Column Feature Points Grid (4 rows per column) */}
            {item.featurePoints && item.featurePoints.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 pt-1">
                {/* Column 1: Access & Roles (4 items) */}
                <div className="space-y-2">
                  {item.featurePoints.slice(0, 4).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400"
                    >
                      <span className="text-zinc-400 dark:text-zinc-500 font-bold select-none leading-none pt-0.5">
                        •
                      </span>
                      <span className="leading-snug">{point}</span>
                    </div>
                  ))}
                </div>

                {/* Column 2: Ecosystem & Routines (4 items) */}
                <div className="space-y-2">
                  {item.featurePoints.slice(4, 8).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400"
                    >
                      <span className="text-zinc-400 dark:text-zinc-500 font-bold select-none leading-none pt-0.5">
                        •
                      </span>
                      <span className="leading-snug">{point}</span>
                    </div>
                  ))}
                </div>

                {/* Column 3: Intelligence & Safety (4 items) */}
                <div className="space-y-2">
                  {item.featurePoints.slice(8, 12).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400"
                    >
                      <span className="text-zinc-400 dark:text-zinc-500 font-bold select-none leading-none pt-0.5">
                        •
                      </span>
                      <span className="leading-snug">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Symmetrical Action Links */}
          <div className="pt-4 border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs">
            <a
              href={item.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline dark:text-zinc-100"
            >
              <span>Live Application Demo</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <span className="text-zinc-300 dark:text-zinc-700">•</span>

            <a
              href={item.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>GitHub Code</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>

            {item.apiUrl && (
              <>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <a
                  href={item.apiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  <span>Interactive API Docs</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </>
            )}

            {item.certificateUrl && (
              <>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <a
                  href={item.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 sm:ml-auto"
                >
                  <Award className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                  <span>View Official Certificate</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
