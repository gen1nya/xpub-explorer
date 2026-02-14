export interface XpubInfo {
  page: number;
  totalPages: number;
  itemsOnPage: number;
  address: string;
  balance: string;
  totalReceived: string;
  totalSent: string;
  unconfirmedBalance: string;
  unconfirmedTxs: number;
  txs: number;
  transactions?: Transaction[];
  tokens?: XpubToken[];
  usedTokens?: number;
}

export interface XpubToken {
  type: string;
  name: string;
  path: string;
  transfers: number;
  decimals: number;
  balance: string;
  totalReceived: string;
  totalSent: string;
}

export interface AddressInfo {
  page: number;
  totalPages: number;
  itemsOnPage: number;
  address: string;
  balance: string;
  totalReceived: string;
  totalSent: string;
  unconfirmedBalance: string;
  unconfirmedTxs: number;
  txs: number;
  transactions?: Transaction[];
}

export interface Transaction {
  txid: string;
  version: number;
  vin: TransactionInput[];
  vout: TransactionOutput[];
  blockHash: string;
  blockHeight: number;
  confirmations: number;
  blockTime: number;
  size: number;
  value: string;
  valueIn: string;
  fees: string;
}

export interface TransactionInput {
  txid: string;
  vout?: number;
  sequence: number;
  n: number;
  addresses: string[];
  isAddress: boolean;
  isOwn?: boolean;
  value: string;
}

export interface TransactionOutput {
  value: string;
  n: number;
  hex?: string;
  addresses: string[];
  isAddress: boolean;
  isOwn?: boolean;
  spent?: boolean;
}

export interface Block {
  page: number;
  totalPages: number;
  itemsOnPage: number;
  hash: string;
  previousBlockHash: string;
  nextBlockHash?: string;
  height: number;
  confirmations: number;
  size: number;
  time: number;
  version: number;
  merkleRoot: string;
  nonce: string;
  bits: string;
  difficulty: string;
  txCount: number;
  txs?: Transaction[];
}

export interface Utxo {
  txid: string;
  vout: number;
  value: string;
  height: number;
  confirmations: number;
  coinbase?: boolean;
  lockTime?: number;
  address?: string;
  path?: string;
}

export interface BlockbookStatus {
  blockbook: {
    coin: string;
    host: string;
    version: string;
    bestHeight: number;
    bestBlockHash: string;
    decimals: number;
  };
  backend: {
    chain: string;
    blocks: number;
    bestBlockHash: string;
    difficulty: string;
    version: string;
  };
}
