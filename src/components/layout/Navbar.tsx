"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, ExternalLink, FolderKanban, LayoutDashboard, LogIn, LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { CloudHealthBadge } from "@/components/layout/CloudHealthBadge";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/services/api";

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success("Sessão encerrada com sucesso.");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 group-hover:bg-indigo-500 transition-colors">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">FSA Hardware</span>
                <span className="hidden sm:inline-block rounded-md bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Cloud Inventory</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">Catálogo & Controle Transacional ACID</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link href="/" className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${pathname === "/" ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"}`}>
              <LayoutDashboard className="h-4 w-4" />
              Catálogo & Estoque
            </Link>
            <Link href="/categorias" className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${pathname?.startsWith("/categorias") ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200"}`}>
              <FolderKanban className="h-4 w-4" />
              Categorias
            </Link>
            <a href={`${api.getBaseUrl()}/docs/`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
              <span>Swagger API</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-75" />
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <CloudHealthBadge />

          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 pl-1 border-l border-slate-200 dark:border-slate-800">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                  <UserIcon className="h-3 w-3 text-indigo-500" />
                  {user.name}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                  ({user.role})
                </span>
              </div>
              <button type="button" onClick={handleLogout} title="Sair da conta de operador" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-900 transition-colors">
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          ) : (
            <Link href="/login" className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors">
              <LogIn className="h-3.5 w-3.5" />
              <span>Entrar</span>
            </Link>
          )}
        </div>
      </div>

      <div className="flex md:hidden items-center justify-around border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-2 py-1.5 text-xs">
        <Link href="/" className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium ${pathname === "/" ? "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10" : "text-slate-600 dark:text-slate-400"}`}>
          <LayoutDashboard className="h-3.5 w-3.5" />
          Catálogo & Estoque
        </Link>
        <Link href="/categorias" className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium ${pathname?.startsWith("/categorias") ? "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10" : "text-slate-600 dark:text-slate-400"}`}>
          <FolderKanban className="h-3.5 w-3.5" />
          Categorias
        </Link>
        <a href={`${api.getBaseUrl()}/docs/`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-md px-3 py-1.5 font-medium text-slate-600 dark:text-slate-400">
          <span>Swagger</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </header>
  );
}
