// src/features/risk-profile/HeatSafeChatPage.tsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Bot,
  User,
  Loader2,
  BookOpen,
  Sun,
  Moon,
  ArrowLeft,
  Lightbulb,
  Bell,
  AlertTriangle,
  Thermometer,
  RefreshCw,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SourceRef {
  source_tag: string;
  page: string | number;
  preview: string;
}

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  sources?: SourceRef[];
}

interface HeatAlert {
  id: string;
  message: string;
  wbt: number;
  timestamp: Date;
  read: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

// ─── useHeatAlert Hook ────────────────────────────────────────────────────────

function useHeatAlert(lat: number, lon: number) {
  const [alerts, setAlerts] = useState<HeatAlert[]>([]);

  const checkAlert = useCallback(async () => {
    try {
      const response = await fetch(
        `http://localhost:8002/check-alert?lat=${lat}&lon=${lon}`,
      );
      const data = await response.json();

      if (data.alert_active) {
        setAlerts((prev) => [
          {
            id: Date.now().toString(),
            message: data.message,
            wbt: data.wbt,
            timestamp: new Date(),
            read: false,
          },
          ...prev.slice(0, 9),
        ]);
      }
    } catch (error) {
      console.error("Failed to check heat alert", error);
    }
  }, [lat, lon]);

  useEffect(() => {
    checkAlert();
    const interval = setInterval(checkAlert, 600_000);
    return () => clearInterval(interval);
  }, [checkAlert]);

  const markAllRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const unreadCount = alerts.filter((a) => !a.read).length;

  return { alerts, unreadCount, markAllRead };
}

// ─── HeatAlertBanner Component ────────────────────────────────────────────────

function HeatAlertBanner({
  alerts,
  isNightMode,
}: {
  alerts: HeatAlert[];
  isNightMode: boolean;
}) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visible = alerts.filter((a) => !dismissed.has(a.id));
  const latest = visible[0];

  if (!latest) return null;

  const isCritical = latest.wbt >= 32;

