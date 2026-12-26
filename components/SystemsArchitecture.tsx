"use client";

import { ArchitectPanel } from "@/components/ArchitectPanel";

export function SystemsArchitecture() {
  const capabilities = [
    { title: "Deterministic Logic", desc: "Building absolutely reliable state-machines and architectural patterns.", num: "01" },
    { title: "Flow Orchestration", desc: "Automating zero-touch pipelines converting raw inputs into structured outputs.", num: "02" },
    { title: "System Integrity", desc: "Deeply context-aware validation frameworks ensuring absolute data fidelity.", num: "03" }
  ];

  return (
    <section id="systems" className="section py-32">
      <div className="mb-20 grid grid-cols-4 md:grid-cols-12 gap-6 lg:gap-10">
        <div className="col-span-4 md:col-span-12">
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-[#f45151]/70 inline-block">Systems Architecture</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 border-t border-arch">
        {capabilities.map((cap, idx) => (
          <ArchitectPanel key={idx} delay={idx * 0.1} className="py-12 border-b-0 border-x-0 border-arch grid grid-cols-4 md:grid-cols-12 gap-6 lg:gap-10 items-start group hover:-translate-y-0 hover:bg-surface-hover">
            <div className="col-span-1 font-mono text-xs text-muted">/{cap.num}</div>
            <div className="col-span-3 md:col-span-4">
              <h3 className="text-xl md:text-2xl font-bold text-primary tracking-tight">{cap.title}</h3>
            </div>
            <div className="col-span-4 md:col-span-7">
              <p className="text-muted leading-relaxed font-medium md:text-lg">
                {cap.desc}
              </p>
            </div>
          </ArchitectPanel>
        ))}
      </div>
    </section>
  );
}