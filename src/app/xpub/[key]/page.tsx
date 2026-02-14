import { getXpubInfo } from "@/lib/nownodes";
import { getChain } from "@/lib/chains";
import { deriveAddressesFromXpub, calcDeriveCounts } from "@/lib/derive";
import AccountSummary from "@/components/AccountSummary";
import AddressMap from "@/components/AddressMap";
import XpubTabs from "@/components/XpubTabs";

interface Props {
  params: { key: string };
  searchParams: { chain?: string; page?: string };
}

export default async function XpubPage({ params, searchParams }: Props) {
  const chainId = searchParams.chain || "btc";
  const page = Number(searchParams.page) || 1;
  const chain = getChain(chainId);

  if (!chain) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-400">Unknown chain: {chainId}</h1>
      </div>
    );
  }

  let data;
  try {
    data = await getXpubInfo(chainId, params.key, page);
  } catch (e) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-400">Error</h1>
        <p className="text-gray-400 mt-2">
          {e instanceof Error ? e.message : "Failed to fetch xpub data"}
        </p>
      </div>
    );
  }

  let derivedAddresses = null;
  try {
    const { receiveCount, changeCount } = calcDeriveCounts(data.tokens ?? []);
    const result = deriveAddressesFromXpub(params.key, chainId, receiveCount, changeCount);
    derivedAddresses = result.addresses;
  } catch {
    // continue without derivation
  }

  const tokens = data.tokens ?? [];

  return (
    <div className="space-y-6">
      <AccountSummary
        address={data.address}
        balance={data.balance}
        totalReceived={data.totalReceived}
        totalSent={data.totalSent}
        unconfirmedBalance={data.unconfirmedBalance}
        txCount={data.txs}
        chain={chain}
      />

      {derivedAddresses && tokens.length > 0 && (
        <AddressMap
          addresses={derivedAddresses}
          tokens={tokens}
          chain={chain}
        />
      )}

      <XpubTabs
        tokens={tokens}
        transactions={data.transactions || []}
        chain={chain}
        page={data.page}
        totalPages={data.totalPages}
        basePath={`/xpub/${params.key}`}
        derivedAddresses={derivedAddresses}
        xpub={params.key}
      />
    </div>
  );
}
