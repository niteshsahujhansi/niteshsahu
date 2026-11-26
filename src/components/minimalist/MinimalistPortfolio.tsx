"use client";

import React from "react";
import { Navbar } from "@/components/minimalist/Navbar";
import { Hero } from "@/components/minimalist/Hero";
import { Skills } from "@/components/minimalist/Skills";
import { Experience } from "@/components/minimalist/Experience";
import { EngineeringPrinciples } from "@/components/minimalist/EngineeringPrinciples";
import { Projects } from "@/components/minimalist/Projects";
import { TechnicalAssignments } from "@/components/minimalist/TechnicalAssignments";
import { Hackathon } from "@/components/minimalist/Hackathon";
import { OpenSource } from "@/components/minimalist/OpenSource";
import { Credentials } from "@/components/minimalist/Credentials";
import { Footer } from "@/components/minimalist/Footer";

export function MinimalistPortfolio() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <Hero />
        <Skills />
        <Experience />
        <EngineeringPrinciples />
        <Projects />
        <TechnicalAssignments />
        <Hackathon />
        <OpenSource />
        <Credentials />
      </main>
      <Footer />
    </div>
  );
}
