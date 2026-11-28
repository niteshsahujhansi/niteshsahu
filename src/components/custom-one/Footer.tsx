"use client";

import React, { useState } from "react";
import { portfolioData } from "@/data/portfolioData";
import { Mail, Phone, MapPin, Copy, Check, ArrowUpRight, ArrowUp } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/common/Icons";

export function Footer() {
  const { personal } = portfolioData;
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(personal.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="mt-16 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/50 transition-colors">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Contact Section Card */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-10 dark:border-zinc-800 dark:bg-zinc-900/60 shadow-xs space-y-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-zinc-100 dark:border-zinc-800">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Let&apos;s Connect
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Interested in building together?
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
                Open to discuss backend roles, distributed architectures, and AI agent pipelines. Let&apos;s chat.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${personal.email}`}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition shadow-xs"
              >
                <Mail className="w-4 h-4" />
                <span>Send Email</span>
              </a>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
                    <span className="text-zinc-900 dark:text-zinc-100">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-zinc-500" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
            {/* Email */}
            <div className="space-y-1 min-w-0">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium uppercase tracking-wider text-[10px]">
                Email Address
              </span>
              <div className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100 min-w-0">
                <Mail className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                <a href={`mailto:${personal.email}`} className="hover:underline truncate min-w-0">
                  {personal.email}
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium uppercase tracking-wider text-[10px]">
                Direct Contact
              </span>
              <div className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
                <Phone className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                <a href={`tel:${personal.phone}`} className="hover:underline">
                  {personal.phone}
                </a>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium uppercase tracking-wider text-[10px]">
                Location
              </span>
              <div className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                <span>{personal.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <span>© 2026 {personal.name}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Built with Next.js & Tailwind CSS</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-white transition flex items-center gap-1"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-white transition flex items-center gap-1"
            >
              <LinkedinIcon className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </a>
            <a
              href="/nitesh_sahu_resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-white transition flex items-center gap-1"
            >
              <span>Resume PDF</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="p-2 sm:p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800 transition sm:ml-2"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
