"use client";

import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import ChainSelector from "@/components/ChainSelector";

export default function Home() {
  const [chain, setChain] = useState("btc");

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center space-y-8">
      <div className="text-center space-y-2 animate-fade-in-up">
        <h1 className="text-3xl font-bold">xpub Explorer</h1>
        <p className="text-gray-400">
          Browse accounts by extended public key, address, transaction, or block
        </p>
      </div>

      <div className="w-full max-w-3xl space-y-4 animate-fade-in-up animation-delay-100">
        <ChainSelector value={chain} onChange={setChain} />
        <SearchBar chain={chain} onChainChange={setChain} />
      </div>

    </div>
  );
}
