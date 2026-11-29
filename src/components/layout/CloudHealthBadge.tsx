"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Database, RefreshCw, ServerCrash } from "lucide-react";
import { api } from "@/services/api";
import type { HealthStatus } from "@/types/api";

export function CloudHealthBadge() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isError, setIsError] = useState(false);

  const probeHealth = useCallback(async () => {
    setIsChecking(true);
    try {
      const result = await api.checkHealth();
      setHealth(result.health);
      setLatencyMs(result.latencyMs);
      setIsError(false);
    } catch {
      setHealth(null);
      setLatencyMs(null);
      setIsError(true);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    probeHealth();
    const interval = setInterval(probeHealth, 30000);
    return () => clearInterval(interval);
  }, [probeHealth]);

  if (isError) {
    return (
      <button type="button" onClick={probeHealth} title="Clique para tentar reconectar à API REST" className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors">
        <ServerCrash className="h-3.5 w-3.5" />
        <span>API Offline / Cold Start</span>
        <RefreshCw className={`h-3 w-3 ${isChecking ? "animate-spin" : ""}`} />
      </button>
    );
  }

  return (
    <button type="button" onClick={probeHealth} title={`API: ${api.getBaseUrl()} | Ambiente: ${health?.environment || "carregando"}`} className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors">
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
