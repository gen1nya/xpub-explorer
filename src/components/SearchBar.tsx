"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isXpub, detectChainByXpub, detectChainByAddress } from "@/lib/chains";

interface SearchBarProps {
  chain: string;
  onChainChange?: (chainId: string) => void;
}

function detectInputType(input: string): "xpub" | "hash" | "block" | "address" {
  const trimmed = input.trim();
  if (isXpub(trimmed)) return "xpub";
  if (/^[0-9]+$/.test(trimmed)) return "block";
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) return "hash";
  return "address";
}

export default function SearchBar({ chain, onChainChange }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    const type = detectInputType(trimmed);
    let targetChain = chain;

    if (type === "xpub") {
      const detected = detectChainByXpub(trimmed);
      if (detected) {
        targetChain = detected;
        onChainChange?.(detected);
      }
    } else if (type === "address") {
      const detected = detectChainByAddress(trimmed);
      if (detected) {
        targetChain = detected;
        onChainChange?.(detected);
      }
    }

    switch (type) {
      case "xpub":
        router.push(`/xpub/${trimmed}?chain=${targetChain}`);
        break;
      case "hash":
        // 64-char hex: try as tx first, server will redirect to block if needed
        router.push(`/tx/${trimmed}?chain=${targetChain}`);
        break;
      case "block":
        router.push(`/block/${trimmed}?chain=${targetChain}`);
        break;
      case "address":
        router.push(`/address/${trimmed}?chain=${targetChain}`);
        break;
    }
  };

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter xpub, address, txid, or block height/hash..."
          className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-500 focus-glow transition-all duration-200 font-mono text-sm"
        />
        <button
          type="submit"
          className="px-6 py-3 bg-accent-600 text-white rounded-lg font-medium hover:bg-accent-700 transition-all duration-200 hover:shadow-lg hover:shadow-accent-600/25 active:scale-[0.97]"
        >
          Search
        </button>
      </div>
    </form>
  );
}
