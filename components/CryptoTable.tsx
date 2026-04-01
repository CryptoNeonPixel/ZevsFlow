"use client";
import { useMemo } from "react";
import { CryptoCoin } from "@/lib/types";
import { formatCurrency, formatCompactNumber, cn } from "@/lib/utils";
import Image from "next/image";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from "@tanstack/react-table";
import { useState } from "react";
import { ArrowUpDown, Star } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  data: CryptoCoin[];
  onRowClick: (coin: CryptoCoin) => void;
  onAddToPortfolio: (coin: CryptoCoin) => void;
}

export default function CryptoTable({ data, onRowClick, onAddToPortfolio }: Props) {
  const[sorting, setSorting] = useState<SortingState>([]);
  const columnHelper = createColumnHelper<CryptoCoin>();

  const columns = useMemo(
    () =>[
      columnHelper.accessor("market_cap_rank", {
        header: "#",
        cell: (info) => <span className="text-gray-500 dark:text-gray-400">{info.getValue()}</span>,
      }),
      columnHelper.accessor("name", {
        header: "Coin",
        cell: (info) => (
          <div className="flex items-center gap-3">
            <Image src={info.row.original.image} alt={info.getValue()} width={28} height={28} className="rounded-full" style={{ width: '28px', height: '28px' }}/>
            <div className="flex flex-col">
              <span className="font-bold">{info.getValue()}</span>
              <span className="text-xs text-gray-500 uppercase">{info.row.original.symbol}</span>
            </div>
          </div>
        ),
      }),
      columnHelper.accessor("current_price", {
        header: "Price",
        cell: (info) => <span className="font-mono font-medium">{formatCurrency(info.getValue())}</span>,
      }),
      columnHelper.accessor("price_change_percentage_24h", {
        header: "24h %",
        cell: (info) => {
          const val = info.getValue();
          const isPos = val >= 0;
          return (
            <span className={cn("font-mono font-semibold", isPos ? "text-neonGreen drop-shadow-[0_0_8px_rgba(0,255,136,0.3)]" : "text-neonRed drop-shadow-[0_0_8px_rgba(255,0,64,0.3)]")}>
              {isPos ? "+" : ""}{val.toFixed(2)}%
            </span>
          );
        },
      }),
      columnHelper.accessor("market_cap", {
        header: "Market Cap",
        cell: (info) => <span className="text-gray-600 dark:text-gray-300">${formatCompactNumber(info.getValue())}</span>,
      }),
      columnHelper.accessor("total_volume", {
        header: "Volume (24h)",
        cell: (info) => <span className="text-gray-600 dark:text-gray-300">${formatCompactNumber(info.getValue())}</span>,
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: (info) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPortfolio(info.row.original);
            }}
            className="p-2 hover:bg-neonGreen/20 rounded-full transition-colors group/btn"
            title="Add to portfolio"
          >
            <Star size={18} className="text-yellow-500 hover:fill-yellow-500 transition-all" />
          </button>
        ),
      }),
    ],[onAddToPortfolio]
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="overflow-x-auto glass-panel rounded-xl">
      <table className="w-full text-sm text-left">
        <thead className="text-xs uppercase bg-black/5 dark:bg-white/5 border-b border-gray-200 dark:border-white/10">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  className="px-6 py-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.id !== "actions" && <ArrowUpDown size={14} className="opacity-50" />}
                  </div>
                </th>
              ))}
             </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row, i) => (
            <motion.tr
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02, duration: 0.3 }}
              key={row.id}
              onClick={() => onRowClick(row.original)}
              className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors group"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}