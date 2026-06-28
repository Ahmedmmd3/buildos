import React, { useState } from "react";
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Fixed left sidebar — w-60 on xl+ */}
      <PublicHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Main scrollable area — offset by sidebar on xl+ */}
      <div className="flex-1 xl:ms-60 min-w-0 flex flex-col">
        {/* Mobile top bar spacer */}
        <div className="h-14 xl:h-0 shrink-0" />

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
      </div>

      <CartDrawer />
    </div>
  );
}
