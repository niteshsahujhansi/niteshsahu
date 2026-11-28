"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HarnessCubesVisual } from "@/components/common/HarnessCubesVisual";
import { portfolioData } from "@/data/portfolioData";
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react";

export function HarnessCubesExperience() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  return (
    <section className="relative flex-1 w-full min-h-[calc(100vh-4rem)] overflow-hidden bg-gradient-to-b from-[#f4f8fc] via-white to-[#eef5fb] dark:from-[#060913] dark:via-[#090d18] dark:to-[#05070e] transition-colors">
      <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Left Side: Header Copy Layout Mirroring harness.io */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Isometric Pipeline Visual · 18s Lottie SVG</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.08]">
              {portfolioData.personal.name}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
              {portfolioData.personal.summary}
            </p>
          </div>

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setPlaying((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition cursor-pointer"
            >
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Animation</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Play Animation</span>
                </>
              )}
            </button>

            <div className="inline-flex items-center gap-1 rounded-xl border border-zinc-300/80 bg-white/80 p-1 dark:border-zinc-700/80 dark:bg-zinc-900/80">
              {[0.5, 1, 1.5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    speed === s
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300/80 bg-white/80 px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:bg-zinc-800 transition"
            >
              <span>Back to Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Side: Exact Harness Isometric Cube Lottie Animation */}
        <div className="lg:col-span-6">
          <HarnessCubesVisual
            playing={playing}
            speed={speed}
            className="w-full max-w-[620px] mx-auto"
          />
        </div>
      </div>
    </section>
  );
}
