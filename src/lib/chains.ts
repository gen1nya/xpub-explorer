export interface ChainConfig {
  id: string;
  name: string;
  ticker: string;
  bookUrl: string;
  decimals: number;
  xpubPrefixes: string[];
  addressPrefixes: string[];
}

export const chains: Record<string, ChainConfig> = {
  btc: {
    id: "btc",
    name: "Bitcoin",
    ticker: "BTC",
    bookUrl: "https://btcbook.nownodes.io",
    decimals: 8,
    xpubPrefixes: ["xpub", "ypub", "zpub"],
    addressPrefixes: ["bc1", "1", "3"],
  },
  ltc: {
    id: "ltc",
    name: "Litecoin",
    ticker: "LTC",
    bookUrl: "https://ltcbook.nownodes.io",
    decimals: 8,
    xpubPrefixes: ["Ltub", "Mtub"],
    addressPrefixes: ["ltc1", "L", "M"],
  },
  doge: {
    id: "doge",
    name: "Dogecoin",
    ticker: "DOGE",
    bookUrl: "https://dogebook.nownodes.io",
    decimals: 8,
    xpubPrefixes: ["dgub"],
    addressPrefixes: ["D"],
  },
  bch: {
    id: "bch",
    name: "Bitcoin Cash",
    ticker: "BCH",
    bookUrl: "https://bchbook.nownodes.io",
    decimals: 8,
    xpubPrefixes: ["xpub"],
    addressPrefixes: ["bitcoincash:", "q", "p"],
  },
  dash: {
    id: "dash",
    name: "Dash",
    ticker: "DASH",
    bookUrl: "https://dashbook.nownodes.io",
    decimals: 8,
    xpubPrefixes: ["drkp"],
    addressPrefixes: ["X"],
  },
};

export const chainList = Object.values(chains);

export function getChain(id: string): ChainConfig | undefined {
  return chains[id.toLowerCase()];
}

const allXpubPrefixes = chainList.flatMap((c) => c.xpubPrefixes);

export function isXpub(input: string): boolean {
  return allXpubPrefixes.some((prefix) => input.startsWith(prefix));
}

export function detectChainByXpub(input: string): string | null {
  const matches: string[] = [];
  for (const chain of chainList) {
    if (chain.xpubPrefixes.some((prefix) => input.startsWith(prefix))) {
      matches.push(chain.id);
    }
  }
  // Only auto-detect when prefix is unambiguous (single match)
  return matches.length === 1 ? matches[0] : null;
}

/** Detect chain by address prefix. Longer prefixes checked first for specificity. */
export function detectChainByAddress(input: string): string | null {
  let bestMatch: { chainId: string; prefixLen: number } | null = null;

  for (const chain of chainList) {
    for (const prefix of chain.addressPrefixes) {
      if (input.startsWith(prefix)) {
        if (!bestMatch || prefix.length > bestMatch.prefixLen) {
          bestMatch = { chainId: chain.id, prefixLen: prefix.length };
        }
      }
    }
  }

  return bestMatch?.chainId ?? null;
}
