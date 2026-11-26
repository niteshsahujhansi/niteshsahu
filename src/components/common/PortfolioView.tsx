"use client";

import React from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { SettingsModal } from "@/components/common/SettingsModal";
import { MinimalistPortfolio } from "@/components/minimalist/MinimalistPortfolio";
import { CustomOnePortfolio } from "@/components/custom-one/CustomOnePortfolio";

export function PortfolioView() {
  const { design } = usePortfolio();

  return (
    <>
      <SettingsModal />
      {design === "custom-one" ? <CustomOnePortfolio /> : <MinimalistPortfolio />}
    </>
  );
}
