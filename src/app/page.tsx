"use client";

import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import ChainSelector from "@/components/ChainSelector";

export default function Home() {
  const [chain, setChain] = useState("btc");

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2 pt-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold">xpub Explorer</h1>
        <p className="text-gray-400">
          Browse accounts by extended public key, address, transaction, or block
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-4 animate-fade-in-up animation-delay-100">
        <ChainSelector value={chain} onChange={setChain} />
        <SearchBar chain={chain} onChainChange={setChain} />
      </div>

      <div className="max-w-3xl mx-auto animate-fade-in-up animation-delay-200">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-gray-400 mb-3">Supported Chains</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
            {[
              { name: "Bitcoin", ticker: "BTC" },
              { name: "Litecoin", ticker: "LTC" },
              { name: "Dogecoin", ticker: "DOGE" },
              { name: "Bitcoin Cash", ticker: "BCH" },
              { name: "Dash", ticker: "DASH" },
            ].map((c) => (
              <div
                key={c.ticker}
                className="bg-gray-800 rounded-lg p-3 text-center transition-transform duration-200 hover:scale-[1.03]"
              >
                <div className="font-medium text-white">{c.ticker}</div>
                <div className="text-xs text-gray-500">{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
