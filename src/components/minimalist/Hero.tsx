"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import {
  Mail,
  FileText,
  ArrowRight,
  Brain,
  Cpu,
  Boxes,
  ShieldCheck,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/common/Icons";

export function Hero() {
  const { personal } = portfolioData;

  const metrics = [
    {
      value: "~3 YOE",
      label: "Backend & Cloud",
      subtext: "FastAPI, Python & AWS",
      icon: Cpu,
    },
    {
      value: "RAG & Agents",
      label: "AI Orchestration",
      subtext: "LangChain, Vector DBs & Tools",
      icon: Brain,
    },
    {
      value: "5+ Projects",
      label: "Production Systems",
      subtext: "APIs, Microservices & Pipelines",
      icon: Boxes,
    },
    {
      value: "PwC",
      label: "Enterprise Client",
      subtext: "Delivered via Mobifly",
      icon: ShieldCheck,
    },
  ];

  return (
    <section id="about" className="pt-8 pb-16 sm:pt-12 sm:pb-20">
      <div className="space-y-8">
        {/* Name & Title */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {personal.name}
          </h1>
          <p className="flex flex-col gap-0.5 sm:block text-lg sm:text-2xl font-medium text-zinc-600 dark:text-zinc-300">
            <span>Backend Engineer</span>
            <span
              className="hidden sm:inline-block mx-3 h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600 align-middle -translate-y-[2px] select-none"
              aria-hidden="true"
            />
            <span>Python Developer</span>
            <span
              className="hidden sm:inline-block mx-3 h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600 align-middle -translate-y-[2px] select-none"
              aria-hidden="true"
            />
            <span>AI Engineer</span>
          </p>
        </div>

        {/* Bio Summary */}
        <p className="max-w-3xl text-base sm:text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 font-normal">
          {personal.summary}
        </p>

        {/* CTA Buttons & Social Links */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="#contact"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition shadow-xs"
          >
            <Mail className="w-4 h-4" />
            <span>Get in Touch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>

          <a
            href="/nitesh_sahu_resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <FileText className="w-4 h-4" />
            <span>View Resume</span>
          </a>

          <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 hidden sm:block" />

          {/* GitHub */}
          <a
            href={personal.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Profile"
            className="inline-flex items-center justify-center h-10 w-10 rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white transition"
          >
            <GithubIcon className="w-4 h-4" />
          </a>

          {/* LinkedIn */}
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn Profile"
            className="inline-flex items-center justify-center h-10 w-10 rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white transition"
          >
            <LinkedinIcon className="w-4 h-4" />
          </a>
        </div>

        {/* Metrics Highlights Row */}
        <div className="pt-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {metrics.map((metric, idx) => {
              const Icon = metric.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200/90 bg-white p-3.5 sm:p-5 dark:border-zinc-800/90 dark:bg-zinc-900/40 transition hover:border-zinc-300 dark:hover:border-zinc-700 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-base sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-100 min-w-0">
                      {metric.value}
                    </span>
                    <Icon className="w-4 h-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                  </div>
                  <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {metric.label}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                    {metric.subtext}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
