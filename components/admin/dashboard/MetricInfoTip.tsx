"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Info } from "lucide-react";

interface MetricInfoTipProps {
  title: string;
  description: string;
  align?: "left" | "right";
}

export default function MetricInfoTip({
  title,
  description,
  align = "right",
}: MetricInfoTipProps) {
  const [open, setOpen] = useState(false);
  const [nudgeX, setNudgeX] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !tipRef.current) {
      setNudgeX(0);
      return;
    }
    const rect = tipRef.current.getBoundingClientRect();
    const margin = 12;
    let delta = 0;
    if (rect.left < margin) {
      delta = margin - rect.left;
    } else if (rect.right > window.innerWidth - margin) {
      delta = window.innerWidth - margin - rect.right;
    }
    setNudgeX(Math.round(delta));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent | TouchEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative inline-flex items-center shrink-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={`About ${title}`}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-text-muted hover:text-tech-slate hover:bg-mist-gray focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-flash-orange transition-colors cursor-pointer"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={tipRef}
          role="tooltip"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          style={nudgeX !== 0 ? { transform: `translateX(${nudgeX}px)` } : undefined}
          className={`absolute top-full mt-2 z-50 w-60 sm:w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border-on-dark bg-tech-slate p-3 text-left text-clean-white shadow-xl animate-in fade-in duration-150 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <p className="font-heading text-xs font-bold text-clean-white">
            {title}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-text-on-dark-muted font-normal">
            {description}
          </p>
        </div>
      )}
    </div>
  );
}
