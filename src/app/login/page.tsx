"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, Lock, Mail, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ApiClientError } from "@/services/api";

export default function LoginPage() {
  const router = useRouter();
  const { login, registerAndLogin } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const loggedUser = await login(email, password);
        toast.success(`Bem-vindo(a) de volta, ${loggedUser.name}!`);
      } else {
        const createdUser = await registerAndLogin(name, email, password);
        toast.success(`Conta criada com sucesso! Bem-vindo(a), ${createdUser.name}.`);
      }
      router.push("/");
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível realizar a autenticação. Tente novamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-6 transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o catálogo
        </Link>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">Portal do Operador</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Acesse sua conta para gerenciar produtos e estoque</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-950 p-1 mb-6 border border-slate-200/70 dark:border-slate-800">
            <button type="button" onClick={() => setMode("login")} className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${mode === "login" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"}`}>
              <Lock className="h-3.5 w-3.5" />
              Entrar
            </button>
            <button type="button" onClick={() => setMode("register")} className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${mode === "register" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"}`}>
              <UserPlus className="h-3.5 w-3.5" />
              Criar Conta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label htmlFor="name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nome completo</label>
                <input id="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Pedro da Silva" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">E-mail corporativo</label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@fsahardware.com" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Senha {mode === "register" && <span className="text-slate-400 font-normal">(mínimo de 8 caracteres)</span>}</label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-colors">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Aguarde...</span>
                </>
              ) : mode === "login" ? (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Entrar</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Cadastrar e Entrar</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
