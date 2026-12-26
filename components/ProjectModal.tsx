"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioAssets } from "@/lib/portfolio-assets";
import type { ProjectModalProps } from "@/lib/portfolio-types";

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (project) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; }
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 bg-[#F9F9F9]/80 backdrop-blur-[10px] pointer-events-auto"
            onClick={onClose}
          />

          {/* Expanded Modal Content bound by layoutId */}
          <motion.div
            layoutId={`card-container-${project.id}`}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="w-full max-w-5xl h-[80vh] relative z-[110] pointer-events-auto shadow-2xl overflow-hidden flex flex-col md:flex-row mx-4"
          >
            <motion.div
              layoutId={`card-content-${project.id}`}
              className="w-full h-full bg-surface border-arch flex flex-col md:flex-row overflow-hidden absolute inset-0 rounded-xl border" // Added border/rounded for modal look
            >
              {/* Left Side: Mock Image Area mirroring the original card feel */}
              <div className="md:w-1/2 h-1/2 md:h-full bg-[#f3efe8] relative overflow-hidden flex-shrink-0">
                {project.id === "boosty" ? (
                  <img src={portfolioAssets.boostiPage1.fallback} alt={project.title} className="w-full h-full object-cover" />
                ) : project.id === "regulus" ? (
                  <img src={portfolioAssets.regulus.fallback} alt={project.title} className="w-full h-full object-cover object-top" />
                ) : project.id === "padel" ? (
                  <img src={portfolioAssets.aci} alt={project.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-surface-hover flex items-center justify-center">
                    <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(#111 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                  </div>
                )}
              </div>

              {/* Right Side: High-end Typography Content Area */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="md:w-1/2 p-8 lg:p-12 flex flex-col bg-surface overflow-y-auto"
              >
                <div className="flex justify-between items-start mb-8">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{project.tag}</span>
                  <button
                    onClick={onClose}
                    className="w-10 h-10 -mt-2 -mr-2 flex items-center justify-center text-muted hover:text-primary transition-colors group cursor-pointer border border-transparent hover:border-arch rounded-full bg-surface"
                    aria-label="Close modal"
                  >
                    <span className="text-xl leading-none font-light group-hover:rotate-90 transition-transform duration-300">✕</span>
                  </button>
                </div>

                <h2 className="text-4xl lg:text-5xl font-bold tracking-tighter text-primary uppercase mb-12">{project.title}</h2>

                <div className="space-y-10 flex-1">
                  <div className="border-t border-arch pt-6">
                    <h3 className="text-xs font-bold text-primary tracking-widest uppercase mb-4">Strategic Advisory</h3>
                    <p className="text-muted leading-relaxed font-medium md:text-lg">
                      Comprehensive analysis and architectural blueprints focusing on modular scale.
                      Ensuring absolute data fidelity and flow orchestration before a single line of code is committed.
                    </p>
                  </div>
                  <div className="border-t border-arch pt-6">
                    <h3 className="text-xs font-bold text-primary tracking-widest uppercase mb-4">Technical Execution</h3>
                    <p className="text-muted leading-relaxed font-medium md:text-lg">
                      Implemented utilizing rigorous grid systems and strict typographic scales.
                      Animations are driven by physical spring models providing immediate, tactile feedback.
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};