  return (
    <AnimatePresence>
      <motion.div
        key={latest.id}
        initial={{ y: -120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -120, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="absolute top-24 z-50 w-full max-w-2xl px-4"
        style={{ left: "50%", transform: "translateX(-50%)" }}
      >
        <div
          className={`rounded-2xl border flex items-start gap-4 p-4 shadow-2xl ${
            isCritical
              ? "bg-red-900 border-red-500"
              : "bg-amber-900 border-amber-500"
          }`}
        >
          {/* Pulsing icon */}
          <div
            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-0.5 ${
              isCritical ? "bg-red-700 animate-pulse" : "bg-amber-700"
            }`}
          >
            {isCritical ? (
              <AlertTriangle className="h-5 w-5 text-red-100" />
            ) : (
              <Thermometer className="h-5 w-5 text-amber-100" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className={`text-xs font-bold uppercase tracking-widest ${
                  isCritical ? "text-red-200" : "text-amber-200"
                }`}
              >
                {isCritical ? "Critical heat alert" : "Heat warning"}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                  isCritical
                    ? "bg-red-700/70 text-red-100"
                    : "bg-amber-700/70 text-amber-100"
                }`}
              >
                <Thermometer className="h-3 w-3" />
                WBT {latest.wbt}°C
              </span>
            </div>
            <p
              className={`text-sm leading-relaxed ${
                isCritical ? "text-red-100" : "text-amber-100"
              }`}
            >
              {latest.message}
            </p>
            <span
              className={`text-xs mt-1 block ${
                isCritical ? "text-red-400" : "text-amber-400"
              }`}
            >
              {timeAgo(latest.timestamp)}
            </span>
          </div>

          {/* Dismiss */}
          <button
            onClick={() =>
              setDismissed((prev) => new Set([...prev, latest.id]))
            }
            className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              isCritical
                ? "text-red-300 hover:bg-red-700/60"
                : "text-amber-300 hover:bg-amber-700/60"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── HeatAlertPanel Component ─────────────────────────────────────────────────

function HeatAlertPanel({
  alerts,
  isNightMode,
  onClose,
}: {
  alerts: HeatAlert[];
  isNightMode: boolean;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: -8 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className={`absolute right-0 top-14 z-50 w-80 rounded-2xl shadow-2xl overflow-hidden border ${
        isNightMode
          ? "bg-[#09152B]/95 border-[#1C436D] backdrop-blur-2xl"
          : "bg-white/90 border-white/60 backdrop-blur-2xl"
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 py-3 border-b ${
          isNightMode ? "border-[#1C436D]" : "border-sky-100"
        }`}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle
            className={`h-4 w-4 ${isNightMode ? "text-red-400" : "text-red-500"}`}
          />
          <span
            className={`text-sm font-semibold ${isNightMode ? "text-cyan-100" : "text-sky-950"}`}
          >
            Heat alerts
          </span>
        </div>
        <button
          onClick={onClose}
          className={`h-7 w-7 rounded-lg flex items-center justify-center border transition-colors ${
            isNightMode
              ? "border-[#1C436D] text-cyan-400 hover:bg-[#1C436D]/50"
              : "border-sky-200 text-sky-600 hover:bg-sky-50"
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Alert list */}
      <div className="max-h-72 overflow-y-auto">
        {alerts.length === 0 ? (
          <div
            className={`px-4 py-8 text-center text-sm ${
              isNightMode ? "text-cyan-700" : "text-sky-400"
            }`}
          >
            No active alerts. Conditions are safe.
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex gap-3 px-4 py-3 border-b last:border-b-0 ${
                isNightMode ? "border-[#1C436D]/50" : "border-sky-50"
              }`}
            >
              {/* Severity dot */}
              <div className="mt-1.5 flex-shrink-0">
                <span
                  className={`block w-2 h-2 rounded-full ${
                    alert.wbt >= 32
                      ? "bg-red-500"
                      : alert.wbt >= 28
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                />
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm leading-snug ${
                    isNightMode ? "text-cyan-100" : "text-sky-950"
                  }`}
                >
                  {alert.message}
                </p>

                {/* WBT pill + timestamp */}
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      alert.wbt >= 32
                        ? isNightMode
                          ? "bg-red-900/60 text-red-300"
                          : "bg-red-50 text-red-700"
                        : isNightMode
                          ? "bg-amber-900/50 text-amber-300"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <Thermometer className="h-3 w-3" />
                    WBT {alert.wbt}°C
                  </span>
                  <span
                    className={`text-[11px] ${
                      isNightMode ? "text-cyan-700" : "text-sky-400"
                    }`}
                  >
                    {timeAgo(alert.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div
        className={`flex items-center gap-1.5 px-4 py-2.5 border-t ${
          isNightMode
            ? "border-[#1C436D] bg-[#0B1D3A]/60"
            : "border-sky-100 bg-sky-50/60"
        }`}
      >
        <RefreshCw
          className={`h-3 w-3 ${isNightMode ? "text-cyan-700" : "text-sky-400"}`}
        />
        <span
          className={`text-[10px] uppercase tracking-wider font-bold ${
            isNightMode ? "text-cyan-800" : "text-sky-400"
          }`}
        >
          Checks every 10 min · HeatSafe AI
        </span>
      </div>
    </motion.div>
  );
}

// ─── Cloud Component ──────────────────────────────────────────────────────────

const CrispCloud = ({ speed, delay, scale, y, opacity, isNightMode }: any) => {
  const gradient = isNightMode
    ? "bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950"
    : "bg-gradient-to-b from-white via-slate-50 to-slate-200";

  return (
    <motion.div
      initial={{ x: "-20vw" }}
      animate={{ x: "120vw" }}
      transition={{
        duration: speed,
        repeat: Infinity,
        ease: "linear",
        delay: delay,
      }}
      className={`absolute pointer-events-none ${isNightMode ? "drop-shadow-2xl" : "drop-shadow-xl"}`}
      style={{ top: y, scale: scale, opacity: opacity }}
    >
      <div className="relative w-64 h-24">
        <div
          className={`absolute top-8 left-0 w-24 h-24 ${gradient} rounded-full`}
        />
        <div
          className={`absolute top-0 left-12 w-32 h-32 ${gradient} rounded-full`}
        />
        <div
          className={`absolute top-4 left-32 w-28 h-28 ${gradient} rounded-full`}
        />
        <div
          className={`absolute top-10 left-48 w-20 h-20 ${gradient} rounded-full`}
        />
        <div
          className={`absolute top-12 left-8 w-48 h-16 ${gradient} rounded-full`}
        />
      </div>
    </motion.div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HeatSafeChatPage({ onBack }: { onBack?: () => void }) {
  const [isNightMode, setIsNightMode] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const dayVideoRef = useRef<HTMLVideoElement>(null);
  const alertPanelRef = useRef<HTMLDivElement>(null);

  const { alerts, unreadCount, markAllRead } = useHeatAlert(28.6139, 77.209);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Slow down day video
  useEffect(() => {
    if (dayVideoRef.current) {
      dayVideoRef.current.playbackRate = 0.5;
    }
  }, []);

  // Close alert panel when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        alertPanelRef.current &&
        !alertPanelRef.current.contains(e.target as Node)
      ) {
        setShowAlerts(false);
      }
    }
    if (showAlerts) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showAlerts]);

  const handleAlertToggle = () => {
    const next = !showAlerts;
    setShowAlerts(next);
    if (next) markAllRead();
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: text.trim(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8002/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage.text, language: "en" }),
      });

      if (!response.ok) throw new Error("API Error");
      const data = await response.json();

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "ai",
          text: "⚠️ Communication array offline. Please ensure the RAG API is running on port 8002.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const hasMessages = messages.length > 0;

  return (
    <div
      className={`relative h-screen w-full overflow-hidden transition-colors duration-1000 ${
        isNightMode ? "bg-[#09152b] text-zinc-100" : "bg-sky-100 text-sky-950"
      }`}
    >
      {/* ── Heat Alert Banner ── */}
      <HeatAlertBanner alerts={alerts} isNightMode={isNightMode} />

      {/* ── Background videos ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-zinc-950">
        <motion.video
          autoPlay
          loop
          muted
          playsInline
          animate={{ opacity: isNightMode ? 1 : 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-cover"
          src="/videos/night.mp4"
        />
        <motion.video
          ref={dayVideoRef}
          autoPlay
          loop
          muted
          playsInline
          animate={{ opacity: isNightMode ? 0 : 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-cover"
          src="/videos/day.mp4"
        />
        <motion.div
          animate={{
            backgroundColor: isNightMode
              ? "rgba(11, 29, 58, 0.6)"
              : "rgba(255, 255, 255, 0.1)",
          }}
          className="absolute inset-0 transition-colors duration-1000"
        />
      </div>

      {/* ── Top nav ── */}
      <div className="relative z-20 flex justify-between items-center p-6 max-w-5xl mx-auto">
        {/* Back button */}
        <button
          onClick={onBack}
          className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-xl transition-all border ${
            isNightMode
              ? "bg-zinc-800/50 hover:bg-zinc-700/50 text-zinc-300 border-zinc-700"
              : "bg-white/30 hover:bg-white/50 text-sky-900 border-white/50 shadow-lg"
          }`}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Map
        </button>

        {/* Right-side controls */}
        <div className="flex items-center gap-3">
          {/* ── Bell button + panel ── */}
          <div className="relative static sm:relative" ref={alertPanelRef}>
            <button
              onClick={handleAlertToggle}
              aria-label={`Alerts${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
              className={`relative p-3 rounded-full backdrop-blur-xl transition-all border ${
                isNightMode
                  ? "bg-[#0F2646]/80 hover:bg-[#163863]/80 text-cyan-200 border-[#1C436D] shadow-lg"
                  : "bg-white/30 hover:bg-white/50 text-sky-900 border-white/50 shadow-lg"
              }`}
            >
              <Bell className="h-5 w-5" />

              {/* Unread badge */}
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1
                      rounded-full bg-red-500 border-2 border-white
                      text-white text-[10px] font-bold
                      flex items-center justify-center"
                    style={{
                      animation: "heatsafe-pulse 2s ease-in-out infinite",
                    }}
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Alert popup */}
            <AnimatePresence>
              {showAlerts && (
                <HeatAlertPanel
                  alerts={alerts}
                  isNightMode={isNightMode}
                  onClose={() => setShowAlerts(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Day / Night toggle */}
          <button
            onClick={() => setIsNightMode(!isNightMode)}
            className={`p-3 rounded-full backdrop-blur-xl transition-all border ${
              isNightMode
                ? "bg-[#0F2646]/80 hover:bg-[#163863]/80 text-cyan-200 border-[#1C436D] shadow-lg"
                : "bg-white/30 hover:bg-white/50 text-amber-600 border-white/50 shadow-lg"
            }`}
          >
            {isNightMode ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Pulse keyframe injected once */}
      <style>{`
        @keyframes heatsafe-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
          50%       { box-shadow: 0 0 0 5px rgba(239, 68, 68, 0); }
        }
      `}</style>

      {/* ── Main content area ── */}
      <div className="relative z-10 flex flex-col h-[calc(100vh-100px)] max-w-4xl mx-auto px-4">
        <motion.div
          layout
          initial={{ opacity: 0, y: 50 }}
          animate={{
            opacity: 1,
            y: hasMessages ? 0 : "20vh",
            scale: hasMessages ? 0.9 : 1,
          }}
          transition={{ duration: 0.6, type: "spring", bounce: 0.2 }}
          className={`text-center ${hasMessages ? "mb-4" : "mb-8"}`}
        >
          <h1
            className={`text-4xl md:text-6xl font-black tracking-tight mb-4 drop-shadow-md ${
              isNightMode
                ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-100 to-cyan-400"
                : "text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
            }`}
          >
            HeatSafe Intelligence
          </h1>

          {!hasMessages && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center"
            >
              <p
                className={`text-lg md:text-xl font-medium drop-shadow-sm mb-8 ${
                  isNightMode ? "text-cyan-100/70" : "text-white/90"
                }`}
              >
                What safety guidelines can I help you find today?
              </p>

              <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
                {SUGGESTIONS.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => sendMessage(suggestion)}
                    disabled={isLoading}
                    className={`text-sm px-4 py-2.5 rounded-full backdrop-blur-md transition-all flex items-center gap-2 border shadow-lg ${
                      isNightMode
                        ? "bg-[#0F2646]/80 text-cyan-100 border-[#1C436D] hover:bg-[#163863]"
                        : "bg-white/60 text-sky-900 border-white/50 hover:bg-white/80"
                    } disabled:opacity-50 hover:scale-105 active:scale-95`}
                  >
                    <Lightbulb
                      className={`h-3.5 w-3.5 ${
                        isNightMode ? "text-cyan-400" : "text-amber-500"
                      }`}
                    />
                    {suggestion}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* ── Scrollable messages ── */}
        <AnimatePresence>
          {hasMessages && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 overflow-y-auto custom-scrollbar px-2 md:px-8 space-y-6 pb-24"
            >
              {messages.map((msg) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id}
                  className={`flex gap-4 max-w-3xl ${
                    msg.role === "user"
                      ? "ml-auto justify-end"
                      : "mr-auto justify-start"
                  }`}
                >
                  {msg.role === "ai" && (
                    <div
                      className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center border mt-1 shadow-lg ${
                        isNightMode
                          ? "bg-[#0F2646] border-[#1C436D]"
                          : "bg-white/80 border-white"
                      }`}
                    >
                      <Bot
                        className={`h-4 w-4 ${
                          isNightMode ? "text-cyan-400" : "text-emerald-600"
                        }`}
                      />
                    </div>
                  )}

                  <div
                    className={`rounded-3xl p-5 text-sm md:text-base leading-relaxed shadow-xl backdrop-blur-2xl ${
                      msg.role === "user"
                        ? isNightMode
                          ? "bg-cyan-900/90 text-cyan-50 rounded-tr-sm border border-cyan-700/50"
                          : "bg-white/90 text-sky-950 rounded-tr-sm border border-white/50"
                        : isNightMode
                          ? "bg-[#09152B]/90 border border-[#163863] text-cyan-100 rounded-tl-sm"
                          : "bg-white/60 border border-white/40 text-sky-950 rounded-tl-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap font-medium">
                      {msg.text}
                    </p>

                    {msg.sources && msg.sources.length > 0 && (
                      <div
                        className={`mt-4 pt-4 border-t space-y-2 ${
                          isNightMode ? "border-[#1C436D]" : "border-sky-900/10"
                        }`}
                      >
                        <p
                          className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${
                            isNightMode ? "text-cyan-600" : "text-sky-900/50"
                          }`}
                        >
                          <BookOpen className="h-3 w-3" /> Source Documents
                        </p>
                        <ul className="space-y-1">
                          {msg.sources.map((src, i) => (
                            <li
                              key={i}
                              className={`text-xs flex items-center gap-2 ${
                                isNightMode
                                  ? "text-cyan-400"
                                  : "text-sky-900/70"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isNightMode ? "bg-cyan-500" : "bg-emerald-500"
                                }`}
                              />
                              {src.source_tag}{" "}
                              <span className="opacity-50">
                                (Pg. {src.page})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div
                      className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center mt-1 shadow-lg ${
                        isNightMode
                          ? "bg-[#163863] border border-[#1C436D]"
                          : "bg-white/80 border border-white"
                      }`}
                    >
                      <User
                        className={`h-4 w-4 ${
                          isNightMode ? "text-cyan-200" : "text-sky-700"
                        }`}
                      />
                    </div>
                  )}
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex gap-4 mr-auto max-w-3xl">
                  <div
                    className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center border mt-1 shadow-lg ${
                      isNightMode
                        ? "bg-[#0F2646] border-[#1C436D]"
                        : "bg-white/80 border-white"
                    }`}
                  >
                    <Bot
                      className={`h-4 w-4 ${
                        isNightMode ? "text-cyan-400" : "text-emerald-600"
                      }`}
                    />
                  </div>
                  <div
                    className={`rounded-3xl rounded-tl-sm p-5 flex gap-1.5 items-center backdrop-blur-2xl shadow-xl ${
                      isNightMode
                        ? "bg-[#09152B]/90 border border-[#163863]"
                        : "bg-white/60 border border-white/40"
                    }`}
                  >
                    {[0, 0.2, 0.4].map((delay, i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay }}
                        className={`w-2 h-2 rounded-full ${
                          isNightMode ? "bg-cyan-500" : "bg-emerald-500"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} className="h-4" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Input dock ── */}
        <motion.div layout className="absolute bottom-8 left-0 right-0 px-4">
          <form
            onSubmit={handleFormSubmit}
            className={`relative flex items-center max-w-3xl mx-auto rounded-2xl shadow-2xl backdrop-blur-2xl border transition-colors ${
              isNightMode
                ? "bg-[#0B1D3A]/90 border-[#1C436D] focus-within:border-cyan-400/50"
                : "bg-white/70 border-white/60 focus-within:border-emerald-400"
            }`}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Ask HeatSafe about thermal guidelines..."
              className={`w-full bg-transparent py-4 pl-6 pr-14 text-base focus:outline-none disabled:opacity-50 font-medium ${
                isNightMode
                  ? "text-cyan-50 placeholder:text-cyan-700"
                  : "text-sky-950 placeholder:text-sky-900/50"
              }`}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`absolute right-3 h-10 w-10 rounded-xl flex items-center justify-center disabled:opacity-50 transition-all shadow-md ${
                isNightMode
                  ? "bg-cyan-600 text-white hover:bg-cyan-500"
                  : "bg-emerald-500 text-white hover:bg-emerald-600"
              }`}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5 ml-1" />
              )}
            </button>
          </form>
          <p
            className={`text-center text-[10px] mt-4 font-bold uppercase tracking-widest drop-shadow-sm ${
              isNightMode ? "text-cyan-800" : "text-white/80"
            }`}
          >
            HeatSafe AI can make mistakes. Verify critical safety protocols.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

const SUGGESTIONS = [
  "road worker",
  "Construction Workers",
  "Delivery Person",
  "street vendor",
];
