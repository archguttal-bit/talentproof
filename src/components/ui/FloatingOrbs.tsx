"use client";

import { useEffect, useRef } from "react";

interface Orb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  opacity: number;
}

export default function FloatingOrbs() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<Orb[]>([]);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = [
      "rgba(59, 130, 246, ALPHA)",
      "rgba(96, 165, 250, ALPHA)",
      "rgba(34, 211, 238, ALPHA)",
      "rgba(59, 130, 246, ALPHA)",
    ];

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = 5;
      const orbs: Orb[] = [];
      for (let i = 0; i < count; i++) {
        orbs.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          radius: 120 + Math.random() * 180,
          color: colors[i % colors.length],
          opacity: 0.06 + Math.random() * 0.06,
        });
      }
      orbsRef.current = orbs;
    };

    init();
    window.addEventListener("resize", init);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const o of orbsRef.current) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < -o.radius || o.x > canvas.width + o.radius) o.vx *= -1;
        if (o.y < -o.radius || o.y > canvas.height + o.radius) o.vy *= -1;

        const gradient = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.radius);
        const c = o.color.replace("ALPHA", String(o.opacity));
        gradient.addColorStop(0, c);
        gradient.addColorStop(0.5, c);
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(o.x - o.radius, o.y - o.radius, o.radius * 2, o.radius * 2);

        for (const other of orbsRef.current) {
          if (other === o) continue;
          const dx = o.x - other.x;
          const dy = o.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 350) {
            const alpha = 0.02 * (1 - dist / 350);
            ctx.beginPath();
            ctx.moveTo(o.x, o.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      frameRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", init);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}
