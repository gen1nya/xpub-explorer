import { getTransaction, getXpubInfo, getBlock } from "@/lib/nownodes";
import { getChain } from "@/lib/chains";
import {
  deriveAddressesFromXpub,
  buildAddressMap,
  calcDeriveCounts,
} from "@/lib/derive";
import TransactionDetail from "@/components/TransactionDetail";
import { redirect } from "next/navigation";

interface Props {
  params: { txid: string };
  searchParams: { chain?: string; xpub?: string };
}

export default async function TransactionPage({ params, searchParams }: Props) {
  const chainId = searchParams.chain || "btc";
  const chain = getChain(chainId);

  if (!chain) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-400">Unknown chain: {chainId}</h1>
      </div>
    );
  }

  let tx;
  try {
    tx = await getTransaction(chainId, params.txid);
  } catch {
    // If tx lookup fails and input looks like a hash, try as block hash
    if (/^[0-9a-fA-F]{64}$/.test(params.txid)) {
      try {
        await getBlock(chainId, params.txid);
        redirect(`/block/${params.txid}?chain=${chainId}`);
      } catch {
        // not a block hash either
      }
    }

    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-400">Error</h1>
        <p className="text-gray-400 mt-2">Transaction not found</p>
      </div>
    );
  }

  let addressMap;
  if (searchParams.xpub) {
    try {
      const xpubData = await getXpubInfo(chainId, searchParams.xpub, 1, 1, "tokens");
      const { receiveCount, changeCount } = calcDeriveCounts(xpubData.tokens ?? []);
      const result = deriveAddressesFromXpub(
        searchParams.xpub,
        chainId,
        receiveCount,
        changeCount
      );
      addressMap = buildAddressMap(result.addresses);
    } catch {
      // continue without address map
    }
  }

  return (
    <TransactionDetail
      tx={tx}
      chain={chain}
      addressMap={addressMap}
      xpub={searchParams.xpub}
    />
  );
}
