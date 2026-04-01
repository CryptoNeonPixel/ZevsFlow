"use client";
import { useState, useEffect } from "react";
import { portfolioStore, PortfolioCoin } from "@/lib/PortfolioStore";
import { CryptoCoin } from "@/lib/types";
import { X, Plus, Minus, Trash2, TrendingUp, TrendingDown, Coins  } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import Image from "next/image";
import ExportPortfolio from "./ExportPortfolio";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  coins: CryptoCoin[];
}

export default function Portfolio({ isOpen, onClose, coins }: Props) {
  const [portfolio, setPortfolio] = useState<PortfolioCoin[]>([]);
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({});

  const refreshPortfolio = () => {
    setPortfolio(portfolioStore.getCoins());
  };

  useEffect(() => {
    const unsubscribe = portfolioStore.subscribe(refreshPortfolio);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (isOpen && coins.length > 0) {
      const prices: Record<string, number> = {};
      coins.forEach(coin => {
        prices[coin.id] = coin.current_price;
      });
      setCurrentPrices(prices);
      refreshPortfolio();
    }
  }, [isOpen, coins]);

  const removeCoin = (id: string) => {
    portfolioStore.removeCoin(id);
  };

  const updateAmount = (id: string, currentAmount: number, delta: number) => {
    const newAmount = Math.max(0, currentAmount + delta);
    portfolioStore.updateAmount(id, newAmount);
  };

  const totalValue = portfolio.reduce((total, coin) => {
    return total + (coin.amount * (currentPrices[coin.id] || 0));
  }, 0);

  const totalCost = portfolio.reduce((total, coin) => {
    return total + (coin.amount * coin.purchasePrice);
  }, 0);

  const totalProfit = totalValue - totalCost;
  const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 md:p-4">
      <div className="relative w-full max-w-4xl glass-panel p-4 md:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex items-center gap-2">
          <Coins size={24} className="text-neonGreen" />
          <h2 className="text-xl md:text-2xl font-bold text-gradient">My Portfolio</h2>
        </div>
          <div className="flex items-center gap-2 md:gap-3">
            <ExportPortfolio portfolio={portfolio} currentPrices={currentPrices} />
            <button
              onClick={onClose}
              className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={20} className="text-gray-900 dark:text-white" />
            </button>
          </div>
        </div>
  
        {portfolio.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">Your portfolio is empty</p>
            <p className="text-sm mt-2">Click the ★ button on any coin to add it</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-6 p-3 md:p-4 bg-neonGreen/10 rounded-xl border border-neonGreen/20">
              <div>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Total Value</p>
                <p className="text-xl md:text-3xl font-bold text-neonGreen">{formatCurrency(totalValue)}</p>
              </div>
              <div>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Total P/L</p>
                <p className={`text-xl md:text-3xl font-bold ${totalProfit >= 0 ? 'text-neonGreen' : 'text-neonRed'}`}>
                  {totalProfit >= 0 ? '+' : ''}{formatCurrency(totalProfit)}
                  <span className="text-sm md:text-lg ml-1 md:ml-2">
                    ({totalProfitPercent >= 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%)
                  </span>
                </p>
              </div>
            </div>
  
            <div className="space-y-3">
              {portfolio.map((coin) => {
                const currentPrice = currentPrices[coin.id] || 0;
                const value = coin.amount * currentPrice;
                const cost = coin.amount * coin.purchasePrice;
                const profit = value - cost;
                const profitPercent = cost > 0 ? (profit / cost) * 100 : 0;
                const isProfit = profit >= 0;
                
                return (
                  <div
                    key={coin.id}
                    className="bg-black/5 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 transition-colors overflow-hidden"
                  >
                    <div className="flex items-center justify-between p-3 md:p-4 border-b border-gray-200 dark:border-white/10">
                      <div className="flex items-center gap-3">
                        <Image
                          src={coin.image}
                          alt={coin.name}
                          width={32}
                          height={32}
                          className="rounded-full md:w-10 md:h-10"
                        />
                        <div>
                          <p className="font-bold text-sm md:text-base">{coin.name}</p>
                          <p className="text-xs text-gray-500 uppercase">{coin.symbol}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-black/20 dark:bg-white/10 rounded-lg p-1">
                          <button
                            onClick={() => updateAmount(coin.id, coin.amount, -1)}
                            className="p-1.5 hover:bg-black/20 dark:hover:bg-white/20 rounded-md transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-sm font-mono">{coin.amount}</span>
                          <button
                            onClick={() => updateAmount(coin.id, coin.amount, 1)}
                            className="p-1.5 hover:bg-black/20 dark:hover:bg-white/20 rounded-md transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeCoin(coin.id)}
                          className="p-1.5 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 p-3 md:p-4">
                      <div className="text-center p-2 bg-black/10 dark:bg-white/5 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Price</p>
                        <p className="font-mono text-sm md:text-base font-medium">{formatCurrency(currentPrice)}</p>
                      </div>
                      <div className="text-center p-2 bg-black/10 dark:bg-white/5 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Value</p>
                        <p className="font-mono text-sm md:text-base font-bold text-neonGreen">{formatCurrency(value)}</p>
                      </div>
                      <div className="text-center p-2 bg-black/10 dark:bg-white/5 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Avg Price</p>
                        <p className="font-mono text-sm">{formatCurrency(coin.purchasePrice)}</p>
                      </div>
                      <div className="text-center p-2 bg-black/10 dark:bg-white/5 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">P/L</p>
                        <div className="flex items-center justify-center gap-1">
                          {isProfit ? (
                            <TrendingUp size={14} className="text-neonGreen" />
                          ) : (
                            <TrendingDown size={14} className="text-neonRed" />
                          )}
                          <span className={`font-mono text-sm font-bold ${isProfit ? 'text-neonGreen' : 'text-neonRed'}`}>
                            {profit >= 0 ? '+' : ''}{formatCurrency(profit)}
                          </span>
                          <span className={`text-xs ${isProfit ? 'text-neonGreen' : 'text-neonRed'}`}>
                            ({profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(2)}%)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}