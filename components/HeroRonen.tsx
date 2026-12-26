"use client";

import { motion } from "framer-motion";
import { SystemArchitectureDrift } from "@/components/SystemArchitectureDrift";

export function HeroRonen() {
  return (
    <section id="hero" className="section min-h-[90vh] flex flex-col justify-center pt-10 pb-0">

      {/* Ambient Aura Glows for 2026 Trend Aesthetic */}
      <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[0%] right-[10%] w-[500px] h-[500px] bg-[#39FF14]/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Foreground Architectural Drift */}
      <motion.div className="absolute right-0 top-0 w-full md:w-1/2 h-full z-40 hidden md:block">
        <SystemArchitectureDrift />
      </motion.div>

      {/* Main Content Area - Split Minimalist */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 relative z-10 items-center pointer-events-none">

        {/* Left: Text Content */}
        <div className="lg:col-span-7 xl:col-span-7 pointer-events-auto">
          <motion.div className="pr-0">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center gap-3 px-4 py-2 border border-arch bg-surface/80 backdrop-blur-md mb-8 uppercase"
            >
              <span className="w-2 h-2 bg-primary"></span>
              <span className="text-[10px] font-bold text-primary tracking-widest">Advisory & Executive Practice</span>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.5 }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05, ease: "easeOut" }
                }
              }}
              className="mb-8 relative max-w-4xl group flex items-center"
            >
              {/* Text Content */}
              <div className="relative z-30">
                <h1 className="text-4xl md:text-5xl lg:text-[4rem] font-bold tracking-tighter leading-[1.05] text-primary">
                  {"I'm Ronen. I've spent the last few decades bridging the gap between high-end design and complex code.".split(" ").map((word, i) => (
                    <motion.span 
                      key={i} 
                      className="inline-block"
                      variants={{
                        hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
                        visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
                      }}
                    >
                      {word}&nbsp;
                    </motion.span>
                  ))}
                </h1>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="flex flex-wrap gap-4 font-mono text-sm uppercase tracking-widest relative z-20 mt-12 mb-8"
            >
              <a
                href="#systems"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('systems')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group bg-primary text-surface px-8 py-4 transition-colors hover:bg-muted flex items-center gap-2"
              >
                Initialize Systems <span className="group-hover:translate-x-1 transition-transform">→</span>
              </a>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-primary bg-surface/80 backdrop-blur-md px-8 py-4 border border-arch transition-colors hover:bg-surface-hover hover:border-border"
              >
                Index Catalog
              </a>
            </motion.div>

          </motion.div>
        </div>

      </div>
    </section>
  );
};
