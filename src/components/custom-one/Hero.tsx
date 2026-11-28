"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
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

const ROLES = ["Backend Engineer", "Python Developer", "AI Engineer"] as const;
const TYPE_DELAY_MS = 75;
const DELETE_DELAY_MS = 40;
const HOLD_FULL_MS = 1600;
const HOLD_EMPTY_MS = 300;

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Hero() {
  const { personal } = portfolioData;
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    const currentRole = ROLES[roleIndex];
    let delay = isDeleting ? DELETE_DELAY_MS : TYPE_DELAY_MS;

    if (!isDeleting && charCount === currentRole.length) {
      delay = HOLD_FULL_MS;
    } else if (isDeleting && charCount === 0) {
      delay = HOLD_EMPTY_MS;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (charCount < currentRole.length) {
          setCharCount((c) => c + 1);
        } else {
          setIsDeleting(true);
        }
      } else {
        if (charCount > 0) {
          setCharCount((c) => c - 1);
        } else {
          setIsDeleting(false);
          setRoleIndex((idx) => (idx + 1) % ROLES.length);
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, isDeleting, prefersReducedMotion, roleIndex]);

  const currentRole = ROLES[roleIndex];
  const typedText = currentRole.slice(0, charCount);
  const isPaused =
    (!isDeleting && charCount === currentRole.length) ||
    (isDeleting && charCount === 0);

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
          <p className="min-h-[1.75rem] sm:min-h-[2rem] text-xl sm:text-2xl font-medium text-zinc-600 dark:text-zinc-300">
            <span className="sr-only">
              Backend Engineer, Python Developer, AI Engineer
            </span>
            {prefersReducedMotion ? (
              <span aria-hidden="true">
                Backend Engineer · Python Developer · AI Engineer
              </span>
            ) : (
              <span aria-hidden="true" className="inline-flex items-center">
                <span>{typedText || "\u200B"}</span>
                <span
                  className={`ml-0.5 inline-block h-[1.1em] w-[2px] bg-zinc-900 dark:bg-zinc-100 ${
                    isPaused ? "ns-caret-blink" : ""
                  }`}
                />
              </span>
            )}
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
