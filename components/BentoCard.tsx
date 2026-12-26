"use client";

import { useState, type MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioAssets } from "@/lib/portfolio-assets";
import type { BentoCardProps } from "@/lib/portfolio-types";

export function BentoCard({ project, idx, onClick }: BentoCardProps) {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isViewTwo, setIsViewTwo] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const rotateX = ((mouseY / rect.height) - 0.5) * -10;
    const rotateY = ((mouseX / rect.width) - 0.5) * 10;

    setRotation({ x: rotateX, y: rotateY });
  };

  const isBoosty = project.id === 'boosty';
  const isOrganic = project.type === 'organic';

  const radiusClass = "rounded-none";
  const borderClass = isOrganic ? "border border-border/40" : "border border-arch";
  const shadowClass = isOrganic ? "shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)]" : "shadow-none hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.2)]";

  return (
    <motion.div
      layoutId={`card-container-${project.id}`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: idx * 0.1 }}
      className={`${project.span} relative w-full ${isBoosty ? "aspect-[3840/1984]" : "h-auto"}`}
      style={{ perspective: "1500px" }}
    >
      <motion.div
        layoutId={`card-content-${project.id}`}
        onClick={() => onClick(project)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setRotation({ x: 0, y: 0 })}
        animate={{ rotateX: rotation.x, rotateY: rotation.y }}
        whileTap={{ scale: 1.02, zIndex: 50 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className={`w-full h-full overflow-hidden relative group cursor-pointer md:cursor-none bg-surface transition-all duration-500 ease-out ${radiusClass} ${borderClass} ${shadowClass}`}
        style={{ transformStyle: "preserve-3d" }}
        data-cursor="project"
      >
        {isBoosty ? (
          <div className="absolute inset-0 w-full h-full bg-[#fcfcfc] overflow-hidden">

            {/* Stacked Gallery Sliding Container */}
            <motion.div
              animate={{ x: isViewTwo ? "-50%" : "0%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-[200%] h-full flex"
            >
              {/* View 1: Dashboard */}
              <div className="w-1/2 h-full relative border-r border-arch bg-[#f8f9fa] flex items-center justify-center overflow-hidden">
                <picture className="absolute inset-0 opacity-90 group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out flex">
                  <source type="image/webp" srcSet={`${portfolioAssets.boostiPage1.webp1x} 1x, ${portfolioAssets.boostiPage1.webp2x} 2x`} />
                  <img src={portfolioAssets.boostiPage1.fallback} alt="Boosti Dashboard" className="w-full h-full object-cover object-top" loading="lazy" />
                </picture>
              </div>
              {/* View 2: Task Management */}
              <div className="w-1/2 h-full relative bg-[#f1f3f5] flex items-center justify-center overflow-hidden">
                <picture className="absolute inset-0 group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out flex">
                  <source type="image/webp" srcSet={`${portfolioAssets.boostiPage3.webp1x} 1x, ${portfolioAssets.boostiPage3.webp2x} 2x`} />
                  <img src={portfolioAssets.boostiPage3.fallback} alt="Boosti Task Management" className="w-full h-full object-cover object-center" loading="lazy" />
                </picture>
              </div>

            </motion.div>

            {/* Glassmorphism View Toggle Button */}
            <div className="absolute top-8 right-8 z-30 font-sans" style={{ transform: "translateZ(70px)" }} onClick={(e) => { e.stopPropagation(); setIsViewTwo(!isViewTwo); }}>
              <button className="bg-white/70 backdrop-blur-md hover:bg-white text-primary text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full shadow-lg border border-white/40 transition-all flex items-center gap-2">
                <span>{isViewTwo ? '← View Dashboard' : 'View Operations →'}</span>
              </button>
            </div>

            {/* Floating Dynamic Label based on View */}
            <div className="absolute top-8 left-8 z-30" style={{ transform: "translateZ(60px)" }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={isViewTwo ? 'op' : 'strat'}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="bg-black/90 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full shadow-md"
                >
                  {isViewTwo ? 'Operational Logic & Automation' : 'Strategic Business Intelligence'}
                </motion.div>
              </AnimatePresence>
            </div>



            {/* Fading Metrics Overlay (Only on View 1 for clarity) */}
            <div className={`absolute inset-0 flex items-end justify-start opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 p-8 pointer-events-none ${isViewTwo ? 'hidden' : ''}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full" style={{ transform: "translateZ(60px)" }}>
                {[
                  { title: "Strategic Advisory", desc: "Converting complex restaurant data into actionable insights." },
                  { title: "UI/UX Design", desc: "Pixel-perfect dashboard for Hebrew-speaking users." },
                  { title: "AI Orchestration", desc: "Integrating a 'Personal Assistant' into daily workflows." }
                ].map((metric, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i + 0.1 }}
                    key={i}
                    className="bg-white/95 backdrop-blur-xl p-5 border border-white/40 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-none relative" // Sharp corners for technical feel
                  >
                    <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2 border-b border-arch pb-2">{metric.title}</h4>
                    <p className="text-xs text-muted font-medium leading-relaxed">{metric.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        ) : project.id === "regulus" ? (
          <div className="w-full h-full bg-[#f3efe8] flex flex-col overflow-hidden">
            {/* Background Image Container with fixed 19/10 aspect ratio */}
            <div className="relative w-full aspect-[19/10] bg-[#f3efe8] overflow-hidden shrink-0">
              <picture className="absolute inset-0 group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out flex">
                <source type="image/webp" srcSet={`${portfolioAssets.regulus.webp1x} 1x, ${portfolioAssets.regulus.webp2x} 2x`} />
                <img src={portfolioAssets.regulus.fallback} alt="Regulus Interface" className="w-full h-full object-cover object-top" loading="lazy" />
              </picture>
            </div>

            {/* Lower Text Box Container */}
            <div className="w-full shrink-0 bg-surface flex flex-col justify-center border-t border-arch p-8 relative z-20">
              <div className="mb-2 text-[12px] font-bold text-primary uppercase tracking-[0.2em]">{project.tag}</div>
              <h3 className="text-3xl lg:text-4xl font-bold tracking-tighter text-primary uppercase">{project.title}</h3>
            </div>
          </div>
        ) : project.id === "padel" ? (
          <div className="w-full h-full bg-[#f3efe8] flex flex-col overflow-hidden">
            {/* Background Image Container with fixed 19/10 aspect ratio */}
            <div className="relative w-full aspect-[19/10] bg-[#f3efe8] overflow-hidden shrink-0">
              <picture className="absolute inset-0 group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out flex">
                <img src={portfolioAssets.aci} alt={project.title} className="w-full h-full object-cover object-top" loading="lazy" />
              </picture>
            </div>

            {/* Lower Text Box Container */}
            <div className="w-full shrink-0 bg-surface flex flex-col justify-center border-t border-arch p-8 relative z-20">
              <div className="mb-2 text-[12px] font-bold text-primary uppercase tracking-[0.2em]">{project.tag}</div>
              <h3 className="text-3xl lg:text-4xl font-bold tracking-tighter text-primary uppercase">{project.title}</h3>
            </div>
          </div>
        ) : project.id === "alma" ? (
          <div className="w-full h-full bg-[#f3efe8] flex flex-col overflow-hidden">
            <div className="relative w-full aspect-[19/10] bg-[#f3efe8] overflow-hidden shrink-0">
              <picture className="absolute inset-0 group-hover:scale-[1.03] transition-transform duration-[1200ms] ease-out flex">
                <img src={portfolioAssets.alma} alt={project.title} className="w-full h-full object-cover object-top" loading="lazy" />
              </picture>
            </div>
            <div className="w-full shrink-0 bg-surface flex flex-col justify-center border-t border-arch p-8 relative z-20">
              <div className="mb-2 text-[12px] font-bold text-primary uppercase tracking-[0.2em]">{project.tag}</div>
              <h3 className="text-3xl lg:text-4xl font-bold tracking-tighter text-primary uppercase">{project.title}</h3>
            </div>
          </div>
        ) : (
          /* Default Project Placeholder Graphic */
          <div className="absolute inset-0 bg-surface-hover flex items-center justify-center opacity-80 group-hover:scale-[1.03] transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(#111 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
            <svg className="w-16 h-16 text-muted/20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
        )}

        {/* 3D Floating Content Overlay (Hidden on custom interior layouts like Boosty and Regulus) */}
        {!isBoosty && project.id !== 'regulus' && (
          <div
            style={{ transform: "translateZ(50px)" }}
            className={`absolute inset-x-0 bottom-0 p-8 flex flex-col justify-end bg-gradient-to-t from-black/50 via-black/20 to-transparent pointer-events-none rounded-none`}
          >
            <div className="mb-4 self-start bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full shadow-sm border border-white/20">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">{project.tag}</span>
            </div>
            <h3 className="text-3xl lg:text-4xl font-bold tracking-tighter text-white uppercase drop-shadow-md">{project.title}</h3>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};