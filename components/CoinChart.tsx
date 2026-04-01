"use client";
import useSWR from "swr";
import { fetchCoinChart } from "@/lib/api";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

interface Props {
  coinId: string;
  coinName: string;
  isUp: boolean;
  onClose: () => void;
}

export default function CoinChartModal({ coinId, coinName, isUp, onClose }: Props) {
  const { data, error, isLoading } = useSWR(`chart-${coinId}`, () => fetchCoinChart(coinId));
  const strokeColor = isUp ? "#00ff88" : "#ff0040";
  const [isAnimationDone, setIsAnimationDone] = useState(false);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onAnimationComplete={() => setIsAnimationDone(true)}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl glass-panel p-6"
        >
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors z-10"
          >
            <X size={24} className="text-gray-900 dark:text-white" />
          </button>
          
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{coinName} - 24h Chart</h2>
          
          <div className="h-[400px] w-full">
            {isLoading || !isAnimationDone ? (
              <div className="flex h-full items-center justify-center animate-pulse text-neonGreen font-mono">
                Loading Matrix...
              </div>
            ) : error ? (
              <div className="flex h-full items-center justify-center text-neonRed font-mono">
                API Rate Limit Reached. Try again later.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 400 }} >
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" hide />
                  <YAxis domain={['auto', 'auto']} hide />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: '#888' }}
                    formatter={(value: any) => [formatCurrency(Number(value) || 0), "Price"]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke={strokeColor} 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}