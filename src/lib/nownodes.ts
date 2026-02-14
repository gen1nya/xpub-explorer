import { chains, type ChainConfig } from "./chains";
import type {
  XpubInfo,
  AddressInfo,
  Transaction,
  Block,
  Utxo,
  BlockbookStatus,
} from "@/types/nownodes";

function getApiKey(): string {
  const key = process.env.NOWNODES_API_KEY;
  if (!key) throw new Error("NOWNODES_API_KEY is not set");
  return key;
}

function getChainConfig(chainId: string): ChainConfig {
  const chain = chains[chainId.toLowerCase()];
  if (!chain) throw new Error(`Unknown chain: ${chainId}`);
  return chain;
}

async function fetchBlockbook<T>(
  chainId: string,
  path: string
): Promise<T> {
  const chain = getChainConfig(chainId);
  const url = `${chain.bookUrl}/api/v2${path}`;
  const res = await fetch(url, {
    headers: { "api-key": getApiKey() },
    next: { revalidate: 30 },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Blockbook error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function getXpubInfo(
  chain: string,
  xpub: string,
  page = 1,
  pageSize = 20,
  details: "basic" | "tokens" | "tokenBalances" | "txids" | "txs" = "txs"
): Promise<XpubInfo> {
  return fetchBlockbook<XpubInfo>(
    chain,
    `/xpub/${xpub}?details=${details}&page=${page}&pageSize=${pageSize}&tokens=derived`
  );
}

export async function getAddress(
  chain: string,
  address: string,
  page = 1,
  pageSize = 20,
  details: "basic" | "txids" | "txs" = "txs"
): Promise<AddressInfo> {
  return fetchBlockbook<AddressInfo>(
    chain,
    `/address/${address}?details=${details}&page=${page}&pageSize=${pageSize}`
  );
}

export async function getTransaction(
  chain: string,
  txid: string
): Promise<Transaction> {
  return fetchBlockbook<Transaction>(chain, `/tx/${txid}`);
}

export async function getBlock(
  chain: string,
  blockId: string,
  page = 1,
  pageSize = 20
): Promise<Block> {
  return fetchBlockbook<Block>(
    chain,
    `/block/${blockId}?page=${page}&pageSize=${pageSize}`
  );
}

export async function getUtxos(
  chain: string,
  descriptor: string
): Promise<Utxo[]> {
  return fetchBlockbook<Utxo[]>(chain, `/utxo/${descriptor}`);
}

export async function getStatus(chain: string): Promise<BlockbookStatus> {
  return fetchBlockbook<BlockbookStatus>(chain, "");
}
