import type { Metadata } from "next";
import { PlaygroundView } from "@/components/playground/PlaygroundView";

export const metadata: Metadata = {
  title: "UI Playground — Nitesh Sahu",
  description:
    "Experimental UI sandbox for prototyping and finalizing components before promoting them to portfolio themes.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PlaygroundPage() {
  return <PlaygroundView />;
}
