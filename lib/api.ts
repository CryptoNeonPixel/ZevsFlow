import { CryptoCoin, ChartDataPoint } from "./types";

export const fetchTopCoins = async (): Promise<CryptoCoin[]> => {
  const res = await fetch(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false",
    { next: { revalidate: 30 } }
  );
  if (!res.ok) throw new Error("Failed to fetch coins");
  return res.json();
};

export const fetchCoinChart = async (id: string): Promise<ChartDataPoint[]> => {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=1`
  );
  if (!res.ok) throw new Error("Failed to fetch chart");
  const data = await res.json();
  
  return data.prices.map(([timestamp, price]:[number, number]) => ({
    time: new Date(timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    price,
  }));
};