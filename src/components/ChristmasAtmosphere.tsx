"use client";

import React, { useEffect, useRef } from "react";
import { useLanguage } from "./LanguageContext";

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  drift: number;
  phase: number;
  opacity: number;
}

export function ChristmasAtmosphere() {
  const { snowEnabled } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!snowEnabled) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(72, Math.max(36, Math.floor(width / 24)));
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.85,
      drift: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.22 + Math.random() * 0.5,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let tick = 0;
    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(tick + f.phase) * f.drift * 0.55;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252, 247, 236, ${f.opacity})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [snowEnabled]);

  const bulbs = [
    { cx: 60, cy: 20, color: "#f0c975", cls: "bulb-a" },
    { cx: 155, cy: 27, color: "#df485d", cls: "bulb-b" },
    { cx: 255, cy: 22, color: "#fce8b2", cls: "bulb-c" },
    { cx: 360, cy: 26, color: "#4ac28b", cls: "bulb-a" },
    { cx: 465, cy: 19, color: "#f0c975", cls: "bulb-b" },
    { cx: 570, cy: 27, color: "#df485d", cls: "bulb-c" },
    { cx: 680, cy: 21, color: "#fce8b2", cls: "bulb-a" },
    { cx: 790, cy: 26, color: "#4ac28b", cls: "bulb-b" },
    { cx: 900, cy: 20, color: "#f0c975", cls: "bulb-c" },
    { cx: 1010, cy: 27, color: "#df485d", cls: "bulb-a" },
    { cx: 1120, cy: 21, color: "#fce8b2", cls: "bulb-b" },
    { cx: 1230, cy: 26, color: "#4ac28b", cls: "bulb-c" },
    { cx: 1340, cy: 20, color: "#f0c975", cls: "bulb-a" },
  ];

  return (
    <>
      <div className="fairy-garland" aria-hidden="true">
        <svg viewBox="0 0 1400 46" preserveAspectRatio="none">
          <path
            d="M 0 4 Q 175 34, 350 10 T 700 12 T 1050 10 T 1400 8"
            fill="none"
            stroke="rgba(212, 168, 83, 0.28)"
            strokeWidth="1.5"
          />
          {bulbs.map((b, i) => (
            <g key={i} className={b.cls} style={{ color: b.color }}>
              <rect
                x={b.cx - 2}
                y={b.cy - 7}
                width="4"
                height="5"
                rx="1"
                fill="rgba(180, 145, 75, 0.7)"
              />
              <ellipse cx={b.cx} cy={b.cy} rx="4" ry="6" fill={b.color} />
            </g>
          ))}
        </svg>
      </div>
      {snowEnabled && <canvas ref={canvasRef} className="snow-canvas" aria-hidden="true" />}
    </>
  );
}
