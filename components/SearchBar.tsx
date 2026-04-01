"use client";
import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative w-full max-w-md mb-6">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <Search className="w-5 h-5 text-gray-400" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full glass-panel pl-10 pr-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-neonGreen/50 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
        placeholder="Search tokens..."
      />
    </div>
  );
}