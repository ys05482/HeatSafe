import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Thermometer,
  Droplets,
  TreePine,
  ShieldCheck,
  Siren,
  Sun,
  PauseCircle,
  AlertTriangle,
  Skull,
  Clock,
} from "lucide-react";
import type { HeatAlert } from "../notification_system/useHeatAlert";

// ─── TypeScript Strict Types (FIXES THE COMPILATION ERROR) ────────────────────

type TierKey = "moderate" | "high" | "extreme" | "lethal" | "wbt_danger";

interface TierStyle {
  bg: string;
  border: string;
  text: string;
  badge: string;
  icon: string;
  pulse: boolean;
  main: "thermometer" | "alert-triangle" | "skull";
}

// ─── Smart Icon Picker ────────────────────────────────────────────────────────

function getPrecautionIcon(text: string) {
  const lower = text.toLowerCase();
  if (
    lower.includes("water") ||
    lower.includes("drink") ||
    lower.includes("hydrat") ||
    lower.includes("ors")
  )
    return Droplets;
  if (
    lower.includes("shade") ||
    lower.includes("indoors") ||
    lower.includes("shelter") ||
    lower.includes("ac") ||
    lower.includes("air-condition")
  )
    return TreePine;
  if (
    lower.includes("rest") ||
    lower.includes("break") ||
    lower.includes("stop") ||
    lower.includes("avoid") ||
    lower.includes("do not")
  )
    return PauseCircle;
  if (
    lower.includes("wear") ||
    lower.includes("cloth") ||
    lower.includes("hat") ||
    lower.includes("sunscreen")
  )
    return Sun;
  if (
    lower.includes("emergency") ||
    lower.includes("call") ||
    lower.includes("danger") ||
    lower.includes("death")
  )
    return Siren;
  return ShieldCheck;
}

// ─── Glassmorphism Styles (Strictly Typed) ────────────────────────────────────

const TIER_GLASS: Record<TierKey, TierStyle> = {
  moderate: {
    bg: "bg-amber-500/10",
    border: "border-amber-400/30",
    text: "text-amber-300",
    badge: "bg-amber-500/20 text-amber-200",
    icon: "text-amber-400",
    pulse: false,
    main: "thermometer",
  },
  high: {
    bg: "bg-orange-500/15",
    border: "border-orange-400/30",
    text: "text-orange-300",
    badge: "bg-orange-500/25 text-orange-200",
    icon: "text-orange-400",
    pulse: true,
    main: "thermometer",
  },
  extreme: {
    bg: "bg-red-500/20",
    border: "border-red-400/40",
    text: "text-red-300",
    badge: "bg-red-500/30 text-red-200",
    icon: "text-red-400",
    pulse: true,
    main: "alert-triangle",
  },
  lethal: {
    bg: "bg-red-900/30",
    border: "border-red-500/50",
    text: "text-red-300",
    badge: "bg-red-800/40 text-red-200",
    icon: "text-red-500",
    pulse: true,
    main: "skull",
  },
  wbt_danger: {
    bg: "bg-purple-500/15",
    border: "border-purple-400/30",
    text: "text-purple-300",
    badge: "bg-purple-500/25 text-purple-200",
    icon: "text-purple-400",
    pulse: true,
    main: "alert-triangle",
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function HeatAlertBanner({
  alerts,
  onDismiss,
}: {
  alerts: HeatAlert[];
  onDismiss: (id: string) => void;
}) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const visible = alerts.filter((a) => !dismissed.has(a.id));
  const latest = visible[0];
  if (!latest) return null;

  // Cast tier to TierKey so TypeScript allows us to use it as an index
  const tier = (latest.tier || "moderate") as TierKey;
  const s = TIER_GLASS[tier] || TIER_GLASS.moderate;

  const MainIcon =
    s.main === "skull"
      ? Skull
      : s.main === "alert-triangle"
        ? AlertTriangle
        : Thermometer;

  return (
    <AnimatePresence>
      <motion.div
        key={latest.id}
        initial={{ y: -120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -120, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="absolute top-24 z-50 w-full max-w-xl px-4"
        style={{ left: "50%", transform: "translateX(-50%)" }}
      >
        <div
          className={`rounded-2xl border flex items-start gap-4 p-4 shadow-2xl backdrop-blur-xl ${s.bg} ${s.border}`}
        >
          {/* Icon */}
          <div
            className={`flex-shrink-0 mt-1 ${s.pulse ? "animate-pulse" : ""}`}
          >
            <MainIcon className={`h-6 w-6 ${s.icon}`} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header Badges */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span
                className={`text-xs font-bold uppercase tracking-widest ${s.text}`}
              >
                {latest.tierLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${s.badge}`}
              >
                <Thermometer className="h-3 w-3" />
                {latest.temperature}°C
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${s.badge}`}
              >
                WBT {latest.wbt}°C
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${s.badge}`}
              >
                <Droplets className="h-3 w-3" />
                {latest.humidity}%
              </span>
            </div>

            {/* ACTIONABLE POINTS (No paragraph) */}
            {latest.precautions && latest.precautions.length > 0 && (
              <div className="space-y-2">
                {latest.precautions.slice(0, 4).map((p, i) => {
                  const Icon = getPrecautionIcon(p);
                  return (
                    <div key={i} className="flex items-start gap-2.5">
                      <Icon
                        className={`h-4 w-4 flex-shrink-0 mt-0.5 ${s.icon}`}
                      />
                      <span className="text-sm text-white/90 leading-snug">
                        {p}
                      </span>
                    </div>
                  );
                })}
                {latest.precautions.length > 4 && (
                  <span className="text-xs text-white/50 pl-6">
                    +{latest.precautions.length - 4} more precautions
                  </span>
                )}
              </div>
            )}

            {/* Timestamp */}
            <div className="flex items-center gap-1.5 mt-3 text-[10px] text-white/40">
              <Clock className="h-3 w-3" />
              {timeAgo(latest.timestamp)}
            </div>
          </div>

          {/* Dismiss */}
          <button
            onClick={() => {
              setDismissed((prev) => new Set([...prev, latest.id]));
              onDismiss(latest.id);
            }}
            className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:bg-white/10 hover:text-white/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}
