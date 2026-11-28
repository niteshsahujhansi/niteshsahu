"use client";

import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { FolderGit2, ArrowUpRight, Sparkles, Layers } from "lucide-react";
import { GithubIcon, LinkedinIcon, YoutubeIcon } from "@/components/common/Icons";

export function Projects() {
  const { projects } = portfolioData;

  const featuredProjects = projects.filter((p) => p.featured);
  const otherProjects = projects.filter((p) => !p.featured);

  return (
    <section id="projects" className="py-12 sm:py-16 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="space-y-10">
        {/* Section Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <Layers className="w-3.5 h-3.5" />
            <span>Featured Engineering</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Projects & System Architecture
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Selected software platforms showcasing multi-tenant architectures, AI agent orchestration, and end-to-end backend engineering.
          </p>
        </div>

        {/* Flagship Featured Projects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredProjects.map((project) => (
            <div
              key={project.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/40 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition"
            >
              <div>
                {/* Header Tag & Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                    <Sparkles className="w-3 h-3" />
                    Flagship
                  </span>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-mono">
                    Production Architecture
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-100 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition">
                  {project.title}
                </h3>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1 mb-4">
                  {project.subtitle}
                </p>

                {/* Description */}
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Tags & Action Links */}
              <div className="pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
                {/* Tech Stack Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Placeholder action links */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>Code Repository</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
                      <FolderGit2 className="w-3.5 h-3.5" />
                      <span>Repo on Request</span>
                    </span>
                  )}

                  <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:underline"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                      Private Architecture
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Secondary / Other Projects */}
        {otherProjects.length > 0 && (
          <div className="pt-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Other Notable Projects
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {otherProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/30 hover:border-zinc-300 dark:hover:border-zinc-700 transition"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                      {project.title}
                    </h4>
                    <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5 mb-2.5">
                      {project.subtitle}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-zinc-200/60 dark:border-zinc-800/60 space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-white text-zinc-600 border border-zinc-200/70 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Action Links: GitHub • YouTube • LinkedIn */}
                    <div className="pt-2.5 border-t border-zinc-200/50 dark:border-zinc-800/50 flex flex-wrap items-center gap-2 text-[11px]">
                      {/* GitHub */}
                      {project.githubUrl && project.githubUrl.startsWith("http") ? (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white transition"
                          title="View GitHub Repository"
                        >
                          <GithubIcon className="w-3.5 h-3.5" />
                          <span>GitHub</span>
                          <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                        </a>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-zinc-400/70 dark:text-zinc-600 cursor-default select-none"
                          title="GitHub Repository (Coming Soon)"
                        >
                          <GithubIcon className="w-3.5 h-3.5 opacity-40" />
                          <span>GitHub</span>
                        </span>
                      )}

                      <span className="text-zinc-300 dark:text-zinc-700 select-none">•</span>

                      {/* YouTube */}
                      {project.youtubeUrl && project.youtubeUrl.startsWith("http") ? (
                        <a
                          href={project.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white transition"
                          title="Watch YouTube Walkthrough"
                        >
                          <YoutubeIcon className="w-3.5 h-3.5" />
                          <span>YouTube</span>
                          <ArrowUpRight className="w-2.5 h-2.5 text-zinc-400" />
                        </a>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-zinc-400/70 dark:text-zinc-600 cursor-default select-none"
                          title="YouTube Walkthrough (Coming Soon)"
                        >
                          <YoutubeIcon className="w-3.5 h-3.5 opacity-40" />
                          <span>YouTube</span>
                        </span>
                      )}

                      <span className="text-zinc-300 dark:text-zinc-700 select-none">•</span>

                      {/* LinkedIn */}
                      {project.linkedinUrl && project.linkedinUrl.startsWith("http") ? (
                        <a
                          href={project.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white transition"
                          title="View LinkedIn Post"
                        >
                          <LinkedinIcon className="w-3.5 h-3.5" />
                          <span>LinkedIn</span>
                          <ArrowUpRight className="w-2.5 h-2.5 text-zinc-400" />
                        </a>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-zinc-400/70 dark:text-zinc-600 cursor-default select-none"
                          title="LinkedIn Post (Coming Soon)"
                        >
                          <LinkedinIcon className="w-3.5 h-3.5 opacity-40" />
                          <span>LinkedIn</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
