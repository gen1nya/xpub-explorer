"use client";

import { chainList } from "@/lib/chains";

interface ChainSelectorProps {
  value: string;
  onChange: (chainId: string) => void;
}

export default function ChainSelector({ value, onChange }: ChainSelectorProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {chainList.map((chain) => (
        <button
          key={chain.id}
          onClick={() => onChange(chain.id)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            value === chain.id
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 hover:bg-gray-700"
          }`}
        >
          {chain.ticker}
        </button>
      ))}
    </div>
  );
}
