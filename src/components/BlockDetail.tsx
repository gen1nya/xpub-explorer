import Link from "next/link";
import { formatTimestamp, shortenHash } from "@/lib/format";
import CopyButton from "./CopyButton";
import BackButton from "./BackButton";
import type { Block } from "@/types/nownodes";
import type { ChainConfig } from "@/lib/chains";

interface BlockDetailProps {
  block: Block;
  chain: ChainConfig;
}

export default function BlockDetail({ block, chain }: BlockDetailProps) {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <BackButton />
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Block #{block.height.toLocaleString()}
          </h2>
          <div className="flex gap-2">
            {block.previousBlockHash && (
              <Link
                href={`/block/${block.height - 1}?chain=${chain.id}`}
                className="px-3 py-1 bg-gray-800 text-gray-300 rounded text-xs hover:bg-gray-700"
              >
                Previous
              </Link>
            )}
            {block.nextBlockHash && (
              <Link
                href={`/block/${block.height + 1}?chain=${chain.id}`}
                className="px-3 py-1 bg-gray-800 text-gray-300 rounded text-xs hover:bg-gray-700"
              >
                Next
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500 text-xs">Hash</span>
            <div className="flex items-center gap-1">
              <code className="text-gray-300 break-all text-xs">{block.hash}</code>
              <CopyButton text={block.hash} />
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Time</span>
            <div className="text-white">{formatTimestamp(block.time)}</div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Transactions</span>
            <div className="text-white">{block.txCount.toLocaleString()}</div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Size</span>
            <div className="text-white">
              {(block.size / 1024).toFixed(2)} KB
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Confirmations</span>
            <div className="text-green-500">
              {block.confirmations.toLocaleString()}
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Difficulty</span>
            <div className="text-white text-xs font-mono">{block.difficulty}</div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Merkle Root</span>
            <div className="flex items-center gap-1">
              <code className="text-gray-300 text-xs">
                {shortenHash(block.merkleRoot, 12)}
              </code>
              <CopyButton text={block.merkleRoot} />
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Nonce</span>
            <div className="text-white font-mono text-xs">{block.nonce}</div>
          </div>
        </div>
      </div>

      {block.txs && block.txs.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-md font-semibold text-white mb-3">
            Transactions in Block
          </h3>
          <div className="space-y-2">
            {block.txs.map((tx) => (
              <div
                key={tx.txid}
                className="border border-gray-800 rounded-lg p-3 hover:bg-gray-800/30 transition-all duration-200 hover:translate-x-0.5"
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={`/tx/${tx.txid}?chain=${chain.id}`}
                    className="text-accent-400 hover:text-accent-300 font-mono text-xs"
                  >
                    {shortenHash(tx.txid, 12)}
                  </Link>
                  <span className="text-white font-mono text-xs">
                    {tx.value} sat
                  </span>
                </div>
              </div>
            ))}
          </div>

          {block.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-4">
              {block.page > 1 && (
                <Link
                  href={`/block/${block.height}?chain=${chain.id}&page=${block.page - 1}`}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 text-sm"
                >
                  Previous
                </Link>
              )}
              <span className="text-gray-500 text-sm">
                Page {block.page} of {block.totalPages}
              </span>
              {block.page < block.totalPages && (
                <Link
                  href={`/block/${block.height}?chain=${chain.id}&page=${block.page + 1}`}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 text-sm"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
