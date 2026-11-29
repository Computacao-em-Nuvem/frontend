import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Cpu } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">FSA Hardware & Peripherals</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Testando função de modo claro e escuro
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Base configurada.
        </p>
      </div>
    </main>
  );
}
