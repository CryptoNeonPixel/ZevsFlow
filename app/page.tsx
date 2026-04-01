import { fetchTopCoins } from "@/lib/api";
import Dashboard from "@/components/Dashboard";
import { Suspense } from "react";

export const revalidate = 30;

export default async function Home() {
  const initialData = await fetchTopCoins();

  return (
    <Suspense fallback={<div className="text-center py-20 animate-pulse text-neonGreen">Loading Matrix...</div>}>
      <Dashboard initialData={initialData} />
    </Suspense>
  );
}