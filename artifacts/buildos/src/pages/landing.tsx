import React from "react";
import { PublicHeader } from "@/components/landing/PublicHeader";
import { Hero } from "@/components/landing/Hero";
import { ServicesSection } from "@/components/landing/ServicesSection";
import { StorePreviewSection } from "@/components/landing/StorePreviewSection";
import { VisualizerSection } from "@/components/landing/VisualizerSection";
import { ProjectsShowcaseSection } from "@/components/landing/ProjectsShowcaseSection";
import { SuppliersSection } from "@/components/landing/SuppliersSection";
import { CalculatorSection } from "@/components/landing/CalculatorSection";
import { AssistantSection } from "@/components/landing/AssistantSection";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { CartDrawer } from "@/components/landing/CartDrawer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <Hero />
        <ServicesSection />
        <StorePreviewSection />
        <VisualizerSection />
        <ProjectsShowcaseSection />
        <SuppliersSection />
        <CalculatorSection />
        <AssistantSection />
      </main>
      <PublicFooter />
      <CartDrawer />
    </div>
  );
}
