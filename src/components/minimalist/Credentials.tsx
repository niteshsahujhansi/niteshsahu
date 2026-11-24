"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { GraduationCap, Award, Calendar } from "lucide-react";

export function Credentials() {
  const { education, certificates } = portfolioData;

  return (
    <section id="credentials" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-10">
        {/* Section Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Academic & Certifications</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Education & Accreditations
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Formal qualifications in Computer Science & Applications, along with specialized certifications in Artificial Intelligence.
          </p>
        </div>

        {/* Education Ledger */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 pb-2">
            <GraduationCap className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Formal Education
            </h3>
          </div>

          <div className="rounded-2xl border border-zinc-200/90 bg-white divide-y divide-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/40 dark:divide-zinc-800/80 shadow-xs">
            {education.map((edu, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-4 sm:p-5 hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30 transition first:rounded-t-2xl last:rounded-b-2xl"
              >
                {/* Degree & Institution */}
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    {edu.degree}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {edu.institution}
                  </p>
                </div>

                {/* Period & Score badge */}
                <div className="flex items-center gap-3 self-start sm:self-auto shrink-0 pt-1 sm:pt-0">
                  <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                    <Calendar className="w-3 h-3" />
                    {edu.period}
                  </span>
                  {edu.score && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                      {edu.score}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications Ledger */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 pb-2">
            <Award className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Certifications & Professional Credentials
            </h3>
          </div>

          <div className="rounded-2xl border border-zinc-200/90 bg-white divide-y divide-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/40 dark:divide-zinc-800/80 shadow-xs">
            {certificates.map((cert, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-4 sm:p-5 hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30 transition first:rounded-t-2xl last:rounded-b-2xl"
              >
                {/* Title & Issuer */}
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    {cert.title}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {cert.issuer}
                  </p>
                </div>

                {/* Period & Issuer Badge */}
                <div className="flex items-center gap-3 self-start sm:self-auto shrink-0 pt-1 sm:pt-0">
                  <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                    <Calendar className="w-3 h-3" />
                    {cert.period}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                    Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
