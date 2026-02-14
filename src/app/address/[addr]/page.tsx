import { getAddress } from "@/lib/nownodes";
import { getChain } from "@/lib/chains";
import AccountSummary from "@/components/AccountSummary";
import TransactionList from "@/components/TransactionList";
import BackButton from "@/components/BackButton";

interface Props {
  params: { addr: string };
  searchParams: { chain?: string; page?: string };
}

export default async function AddressPage({ params, searchParams }: Props) {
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
    data = await getAddress(chainId, params.addr, page);
  } catch (e) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-400">Error</h1>
        <p className="text-gray-400 mt-2">
          {e instanceof Error ? e.message : "Failed to fetch address data"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackButton />
      <AccountSummary
        address={data.address}
        balance={data.balance}
        totalReceived={data.totalReceived}
        totalSent={data.totalSent}
        unconfirmedBalance={data.unconfirmedBalance}
        txCount={data.txs}
        chain={chain}
      />

      <TransactionList
        transactions={data.transactions || []}
        chain={chain}
        page={data.page}
        totalPages={data.totalPages}
        basePath={`/address/${params.addr}`}
      />
    </div>
  );
}
