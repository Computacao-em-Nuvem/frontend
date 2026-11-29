import { Cloud, Database, Lock, Server } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 mt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div>
          <span className="font-semibold text-slate-700 dark:text-slate-200">FSA Hardware & Peripherals</span> — Projeto de Extensão Interdisciplinar (PEI 2 • Computação em Nuvem)
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-900 px-2 py-1">
            <Cloud className="h-3.5 w-3.5 text-indigo-500" />
            Next.js + Tailwind
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-900 px-2 py-1">
            <Server className="h-3.5 w-3.5 text-cyan-500" />
            Flask + Docker (Render PaaS)
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-900 px-2 py-1">
            <Database className="h-3.5 w-3.5 text-emerald-500" />
            Supabase PostgreSQL (ACID)
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-900 px-2 py-1">
            <Lock className="h-3.5 w-3.5 text-amber-500" />
            JWT HS256
          </span>
        </div>
      </div>
    </footer>
  );
}
