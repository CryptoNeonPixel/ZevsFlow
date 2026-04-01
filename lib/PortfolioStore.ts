export interface PortfolioCoin {
    id: string;
    name: string;
    symbol: string;
    image: string;
    amount: number;
    purchasePrice: number;
  }
  
  class PortfolioStore {
    private coins: PortfolioCoin[] = [];
    private listeners: (() => void)[] = [];
  
    constructor() {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('portfolio');
        if (saved) {
          try {
            this.coins = JSON.parse(saved);
          } catch (e) {
            console.error('Failed to parse portfolio:', e);
            this.coins = [];
          }
        }
      }
    }
  
    subscribe(listener: () => void): () => void {
      this.listeners.push(listener);
      return () => {
        this.listeners = this.listeners.filter(l => l !== listener);
      };
    }
  
    private notify(): void {
      this.listeners.forEach(listener => listener());
    }
  
    getCoins(): PortfolioCoin[] {
      return [...this.coins];
    }
  
    addCoin(coin: Omit<PortfolioCoin, 'purchasePrice'>, currentPrice: number): void {
      const existing = this.coins.find(c => c.id === coin.id);
      if (existing) {
        const totalValue = (existing.amount * existing.purchasePrice) + (coin.amount * currentPrice);
        const newAmount = existing.amount + coin.amount;
        const newAvgPrice = totalValue / newAmount;
        existing.amount = newAmount;
        existing.purchasePrice = newAvgPrice;
      } else {
        this.coins.push({
          ...coin,
          purchasePrice: currentPrice,
        });
      }
      this.save();
      this.notify();
    }
  
    removeCoin(id: string): void {
      this.coins = this.coins.filter(c => c.id !== id);
      this.save();
      this.notify();
    }
  
    updateAmount(id: string, amount: number): void {
      const coin = this.coins.find(c => c.id === id);
      if (coin) {
        if (amount <= 0) {
          this.removeCoin(id);
          return;
        }
        coin.amount = amount;
      }
      this.save();
      this.notify();
    }
  
    private save(): void {
      if (typeof window !== 'undefined') {
        localStorage.setItem('portfolio', JSON.stringify(this.coins));
      }
    }
  }
  
  export const portfolioStore = new PortfolioStore();