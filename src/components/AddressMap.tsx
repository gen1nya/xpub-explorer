"use client";

import { useMemo, useState } from "react";
import type { DerivedAddress } from "@/lib/derive";
import type { XpubToken } from "@/types/nownodes";
import { formatAmount } from "@/lib/format";
import type { ChainConfig } from "@/lib/chains";

type AddressState = "empty" | "with-balance" | "spent";

interface AddressInfo {
  address: DerivedAddress;
  state: AddressState;
  balance: string;
  txCount: number;
}

const STATE_COLORS: Record<AddressState, string> = {
  empty: "bg-gray-600",
  "with-balance": "bg-green-500",
  spent: "bg-red-500",
};

function AddressBlock({
  info,
  chain,
  onHover,
  onLeave,
}: {
  info: AddressInfo;
  chain: ChainConfig;
  onHover: (info: AddressInfo, e: React.MouseEvent) => void;
  onLeave: () => void;
}) {
  return (
    <div
      className={`w-4 h-4 rounded-sm cursor-pointer transition-all hover:scale-125 hover:bg-accent-400 ${STATE_COLORS[info.state]}`}
      onMouseEnter={(e) => onHover(info, e)}
      onMouseLeave={onLeave}
    />
  );
}

function AddressTooltip({
  info,
  chain,
  position,
}: {
  info: AddressInfo;
  chain: ChainConfig;
  position: { x: number; y: number };
}) {
  return (
    <div
      className="fixed z-50 bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl pointer-events-none max-w-xs animate-fade-in"
      style={{ left: position.x + 12, top: position.y - 8 }}
    >
      <div className="space-y-1 text-xs">
        <div className="font-bold text-gray-300">Index: {info.address.index}</div>
        <div className="text-gray-400 break-all font-mono">{info.address.address}</div>
        <div className="text-white">
          Balance: {formatAmount(info.balance, chain.decimals)} {chain.ticker}
        </div>
        <div className="text-gray-400">Transactions: {info.txCount}</div>
        <div className="text-gray-500">{info.address.path}</div>
        <div className="text-gray-500">
          {info.address.format === "p2wpkh" ? "SegWit" : "Legacy"} / {info.address.type}
        </div>
      </div>
    </div>
  );
}

function AddressChain({
  addresses,
  label,
  tokenMap,
  chain,
}: {
  addresses: DerivedAddress[];
  label: string;
  tokenMap: Map<string, XpubToken>;
  chain: ChainConfig;
}) {
  const [hoveredInfo, setHoveredInfo] = useState<{
    info: AddressInfo;
    position: { x: number; y: number };
  } | null>(null);

  const addressInfos = useMemo(() => {
    return addresses.map((addr) => {
      const token = tokenMap.get(addr.address);
      const balance = token?.balance ?? "0";
      const txCount = token?.transfers ?? 0;

      let state: AddressState = "empty";
      if (balance !== "0") {
        state = "with-balance";
      } else if (txCount > 0) {
        state = "spent";
      }

      return { address: addr, state, balance, txCount };
    });
  }, [addresses, tokenMap]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="px-2 py-0.5 bg-accent-600/20 text-accent-400 rounded text-xs font-medium">
          {label}
        </span>
        <span className="text-xs text-gray-500">{addresses.length} addresses</span>
      </div>
      <div className="border border-gray-800 rounded-lg p-3 max-h-48 overflow-y-auto">
        <div className="flex flex-wrap gap-1">
          {addressInfos.map((info, idx) => (
            <AddressBlock
              key={idx}
              info={info}
              chain={chain}
              onHover={(info, e) =>
                setHoveredInfo({
                  info,
                  position: { x: e.clientX, y: e.clientY },
                })
              }
              onLeave={() => setHoveredInfo(null)}
            />
          ))}
        </div>
      </div>
      {hoveredInfo && (
        <AddressTooltip
          info={hoveredInfo.info}
          chain={chain}
          position={hoveredInfo.position}
        />
      )}
    </div>
  );
}

interface AddressMapProps {
  addresses: DerivedAddress[];
  tokens: XpubToken[];
  chain: ChainConfig;
}

export default function AddressMap({
  addresses,
  tokens,
  chain,
}: AddressMapProps) {
  const tokenMap = useMemo(() => {
    const map = new Map<string, XpubToken>();
    for (const token of tokens) {
      map.set(token.name, token);
      // Index both with and without bitcoincash: prefix for CashAddr matching
      if (token.name.startsWith("bitcoincash:")) {
        map.set(token.name.slice("bitcoincash:".length), token);
      } else if (/^[qp]/.test(token.name)) {
        map.set(`bitcoincash:${token.name}`, token);
      }
    }
    return map;
  }, [tokens]);

  const receive = addresses.filter((a) => a.type === "receive");
  const change = addresses.filter((a) => a.type === "change");

  const segwitReceive = receive.filter((a) => a.format === "p2wpkh");
  const segwitChange = change.filter((a) => a.format === "p2wpkh");
  const legacyReceive = receive.filter((a) => a.format === "p2pkh");
  const legacyChange = change.filter((a) => a.format === "p2pkh");

  const hasSegwit = segwitReceive.length > 0 || segwitChange.length > 0;
  const hasLegacy = legacyReceive.length > 0 || legacyChange.length > 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 animate-fade-in-up">
      <h2 className="text-lg font-semibold text-white mb-2">Address Map</h2>
      <p className="text-xs text-gray-500 mb-4">
        Each square is an address. Colors indicate state:
        <span className="inline-block w-3 h-3 bg-gray-600 rounded-sm mx-1 align-middle" /> Empty
        <span className="inline-block w-3 h-3 bg-green-500 rounded-sm mx-1 align-middle" /> Has balance
        <span className="inline-block w-3 h-3 bg-red-500 rounded-sm mx-1 align-middle" /> Spent
      </p>

      <div className="space-y-6">
        {hasSegwit && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Native SegWit (P2WPKH)</h3>
            {segwitReceive.length > 0 && (
              <AddressChain
                addresses={segwitReceive}
                label="Receive (0/x)"
                tokenMap={tokenMap}
                chain={chain}
              />
            )}
            {segwitChange.length > 0 && (
              <AddressChain
                addresses={segwitChange}
                label="Change (1/x)"
                tokenMap={tokenMap}
                chain={chain}
              />
            )}
          </div>
        )}

        {hasLegacy && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Legacy (P2PKH)</h3>
            {legacyReceive.length > 0 && (
              <AddressChain
                addresses={legacyReceive}
                label="Receive (0/x)"
                tokenMap={tokenMap}
                chain={chain}
              />
            )}
            {legacyChange.length > 0 && (
              <AddressChain
                addresses={legacyChange}
                label="Change (1/x)"
                tokenMap={tokenMap}
                chain={chain}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
