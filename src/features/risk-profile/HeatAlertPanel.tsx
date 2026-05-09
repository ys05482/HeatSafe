// src/features/risk-profile/HeatAlertPanel.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  AlertTriangle,
  Thermometer,
  RefreshCw,
  Droplets,
  ShieldCheck,
  Skull,
  CheckCheck,
  Flame,
  TreePine,
  PauseCircle,
  Sun,
  Siren,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { HeatAlert } from "../notification_system/useHeatAlert";

// ─── TypeScript Strict Types ──────────────────────────────────────────────────

type TierKey = "moderate" | "high" | "extreme" | "lethal" | "wbt_danger";

interface TierStyle {
  bg: string;
  border: string;
  text: string;
  badge: string;
  icon: string;
  iconBg: string;
  pulse: boolean;
  main: "thermometer" | "alert-triangle" | "skull";
}

// ─── Smart Icon Mapper ────────────────────────────────────────────────────────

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

// ─── Glassmorphism Tier Styles ────────────────────────────────────────────────

const TIER_GLASS: Record<TierKey, TierStyle> = {
  moderate: {
    bg: "bg-amber-500/10",
    border: "border-amber-400/30",
    text: "text-amber-300",
    badge: "bg-amber-500/20 text-amber-200",
    icon: "text-amber-400",
    iconBg: "bg-amber-500/20",
    pulse: false,
    main: "thermometer",
  },
  high: {
    bg: "bg-orange-500/15",
    border: "border-orange-400/30",
    text: "text-orange-300",
    badge: "bg-orange-500/25 text-orange-200",
    icon: "text-orange-400",
    iconBg: "bg-orange-500/25",
    pulse: true,
    main: "thermometer",
  },
  extreme: {
    bg: "bg-red-500/20",
    border: "border-red-400/40",
    text: "text-red-300",
    badge: "bg-red-500/30 text-red-200",
    icon: "text-red-400",
    iconBg: "bg-red-500/30",
    pulse: true,
    main: "alert-triangle",
  },
  lethal: {
    bg: "bg-red-900/30",
    border: "border-red-500/50",
    text: "text-red-300",
    badge: "bg-red-800/40 text-red-200",
    icon: "text-red-500",
    iconBg: "bg-red-800/40",
    pulse: true,
    main: "skull",
  },
  wbt_danger: {
    bg: "bg-purple-500/15",
    border: "border-purple-400/30",
    text: "text-purple-300",
    badge: "bg-purple-500/25 text-purple-200",
    icon: "text-purple-400",
    iconBg: "bg-purple-500/25",
    pulse: true,
    main: "alert-triangle",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function tierIcon(tier: TierKey, className: string) {
  const cfg = TIER_GLASS[tier];
  if (!cfg) return <Thermometer className={className} />;
  if (cfg.main === "skull") return <Skull className={className} />;
  if (cfg.main === "alert-triangle")
    return <AlertTriangle className={className} />;
  return <Thermometer className={className} />;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  alerts: HeatAlert[];
  isNightMode: boolean;
  onClose: () => void;
  onMarkRead?: () => void;
}

export default function HeatAlertPanel({
  alerts,
  isNightMode,
  onClose,
  onMarkRead,
}: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: -8 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        className="
fixed
left-1/2
-top-0
z-[100]
w-[92vw]
max-w-[24rem]
-translate-x-1/2
sm:absolute
sm:right-0
sm:left-auto
sm:translate-x-0
top-20
sm:top-14
max-h-[32rem]
overflow-y-auto
rounded-2xl
shadow-2xl
border
backdrop-blur-2xl
bg-zinc-950/70
border-white/10
"
      >
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b border-white/10 backdrop-blur-xl bg-zinc-950/50">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-400" />
            <span className="text-sm font-semibold text-white">
              Heat Alerts
            </span>
            {unreadCount > 0 && (
              <span className="ml-0.5 text-[10px] font-bold bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onMarkRead && unreadCount > 0 && (
              <button
                onClick={onMarkRead}
                className="h-7 px-2 rounded-lg flex items-center gap-1 border border-white/10 transition-colors text-[10px] font-medium text-cyan-400 hover:bg-white/10"
              >
                <CheckCheck className="h-3 w-3" />
                Read all
              </button>
            )}
            <button
              onClick={onClose}
              className="h-7 w-7 rounded-lg flex items-center justify-center border border-white/10 text-white/50 hover:bg-white/10 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* ── Alert list ─────────────────────────────────────────── */}
        <div className="overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-white/30">
              No active alerts. Conditions are safe.
            </div>
          ) : (
            alerts.map((alert) => {
              // Safely cast tier and provide fallback style
              const tier = (alert.tier || "moderate") as TierKey;
              const s = TIER_GLASS[tier] || TIER_GLASS.moderate;
              const isExpanded = expandedId === alert.id;
              const hasPrecautions =
                alert.precautions && alert.precautions.length > 0;

              return (
                <div
                  key={alert.id}
                  className={`border-b border-white/5 transition-colors ${
                    !alert.read ? "bg-white/5" : ""
                  }`}
                >
                  <div className="flex gap-3 px-3 sm:px-4 py-3">
                    {/* Tier icon */}
                    <div className="mt-0.5 flex-shrink-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${s.iconBg} ${s.pulse ? "animate-pulse" : ""}`}
                      >
                        {tierIcon(tier, `h-3.5 w-3.5 ${s.icon}`)}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Tier label + badges row */}
                      <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${s.badge}`}
                        >
                          {alert.tierLabel}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-white/10 text-white/60">
                          <Thermometer className="h-2.5 w-2.5" />
                          {alert.temperature}°C
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-white/10 text-white/60">
                          WBT {alert.wbt}°C
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-white/10 text-white/60">
                          <Droplets className="h-2.5 w-2.5" />
                          {alert.humidity}%
                        </span>
                      </div>

                      {/* LLM Message (Small & muted) */}
                      <p className="text-xs text-white/60 leading-relaxed">
                        {alert.message}
                      </p>

                      {/* Precautions Toggle Button */}
                      {hasPrecautions && (
                        <button
                          onClick={() =>
                            setExpandedId(isExpanded ? null : alert.id)
                          }
                          className="mt-2 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          <ShieldCheck className="h-3 w-3" />
                          Action Steps
                          {isExpanded ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                      )}

                      {/* Precautions expandable list (Points with Icons) */}
                      <AnimatePresence>
                        {isExpanded && hasPrecautions && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <ul className="mt-2 space-y-2">
                              {alert.precautions.map((p, i) => {
                                const Icon = getPrecautionIcon(p);
                                return (
                                  <li
                                    key={i}
                                    className="
  flex items-start gap-2.5
  text-xs text-white/80 leading-relaxed
  break-words
  min-w-0
  "
                                  >
                                    <Icon
                                      className={`h-3.5 w-3.5 flex-shrink-0 mt-0.5 ${s.icon}`}
                                    />
                                    <span className="flex-1 break-words">
                                      {p}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Timestamp */}
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <Clock className="h-3 w-3 text-white/30" />
                        <span className="text-[10px] text-white/30">
                          {timeAgo(alert.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-t border-white/10 bg-zinc-950/50 backdrop-blur-xl">
          <RefreshCw className="h-3 w-3 text-white/30" />
          <span className="text-[10px] uppercase tracking-wider font-bold text-white/30">
            Checks every 10 min · HeatSafe AI
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
