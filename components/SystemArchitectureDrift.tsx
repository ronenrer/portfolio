"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SystemNodeId, SystemNodeInfo } from "@/lib/portfolio-types";

export function SystemArchitectureDrift() {
  const [activeNodeId, setActiveNodeId] = useState<SystemNodeId | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false); // Pauses auto-flow on manual click

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const nodesInfo: Record<SystemNodeId, SystemNodeInfo> = {
    'client': { cx: 200, cy: 150, label: 'Client Interface', desc: 'React frontend delivering tactical state feedback.' },
    'gateway': { cx: 350, cy: 250, label: 'API Gateway', desc: 'Load-balanced entry point managing deterministic request limits.' },
    'engine': { cx: 650, cy: 120, label: 'Logic Engine', desc: 'Core pipeline orchestrating strict business and system bounds.' },
    'db': { cx: 800, cy: 400, label: 'Vector Store', desc: 'High-dimensional data warehouse strictly optimized for instant retrieval.' },
    'worker': { cx: 500, cy: 500, label: 'Async Workers', desc: 'Background processing nodes handling automated task ingestion.' },
    'analytics': { cx: 250, cy: 650, label: 'Analytics Pipeline', desc: 'Real-time structural telemetry and behavioral aggregation.' },
    'cache': { cx: 350, cy: 250, label: 'Edge Cache', desc: 'Low-latency rotational memory buffer for rapid state delivery.' },
    'auth': { cx: 650, cy: 120, label: 'Auth Middleware', desc: 'Security layer dictating strict cryptographic boundaries.' },
    'queue': { cx: 800, cy: 400, label: 'Message Queue', desc: 'Distributed event bus ensuring asynchronous reliability.' },
    'storage': { cx: 500, cy: 500, label: 'Object Storage', desc: 'Immutable block storage for raw asset archiving.' }
  };

  const autoFlowPath: SystemNodeId[] = ["client", "gateway", "engine", "db", "worker", "analytics"];
  const [flowIndex, setFlowIndex] = useState(0);

  // Auto-flow logic
  useEffect(() => {
    if (isInteracting) return;

    const currentTarget = autoFlowPath[flowIndex];

    // Fade out previous tooltip while traveling
    setActiveNodeId(null);

    // Fade in new tooltip precisely when spring animation arrives
    const arriveTimer = setTimeout(() => {
      setActiveNodeId(currentTarget);
    }, 800);

    // Proceed to next node in the cycle
    const timer = setTimeout(() => {
      setFlowIndex((prev) => (prev + 1) % autoFlowPath.length);
    }, 4000);

    return () => {
      clearTimeout(arriveTimer);
      clearTimeout(timer);
    };
  }, [flowIndex, isInteracting]);

  const handleNodeHover = (id: SystemNodeId) => {
    setIsInteracting(true);
    setActiveNodeId(id);

    // If hovered node is part of the flow, advance so when interaction ends it continues to the NEXT node
    const pathIndex = autoFlowPath.indexOf(id);
    if (pathIndex !== -1) {
      setFlowIndex((pathIndex + 1) % autoFlowPath.length);
    }
  };

  const handleNodeLeave = () => {
    setIsInteracting(false);
  };

  const activeNode = activeNodeId ? nodesInfo[activeNodeId] : null;
  const dotTarget = (isInteracting && activeNodeId) ? nodesInfo[activeNodeId] : nodesInfo[autoFlowPath[flowIndex]];

  return (
    <div className="absolute top-1/2 -translate-y-1/2 left-0 w-[120%] lg:w-[140%] aspect-[5/4] opacity-80 pointer-events-auto">
      <motion.svg
        className="w-full h-full origin-center"
        viewBox="0 0 1000 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{
          x: mousePosition.x * -40,
          y: mousePosition.y * -40,
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
      >
        {/* Connection Lines (Blueprints) */}
        <motion.path d="M200 150 L350 250" stroke="#CCCCCC" strokeWidth="1" strokeDasharray="4 4" animate={{ strokeDashoffset: [0, -100] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} />
        <motion.path d="M350 250 L650 120" stroke="#E0E0E0" strokeWidth="0.5" animate={{ strokeOpacity: [0.2, 0.8, 0.2] }} transition={{ duration: 8, repeat: Infinity }} />
        <motion.path d="M650 120 L800 400" stroke="#E0E0E0" strokeWidth="0.5" />
        <motion.path d="M350 250 L500 500" stroke="#CCCCCC" strokeWidth="1.5" />
        <motion.path d="M500 500 L800 400" stroke="#CCCCCC" strokeWidth="1" strokeDasharray="2 2" animate={{ strokeDashoffset: [0, 50] }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} />
        <motion.path d="M250 650 L500 500" stroke="#E0E0E0" strokeWidth="0.5" />
        <motion.path d="M500 500 L750 600" stroke="#CCCCCC" strokeWidth="0.5" />
        <motion.path d="M750 600 L800 400" stroke="#E0E0E0" strokeWidth="0.5" />
        <motion.path d="M200 150 L250 650" stroke="#CCCCCC" strokeWidth="0.5" strokeDasharray="8 8" />

        {/* Interactive Data Nodes (Circles) restoring framer-motion animations inside interactive groups */}
        <g onMouseEnter={() => handleNodeHover('client')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <circle cx="200" cy="150" r="25" fill="transparent" />
          <motion.circle cx="200" cy="150" r="4" fill="#111" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 4, repeat: Infinity }} className={activeNodeId === 'client' ? "scale-[3]" : "group-hover:scale-[2] transition-all origin-center"} style={{ transformOrigin: "200px 150px" }} />
        </g>

        <g onMouseEnter={() => handleNodeHover('gateway')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <circle cx="350" cy="250" r="25" fill="transparent" />
          <motion.circle cx="350" cy="250" r="6" fill="#111" animate={{ opacity: [0.2, 0.8, 0.2] }} transition={{ duration: 5, repeat: Infinity, delay: 1 }} className={activeNodeId === 'gateway' ? "scale-[3]" : "group-hover:scale-[2] transition-all origin-center"} style={{ transformOrigin: "350px 250px" }} />
        </g>

        <g onMouseEnter={() => handleNodeHover('engine')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <circle cx="650" cy="120" r="25" fill="transparent" />
          <motion.circle cx="650" cy="120" r="4" fill="#111" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 3, repeat: Infinity, delay: 2 }} className={activeNodeId === 'engine' ? "scale-[3]" : "group-hover:scale-[2] transition-all origin-center"} style={{ transformOrigin: "650px 120px" }} />
        </g>

        <g onMouseEnter={() => handleNodeHover('db')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <circle cx="800" cy="400" r="30" fill="transparent" />
          <motion.circle cx="800" cy="400" r="8" fill="#111" animate={{ opacity: [0.1, 0.6, 0.1] }} transition={{ duration: 6, repeat: Infinity, delay: 0.5 }} className={activeNodeId === 'db' ? "scale-[2]" : "group-hover:scale-[1.5] transition-all origin-center"} style={{ transformOrigin: "800px 400px" }} />
        </g>

        <g onMouseEnter={() => handleNodeHover('worker')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <circle cx="500" cy="500" r="25" fill="transparent" />
          <circle cx="500" cy="500" r="4" fill="#111" opacity="0.3" className={activeNodeId === 'worker' ? "scale-[3] opacity-100" : "group-hover:scale-[2] transition-all origin-center"} style={{ transformOrigin: "500px 500px" }} />
        </g>

        <g onMouseEnter={() => handleNodeHover('analytics')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <circle cx="250" cy="650" r="25" fill="transparent" />
          <circle cx="250" cy="650" r="5" fill="#111" opacity="0.5" className={activeNodeId === 'analytics' ? "scale-[3] opacity-100" : "group-hover:scale-[2] transition-all origin-center"} style={{ transformOrigin: "250px 650px" }} />
        </g>

        <circle cx="750" cy="600" r="4" fill="#111" opacity="0.4" />

        {/* Interactive Rotating Rectangles */}
        <g onMouseEnter={() => handleNodeHover('cache')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <rect x="310" y="210" width="80" height="80" fill="transparent" />
          <motion.rect x="330" y="230" width="40" height="40" stroke="#111" strokeWidth={activeNodeId === 'cache' ? "1.5" : "0.5"} fill={activeNodeId === 'cache' ? "#111" : "none"}
            animate={{ rotate: 90, x: mousePosition.x * 20, y: mousePosition.y * 20 }}
            transition={{ rotate: { duration: 30, repeat: Infinity, ease: "linear" }, x: { type: "spring", stiffness: 40 }, y: { type: "spring", stiffness: 40 } }}
            className="group-hover:stroke-[2px] transition-all" style={{ originX: "350px", originY: "250px" }} />
        </g>

        <g onMouseEnter={() => handleNodeHover('storage')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <rect x="440" y="460" width="120" height="80" fill="transparent" />
          <rect x="470" y="480" width="60" height="40" stroke="#111" strokeWidth="1" fill={activeNodeId === 'storage' ? "#111" : "#fff"} opacity="0.8" className="group-hover:stroke-[2px] transition-all duration-300" />
        </g>

        <g onMouseEnter={() => handleNodeHover('queue')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <rect x="760" y="360" width="80" height="80" fill="transparent" />
          <rect x="780" y="380" width="40" height="40" rx="20" stroke="#111" strokeWidth="0.5" fill={activeNodeId === 'queue' ? "#111" : "none"} className="group-hover:stroke-[2px] transition-all duration-300" />
        </g>

        <g onMouseEnter={() => handleNodeHover('auth')} onMouseLeave={handleNodeLeave} className="cursor-pointer group">
          <rect x="610" y="80" width="80" height="80" fill="transparent" />
          <motion.rect x="630" y="100" width="40" height="40" stroke="#E0E0E0" strokeWidth="1" fill={activeNodeId === 'auth' ? "#E0E0E0" : "none"}
            animate={{ rotate: -90, x: mousePosition.x * -30, y: mousePosition.y * -30 }}
            transition={{ rotate: { duration: 20, repeat: Infinity, ease: "linear" }, x: { type: "spring", stiffness: 40 }, y: { type: "spring", stiffness: 40 } }}
            className="group-hover:stroke-[2px] transition-all" style={{ originX: "650px", originY: "120px" }} />
        </g>

        {/* Dynamic Data Flowing Dot (Synchronized) */}
        <motion.circle
          r="4"
          fill="#f45151"
          style={{ filter: 'drop-shadow(0 0 6px rgba(57,255,20,0.8))' }}
          animate={{ 
            cx: dotTarget.cx, 
            cy: dotTarget.cy,
            opacity: isInteracting ? 0 : 1
          }}
          transition={{ 
            cx: { type: "spring", stiffness: 30, damping: 15 },
            cy: { type: "spring", stiffness: 30, damping: 15 },
            opacity: { duration: 0.2 }
          }}
          className="pointer-events-none"
        />
      </motion.svg>

      {/* Info Popover overlaid on HTML layer locked to aspect-[5/4] */}
      <AnimatePresence>
        {activeNode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{
              opacity: 1,
              scale: 1,
              x: mousePosition.x * -40,
              y: mousePosition.y * -40
            }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
              default: { type: "spring", stiffness: 50, damping: 20 },
              opacity: { duration: 0.2 }
            }}
            className="absolute z-50 pointer-events-none flex"
            style={{
              left: activeNode.cx >= 400 ? 'calc(50vw - 2rem)' : `${activeNode.cx / 10}%`,
              top: `${activeNode.cy / 8}%`
            }}
          >
            <div className={`bg-[#fafafa] p-6 border border-arch shadow-2xl w-[280px] md:w-[340px] flex flex-col justify-center absolute bottom-0 mb-6 ${
              activeNode.cx >= 400 ? "-translate-x-full" : "-translate-x-1/2"
            }`}>
              <div className="text-[10px] font-bold text-[#121212] opacity-70 uppercase tracking-widest mb-3 border-b border-arch pb-2">
                Node // {activeNodeId?.toUpperCase()}
              </div>
              <h4 className="text-base font-bold text-[#121212] tracking-tight mb-2">
                {activeNode.label}
              </h4>
              <p className="text-xs text-[#121212] opacity-80 font-medium leading-relaxed whitespace-normal break-words">
                {activeNode.desc}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};