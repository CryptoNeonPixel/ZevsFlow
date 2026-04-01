"use client";
import { Zap } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-auto rounded-none border-b-0 border-x-0 border-b-white/10! py-4 mb-8">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="glass-panel rounded-xl flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-2 cursor-pointer hover:scale-105 transition-transform">
            <Zap className="text-neonGreen w-8 h-8 fill-neonGreen" />
            <h1 className="text-2xl font-bold text-gradient">ZevsFlow</h1>
          </div>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}