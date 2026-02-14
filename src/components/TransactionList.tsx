import Link from "next/link";
import { formatAmount, shortenHash, formatTimestamp } from "@/lib/format";
import type { Transaction } from "@/types/nownodes";
import type { ChainConfig } from "@/lib/chains";
import type { DerivedAddress } from "@/lib/derive";
import { isOwnAddress } from "@/lib/derive";

type TxType = "sent" | "received" | "internal" | "external";

function classifyTx(
  tx: Transaction,
  addressMap?: Map<string, DerivedAddress>
): TxType {
  if (!addressMap || addressMap.size === 0) return "external";

  const hasOwnInput = tx.vin.some((input) => {
    const addr = input.addresses?.[0];
    return addr ? isOwnAddress(addr, input.isOwn, addressMap) : false;
  });

  const hasOwnOutput = tx.vout.some((output) => {
    const addr = output.addresses?.[0];
    return addr ? isOwnAddress(addr, output.isOwn, addressMap) : false;
  });

  const allInputsOwn =
    tx.vin.length > 0 &&
    tx.vin.every((input) => {
      const addr = input.addresses?.[0];
      return addr ? isOwnAddress(addr, input.isOwn, addressMap) : false;
    });

  const allOutputsOwn =
    tx.vout.length > 0 &&
    tx.vout.every((output) => {
      const addr = output.addresses?.[0];
      return addr ? isOwnAddress(addr, output.isOwn, addressMap) : false;
    });

  if (allInputsOwn && allOutputsOwn) return "internal";
  if (hasOwnInput) return "sent";
  if (hasOwnOutput) return "received";
  return "external";
}

const TX_TYPE_STYLES: Record<TxType, { label: string; color: string; icon: string }> = {
  sent: { label: "Sent", color: "text-red-400 bg-red-400/10", icon: "\u2191" },
  received: { label: "Received", color: "text-green-400 bg-green-400/10", icon: "\u2193" },
  internal: { label: "Internal", color: "text-accent-400 bg-accent-400/10", icon: "\u21C4" },
  external: { label: "External", color: "text-gray-400 bg-gray-400/10", icon: "\u2194" },
};

interface TransactionListProps {
  transactions: Transaction[];
  chain: ChainConfig;
  page: number;
  totalPages: number;
  basePath: string;
  addressMap?: Map<string, DerivedAddress>;
  xpub?: string;
}

export default function TransactionList({
  transactions,
  chain,
  page,
  totalPages,
  basePath,
  addressMap,
  xpub,
}: TransactionListProps) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Transactions</h2>
        <p className="text-gray-500 text-sm">No transactions found.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 animate-fade-in-up">
      <h2 className="text-lg font-semibold text-white mb-4">Transactions</h2>
      <div className="space-y-3">
        {transactions.map((tx) => {
          const txType = classifyTx(tx, addressMap);
          const style = TX_TYPE_STYLES[txType];

          return (
            <div
              key={tx.txid}
              className="border border-gray-800 rounded-lg p-4 hover:bg-gray-800/30 transition-all duration-200 hover:translate-x-1"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/tx/${tx.txid}?chain=${chain.id}${xpub ? `&xpub=${xpub}` : ""}`}
                    className="text-accent-400 hover:text-accent-300 font-mono text-sm"
                  >
                    {shortenHash(tx.txid, 12)}
                  </Link>
                  {addressMap && addressMap.size > 0 && (
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${style.color}`}>
                      {style.icon} {style.label}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  {formatTimestamp(tx.blockTime)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="text-gray-400">
                  <span className="text-xs">Block </span>
                  <Link
                    href={`/block/${tx.blockHeight}?chain=${chain.id}`}
                    className="text-accent-400 hover:text-accent-300"
                  >
                    {tx.blockHeight.toLocaleString()}
                  </Link>
                </div>
                <div className="text-right">
                  <span className="text-white font-mono">
                    {formatAmount(tx.value, chain.decimals)} {chain.ticker}
                  </span>
                  <span className="text-gray-500 text-xs ml-2">
                    fee: {formatAmount(tx.fees, chain.decimals)}
                  </span>
                </div>
              </div>
              <div className="mt-1 text-xs text-gray-500">
                {tx.confirmations > 0 ? (
                  <span className="text-green-500">{tx.confirmations} confirmations</span>
                ) : (
                  <span className="text-yellow-500">Unconfirmed</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          {page > 1 && (
            <Link
              href={`${basePath}?chain=${chain.id}&page=${page - 1}`}
              className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 text-sm"
            >
              Previous
            </Link>
          )}
          <span className="text-gray-500 text-sm">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`${basePath}?chain=${chain.id}&page=${page + 1}`}
              className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 text-sm"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
