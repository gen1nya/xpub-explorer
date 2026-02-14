import { getBlock } from "@/lib/nownodes";
import { getChain } from "@/lib/chains";
import BlockDetail from "@/components/BlockDetail";

interface Props {
  params: { id: string };
  searchParams: { chain?: string; page?: string };
}

export default async function BlockPage({ params, searchParams }: Props) {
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

  let block;
  try {
    block = await getBlock(chainId, params.id, page);
  } catch (e) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-400">Error</h1>
        <p className="text-gray-400 mt-2">
          {e instanceof Error ? e.message : "Failed to fetch block data"}
        </p>
      </div>
    );
  }

  return <BlockDetail block={block} chain={chain} />;
}
