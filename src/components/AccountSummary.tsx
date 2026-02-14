import { formatAmount } from "@/lib/format";
import type { ChainConfig } from "@/lib/chains";
import CopyButton from "./CopyButton";
import { shortenHash } from "@/lib/format";

interface AccountSummaryProps {
  address: string;
  balance: string;
  totalReceived: string;
  totalSent: string;
  unconfirmedBalance: string;
  txCount: number;
  chain: ChainConfig;
}

export default function AccountSummary({
  address,
  balance,
  totalReceived,
  totalSent,
  unconfirmedBalance,
  txCount,
  chain,
}: AccountSummaryProps) {
  const stats = [
    { label: "Balance", value: `${formatAmount(balance, chain.decimals)} ${chain.ticker}` },
    { label: "Total Received", value: `${formatAmount(totalReceived, chain.decimals)} ${chain.ticker}` },
    { label: "Total Sent", value: `${formatAmount(totalSent, chain.decimals)} ${chain.ticker}` },
    { label: "Unconfirmed", value: `${formatAmount(unconfirmedBalance, chain.decimals)} ${chain.ticker}` },
    { label: "Transactions", value: txCount.toLocaleString() },
  ];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-lg font-semibold text-white">Account Summary</h2>
        <span className="px-2 py-0.5 bg-accent-600/20 text-accent-400 rounded text-xs font-medium">
          {chain.name}
        </span>
      </div>
      <div className="mb-4">
        <span className="text-xs text-gray-500">Address / xpub</span>
        <div className="flex items-center gap-1">
          <code className="text-sm text-gray-300 break-all">{shortenHash(address, 16)}</code>
          <CopyButton text={address} />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <div className="text-xs text-gray-500 mb-1">{stat.label}</div>
            <div className="text-sm font-medium text-white">{stat.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
