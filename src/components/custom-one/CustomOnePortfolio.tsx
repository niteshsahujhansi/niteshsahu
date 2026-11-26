"use client";

import React from "react";
import { Navbar } from "@/components/custom-one/Navbar";
import { Hero } from "@/components/custom-one/Hero";
import { Skills } from "@/components/custom-one/Skills";
import { Experience } from "@/components/custom-one/Experience";
import { EngineeringPrinciples } from "@/components/custom-one/EngineeringPrinciples";
import { Projects } from "@/components/custom-one/Projects";
import { TechnicalAssignments } from "@/components/custom-one/TechnicalAssignments";
import { Hackathon } from "@/components/custom-one/Hackathon";
import { OpenSource } from "@/components/custom-one/OpenSource";
import { Credentials } from "@/components/custom-one/Credentials";
import { Footer } from "@/components/custom-one/Footer";

export function CustomOnePortfolio() {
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
