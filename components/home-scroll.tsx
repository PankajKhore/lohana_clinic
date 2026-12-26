"use client";

import { useEffect, useRef } from "react";
import { HeartPulse, ShieldCheck, Sparkles } from "lucide-react";

export function ScrollReveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add("is-visible");
          observer.unobserve(element);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`scroll-reveal ${className}`}>{children}</div>;
}

export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  function move(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    ref.current?.style.setProperty("--tilt-x", `${y * -8}deg`);
    ref.current?.style.setProperty("--tilt-y", `${x * 8}deg`);
  }
  function reset() {
    ref.current?.style.setProperty("--tilt-x", "0deg");
    ref.current?.style.setProperty("--tilt-y", "0deg");
  }
  return (
    <div ref={ref} className="hero-3d" onMouseMove={move} onMouseLeave={reset}>
      <div className="hero-orb orb-one" />
      <div className="hero-orb orb-two" />
      <div className="hero-orbit orbit-one" />
      <div className="hero-orbit orbit-two" />
      <div className="scene-card">
        <div className="scene-glow" />
        <div className="smile-mark">
          <span className="smile-tooth tooth-left" />
          <span className="smile-tooth tooth-center" />
          <span className="smile-tooth tooth-right" />
        </div>
        <div className="floating-chip chip-care"><ShieldCheck size={18}/><span>Gentle care</span></div>
        <div className="floating-chip chip-rating"><Sparkles size={18}/><span>4.9 rating</span></div>
      </div>
    </div>
  );
}

export function ServiceIcon({ index }: { index: number }) {
  const Icon = [HeartPulse, Sparkles, ShieldCheck][index] ?? ShieldCheck;
  return <Icon size={26} />;
}
