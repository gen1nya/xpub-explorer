import Link from "next/link";
import { formatAmount, shortenHash, formatTimestamp } from "@/lib/format";
import CopyButton from "./CopyButton";
import BackButton from "./BackButton";
import type { Transaction } from "@/types/nownodes";
import type { ChainConfig } from "@/lib/chains";
import type { DerivedAddress } from "@/lib/derive";
import { isOwnAddress } from "@/lib/derive";

interface TransactionDetailProps {
  tx: Transaction;
  chain: ChainConfig;
  addressMap?: Map<string, DerivedAddress>;
  xpub?: string;
}

function AddressLink({
  addr,
  chain,
  addressMap,
  isOwn,
  xpub,
}: {
  addr: string;
  chain: ChainConfig;
  addressMap?: Map<string, DerivedAddress>;
  isOwn?: boolean;
  xpub?: string;
}) {
  const own = addressMap ? isOwnAddress(addr, isOwn, addressMap) : false;
  const derived = addressMap?.get(addr);

  return (
    <div>
      <div className="flex items-center gap-1">
        <Link
          href={`/address/${addr}?chain=${chain.id}${xpub ? `&xpub=${xpub}` : ""}`}
          className={`font-mono text-xs break-all ${
            own ? "text-own-400 hover:text-own-300" : "text-accent-400 hover:text-accent-300"
          }`}
        >
          {shortenHash(addr, 10)}
        </Link>
        {own && (
          <span className="px-1.5 py-0.5 bg-own-500/20 text-own-400 rounded text-[10px] font-medium whitespace-nowrap">
            Own
          </span>
        )}
      </div>
      {own && derived && (
        <div className="text-[10px] text-gray-500 mt-0.5">
          {derived.path} &middot; {derived.format === "p2wpkh" ? "SegWit" : "Legacy"} &middot; {derived.type}
        </div>
      )}
    </div>
  );
}

export default function TransactionDetail({
  tx,
  chain,
  addressMap,
  xpub,
}: TransactionDetailProps) {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <BackButton />
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Transaction Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500 text-xs">TXID</span>
            <div className="flex items-center gap-1">
              <code className="text-gray-300 break-all text-xs">{tx.txid}</code>
              <CopyButton text={tx.txid} />
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Block</span>
            <div>
              <Link
                href={`/block/${tx.blockHeight}?chain=${chain.id}`}
                className="text-accent-400 hover:text-accent-300"
              >
                {tx.blockHeight.toLocaleString()}
              </Link>
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Time</span>
            <div className="text-white">{formatTimestamp(tx.blockTime)}</div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Confirmations</span>
            <div>
              {tx.confirmations > 0 ? (
                <span className="text-green-500">{tx.confirmations.toLocaleString()}</span>
              ) : (
                <span className="text-yellow-500">Unconfirmed</span>
              )}
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Value</span>
            <div className="text-white font-mono">
              {formatAmount(tx.value, chain.decimals)} {chain.ticker}
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Fee</span>
            <div className="text-white font-mono">
              {formatAmount(tx.fees, chain.decimals)} {chain.ticker}
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Size</span>
            <div className="text-white">{tx.size.toLocaleString()} bytes</div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Block Hash</span>
            <div className="flex items-center gap-1">
              <code className="text-gray-300 text-xs">
                {shortenHash(tx.blockHash, 12)}
              </code>
              <CopyButton text={tx.blockHash} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-md font-semibold text-white mb-3">
            Inputs ({tx.vin.length})
          </h3>
          <div className="space-y-2">
            {tx.vin.map((input, i) => {
              const addr = input.addresses?.[0];
              const own = addr && addressMap
                ? isOwnAddress(addr, input.isOwn, addressMap)
                : false;

              return (
                <div
                  key={`${input.txid}-${i}`}
                  className={`border rounded-lg p-3 transition-all duration-200 ${
                    own
                      ? "border-own-500/30 bg-own-500/5"
                      : "border-gray-800"
                  }`}
                >
                  {input.addresses?.length > 0 ? (
                    <AddressLink
                      addr={input.addresses[0]}
                      chain={chain}
                      addressMap={addressMap}
                      isOwn={input.isOwn}
                      xpub={xpub}
                    />
                  ) : (
                    <span className="text-gray-500 text-xs">Coinbase</span>
                  )}
                  <div className="text-white font-mono text-xs mt-1">
                    {formatAmount(input.value, chain.decimals)} {chain.ticker}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Outputs */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-md font-semibold text-white mb-3">
            Outputs ({tx.vout.length})
          </h3>
          <div className="space-y-2">
            {tx.vout.map((output) => {
              const addr = output.addresses?.[0];
              const own = addr && addressMap
                ? isOwnAddress(addr, output.isOwn, addressMap)
                : false;

              return (
                <div
                  key={output.n}
                  className={`border rounded-lg p-3 transition-all duration-200 ${
                    own
                      ? "border-own-500/30 bg-own-500/5"
                      : "border-gray-800"
                  }`}
                >
                  {output.addresses?.length > 0 ? (
                    <AddressLink
                      addr={output.addresses[0]}
                      chain={chain}
                      addressMap={addressMap}
                      isOwn={output.isOwn}
                      xpub={xpub}
                    />
                  ) : (
                    <span className="text-gray-500 text-xs">OP_RETURN</span>
                  )}
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-white font-mono text-xs">
                      {formatAmount(output.value, chain.decimals)} {chain.ticker}
                    </span>
                    {output.spent !== undefined && (
                      <span
                        className={`text-xs ${
                          output.spent ? "text-red-400" : "text-green-400"
                        }`}
                      >
                        {output.spent ? "Spent" : "Unspent"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
