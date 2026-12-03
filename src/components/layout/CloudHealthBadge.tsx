"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, Database, RefreshCw, ServerCrash } from "lucide-react";
import { api, ApiClientError } from "@/services/api";
import type { HealthStatus } from "@/types/api";

type HealthMode = "waking" | "online" | "offline";

const MAX_COLD_START_RETRIES = 8;
const COLD_START_RETRY_DELAY_MS = 5000;

export function CloudHealthBadge() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [statusMode, setStatusMode] = useState<HealthMode>("waking");

  const retryCountRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const probeHealth = useCallback(async () => {
    clearRetryTimer();
    setIsChecking(true);
    try {
      const result = await api.checkHealth();
      retryCountRef.current = 0;
      setHealth(result.health);
      setLatencyMs(result.latencyMs);
      setStatusMode("online");
    } catch (err) {
      setHealth(null);
      setLatencyMs(null);
      const isColdStartCandidate =
        !(err instanceof ApiClientError) ||
        err.status === 0 ||
        err.status === 502 ||
        err.status === 503 ||
        err.status === 504;

      if (isColdStartCandidate && retryCountRef.current < MAX_COLD_START_RETRIES) {
        retryCountRef.current += 1;
        setStatusMode("waking");
        retryTimerRef.current = setTimeout(() => {
          void probeHealth();
        }, COLD_START_RETRY_DELAY_MS);
      } else {
        setStatusMode("offline");
      }
    } finally {
      setIsChecking(false);
    }
  }, [clearRetryTimer]);

  const handleManualCheck = () => {
    if (statusMode !== "online") {
      retryCountRef.current = 0;
      setStatusMode("waking");
    }
    void probeHealth();
  };

  useEffect(() => {
    void probeHealth();
    const interval = setInterval(() => {
      void probeHealth();
    }, 30000);
    return () => {
      clearInterval(interval);
      clearRetryTimer();
    };
  }, [probeHealth, clearRetryTimer]);

  if (statusMode === "offline") {
    return (
      <button
        type="button"
        onClick={handleManualCheck}
        title="Clique para tentar reconectar à API REST"
        className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors"
      >
        <ServerCrash className="h-3.5 w-3.5" />
        <span>API Offline — Clique p/ reconectar</span>
        <RefreshCw className={`h-3 w-3 ${isChecking ? "animate-spin" : ""}`} />
      </button>
    );
  }

  if (statusMode === "waking") {
    return (
      <button
        type="button"
        onClick={handleManualCheck}
        title={`API: ${api.getBaseUrl()} | Aguardando resposta / Cold Start do Render`}
        className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
        <span>Acordando API no Render...</span>
        <RefreshCw className={`h-3 w-3 ${isChecking ? "animate-spin" : ""}`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleManualCheck}
      title={`API: ${api.getBaseUrl()} | Ambiente: ${health?.environment || "carregando"}`}
      className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
      <span className="hidden sm:inline">API & DB:</span>
      <span className="font-semibold uppercase">{health?.status === "ok" ? "Online" : "Verificando..."}</span>
      {latencyMs !== null && (
        <span className="inline-flex items-center gap-1 border-l border-emerald-500/30 pl-2 text-[11px] opacity-90">
          <Activity className="h-3 w-3" />
          {latencyMs}ms
        </span>
      )}
      {health?.database === "ok" && (
        <span className="hidden md:inline-flex items-center gap-1 border-l border-emerald-500/30 pl-2 text-[11px] opacity-90">
          <Database className="h-3 w-3" />
          SQL OK
        </span>
      )}
    </button>
  );
}
