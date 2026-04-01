"use client";
import { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import { CryptoCoin } from "@/lib/types";
import { fetchTopCoins } from "@/lib/api";
import SearchBar from "./SearchBar";
import CryptoTable from "./CryptoTable";
import CoinChartModal from "./CoinChart";
import Portfolio from "./Portfolio";
import { RefreshCw, Star } from "lucide-react";
import { portfolioStore } from "@/lib/PortfolioStore";

let globalShowToast: ((message: string, type?: "success" | "error" | "info") => void) | null = null;

export default function Dashboard({ initialData }: { initialData: CryptoCoin[] }) {
  const { data: coins, isValidating } = useSWR<CryptoCoin[]>("top-coins", fetchTopCoins, {
    fallbackData: initialData,
    refreshInterval: 20000,
    revalidateOnFocus: false,
  });

  const [search, setSearch] = useState("");
  const [selectedCoin, setSelectedCoin] = useState<CryptoCoin | null>(null);
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);

  useEffect(() => {
    // @ts-ignore
    if (typeof window !== 'undefined' && window.__toast) {
      // @ts-ignore
      globalShowToast = window.__toast;
    }
  }, []);

  const filteredCoins = useMemo(() => {
    if (!coins) return [];
    return coins.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
    );
  }, [coins, search]);

  const addToPortfolio = (coin: CryptoCoin) => {
    portfolioStore.addCoin(
      {
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        image: coin.image,
        amount: 1,
      },
      coin.current_price
    );
    
    if (globalShowToast) {
      globalShowToast(`✨ ${coin.name} added to portfolio!`, "success");
    } else {
      alert(`${coin.name} added to portfolio!`);
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <SearchBar value={search} onChange={setSearch} />
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPortfolioOpen(true)}
            className="flex items-center gap-2 px-4 py-2 glass-panel rounded-full text-sm font-medium hover:bg-neonGreen/10 transition-colors"
          >
            <Star size={16} className="text-yellow-500" />
            <span>Portfolio</span>
          </button>
          
          <div className="flex items-center gap-2 px-4 py-2 glass-panel rounded-full text-sm font-medium">
            <RefreshCw size={16} className={isValidating ? "animate-spin text-neonGreen" : "text-gray-400"} />
            <span className="text-gray-400">
              {isValidating ? "Syncing..." : "Live Updates"}
            </span>
          </div>
        </div>
      </div>

      <CryptoTable 
        data={filteredCoins} 
        onRowClick={setSelectedCoin}
        onAddToPortfolio={addToPortfolio}
      />

      {selectedCoin && (
        <CoinChartModal
          coinId={selectedCoin.id}
          coinName={selectedCoin.name}
          isUp={selectedCoin.price_change_percentage_24h >= 0}
          onClose={() => setSelectedCoin(null)}
        />
      )}

      <Portfolio
        isOpen={isPortfolioOpen}
        onClose={() => setIsPortfolioOpen(false)}
        coins={coins || []}
      />
    </div>
  );
}