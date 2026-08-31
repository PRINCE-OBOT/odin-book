"use client";

import { useState, useEffect, type CSSProperties } from "react";

export default function XHero() {
  const [mouse, setMouse] = useState({ x: 50, y: 50 });

  // Track mouse relative to the full viewport
  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMouse({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Optional: reset to center when mouse leaves the window
  useEffect(() => {
    const handleMouseLeave = () => setMouse({ x: 50, y: 50 });
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    return () =>
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );
  }, []);

  const cssVars = {
    ["--mx" as string]: `${mouse.x}%`,
    ["--my" as string]: `${mouse.y}%`
  } as CSSProperties;

  return (
    <div
      className="relative flex flex-1 h-screen w-full items-center justify-center overflow-hidden"
      style={cssVars}
    >
      {/* Soft ambient background glow (full page) */}
      <div className="pointer-events-none absolute inset-0 opacity-40" />

      {/* Logo container */}
      <div className="relative h-[min(70vw,420px)] w-[min(70vw,420px)]">
        {/* Base dark metallic X */}
        <svg
          viewBox="0 0 1200 1227"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="x-base" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1a1a1f" />
              <stop offset="40%" stopColor="#2a2a32" />
              <stop offset="100%" stopColor="#0f0f12" />
            </linearGradient>
          </defs>
          <path
            d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z"
            fill="url(#x-base)"
          />
        </svg>

        {/* Light / specular layer (now driven by full-page mouse) */}
        <svg
          viewBox="0 0 1200 1227"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
          style={{
            maskImage: `radial-gradient(430px circle at var(--mx) var(--my), black 0%, black 30%, transparent 70%)`,
            WebkitMaskImage: `radial-gradient(430px circle at var(--mx) var(--my), black 0%, black 30%, transparent 70%)`
          }}
        >
          <defs>
            <linearGradient id="x-light" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e8e8f0" />
              <stop offset="30%" stopColor="#c8c8d8" />
              <stop offset="60%" stopColor="#a0a0b8" />
              <stop offset="100%" stopColor="#707088" />
            </linearGradient>
          </defs>
          <path
            d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z"
            stroke="url(#x-light)"
          />
        </svg>

        {/* Soft bloom */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full opacity-60 mix-blend-screen"
          style={{
            background: `radial-gradient(300px circle at var(--mx) var(--my), rgba(220, 220, 255, 0.38), transparent 55%)`,
            filter: "blur(14px)"
          }}
        />
      </div>
    </div>
  );
}
