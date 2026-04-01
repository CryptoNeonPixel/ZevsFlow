"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-10 h-10" />;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2.5 md:p-3 rounded-2xl glass-panel border border-white/10 dark:border-white/10 
                hover:bg-white/10 dark:hover:bg-white/10 
                hover:border-cyan-400/40 transition-all duration-300 cursor-pointer
                hover:scale-[1.04]
                shadow-sm hover:shadow-md flex items-center justify-center"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? (
        <Sun size={20} className="md:size-[23px] text-yellow-400" strokeWidth={2.5} />
      ) : (
        <Moon size={20} className="md:size-[23px] text-cyan-600" strokeWidth={2.5} />
      )}
    </button>
  );
}