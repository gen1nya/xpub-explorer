import Link from "next/link";
import { formatAmount, shortenHash } from "@/lib/format";
import type { XpubToken } from "@/types/nownodes";
import type { ChainConfig } from "@/lib/chains";
import CopyButton from "./CopyButton";

interface AddressListProps {
  tokens: XpubToken[];
  chain: ChainConfig;
  xpub?: string;
}

export default function AddressList({ tokens, chain, xpub }: AddressListProps) {
  if (!tokens || tokens.length === 0) {
    return <p className="text-gray-500 text-sm">No derived addresses found.</p>;
  }

  return (
    <div className="overflow-x-auto animate-fade-in">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs border-b border-gray-800">
            <th className="text-left py-2 pr-4">Path</th>
            <th className="text-left py-2 pr-4">Address</th>
            <th className="text-right py-2 pr-4">Balance</th>
            <th className="text-right py-2 pr-4">Received</th>
            <th className="text-right py-2">Txs</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((token) => (
            <tr
              key={token.name}
              className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors duration-150"
            >
              <td className="py-2 pr-4 text-gray-400 font-mono text-xs">
                {token.path}
              </td>
              <td className="py-2 pr-4">
                <div className="flex items-center gap-1">
                  <Link
                    href={`/address/${token.name}?chain=${chain.id}${xpub ? `&xpub=${xpub}` : ""}`}
                    className="text-accent-400 hover:text-accent-300 font-mono text-xs"
                  >
                    {shortenHash(token.name, 10)}
                  </Link>
                  <CopyButton text={token.name} />
                </div>
              </td>
              <td className="py-2 pr-4 text-right text-white font-mono text-xs">
                {formatAmount(token.balance, chain.decimals)}
              </td>
              <td className="py-2 pr-4 text-right text-gray-400 font-mono text-xs">
                {formatAmount(token.totalReceived, chain.decimals)}
              </td>
              <td className="py-2 text-right text-gray-400 text-xs">
                {token.transfers}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
