import { HDKey } from "@scure/bip32";
import { base58check, bech32 } from "@scure/base";
import { ripemd160 } from "@noble/hashes/legacy.js";
import { sha256 } from "@noble/hashes/sha2.js";

export type AddressType = "receive" | "change";
export type AddressFormat = "p2wpkh" | "p2pkh";

export interface DerivedAddress {
  address: string;
  path: string;
  publicKey: string;
  type: AddressType;
  format: AddressFormat;
  index: number;
}

export type XpubType = "segwit" | "legacy" | "unknown";

export interface ExtendedKeyInfo {
  type: XpubType;
  network: string | null;
  prefix: string;
}

interface NetworkConfig {
  bech32Prefix?: string;
  p2pkhVersion: number;
  coinType: number;
}

const NETWORKS: Record<string, NetworkConfig> = {
  btc: { bech32Prefix: "bc", p2pkhVersion: 0x00, coinType: 0 },
  ltc: { bech32Prefix: "ltc", p2pkhVersion: 0x30, coinType: 2 },
  doge: { p2pkhVersion: 0x1e, coinType: 3 },
  bch: { p2pkhVersion: 0x00, coinType: 145 },
  dash: { p2pkhVersion: 0x4c, coinType: 5 },
};

const EXTENDED_KEY_PREFIX_MAP: Record<
  string,
  { network: string; type: XpubType }
> = {
  xpub: { network: "btc", type: "legacy" },
  zpub: { network: "btc", type: "segwit" },
  tpub: { network: "btc", type: "legacy" },
  vpub: { network: "btc", type: "segwit" },
  Ltub: { network: "ltc", type: "legacy" },
  Mtub: { network: "ltc", type: "segwit" },
  dgub: { network: "doge", type: "legacy" },
  drkp: { network: "dash", type: "legacy" },
};

const STANDARD_XPUB_PREFIX = new Uint8Array([0x04, 0x88, 0xb2, 0x1e]);

const base58checkCodec = base58check(sha256);

function hash160(publicKey: Uint8Array): Uint8Array {
  return ripemd160(sha256(publicKey));
}

function toBech32Address(hash: Uint8Array, prefix: string): string {
  const words = bech32.toWords(hash);
  words.unshift(0);
  return bech32.encode(prefix, words);
}

function toBase58Address(hash: Uint8Array, version: number): string {
  const payload = new Uint8Array(21);
  payload[0] = version;
  payload.set(hash, 1);
  return base58checkCodec.encode(payload);
}

export function detectExtendedKeyInfo(key: string): ExtendedKeyInfo {
  for (const [prefix, info] of Object.entries(EXTENDED_KEY_PREFIX_MAP)) {
    if (key.startsWith(prefix)) {
      return { type: info.type, network: info.network, prefix };
    }
  }
  return { type: "unknown", network: null, prefix: "" };
}

function normalizeToStandardXpub(key: string): string {
  const decoded = base58checkCodec.decode(key);
  const xpubBytes = new Uint8Array(decoded.length);
  xpubBytes.set(STANDARD_XPUB_PREFIX, 0);
  xpubBytes.set(decoded.slice(4), 4);
  return base58checkCodec.encode(xpubBytes);
}

export interface XpubDerivationResult {
  xpub: string;
  xpubType: XpubType;
  keyInfo: ExtendedKeyInfo;
  addresses: DerivedAddress[];
}

export function deriveAddressesFromXpub(
  xpub: string,
  networkSymbol?: string,
  receiveCount = 20,
  changeCount = 20
): XpubDerivationResult {
  const keyInfo = detectExtendedKeyInfo(xpub);
  const effectiveNetwork = networkSymbol || keyInfo.network || "btc";

  const network = NETWORKS[effectiveNetwork];
  if (!network) {
    throw new Error(`Unsupported network: ${effectiveNetwork}`);
  }

  const xpubType = keyInfo.type;

  let normalizedXpub = xpub;
  if (!xpub.startsWith("xpub") && keyInfo.type !== "unknown") {
    normalizedXpub = normalizeToStandardXpub(xpub);
  }

  const hdKey = HDKey.fromExtendedKey(normalizedXpub);

  const isSegwit = xpubType === "segwit";
  const accountPath = isSegwit
    ? `m/84'/${network.coinType}'/0'`
    : `m/44'/${network.coinType}'/0'`;

  const addresses: DerivedAddress[] = [];

  for (let i = 0; i < receiveCount; i++) {
    const node = hdKey.deriveChild(0).deriveChild(i);
    if (!node.publicKey) throw new Error("Unable to derive public key");

    const hash = hash160(node.publicKey);
    let address: string;
    let format: AddressFormat;

    if (isSegwit && network.bech32Prefix) {
      address = toBech32Address(hash, network.bech32Prefix);
      format = "p2wpkh";
    } else {
      address = toBase58Address(hash, network.p2pkhVersion);
      format = "p2pkh";
    }

    addresses.push({
      address,
      path: `${accountPath}/0/${i}`,
      publicKey: Array.from(node.publicKey)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(""),
      type: "receive",
      format,
      index: i,
    });
  }

  for (let i = 0; i < changeCount; i++) {
    const node = hdKey.deriveChild(1).deriveChild(i);
    if (!node.publicKey) throw new Error("Unable to derive public key");

    const hash = hash160(node.publicKey);
    let address: string;
    let format: AddressFormat;

    if (isSegwit && network.bech32Prefix) {
      address = toBech32Address(hash, network.bech32Prefix);
      format = "p2wpkh";
    } else {
      address = toBase58Address(hash, network.p2pkhVersion);
      format = "p2pkh";
    }

    addresses.push({
      address,
      path: `${accountPath}/1/${i}`,
      publicKey: Array.from(node.publicKey)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(""),
      type: "change",
      format,
      index: i,
    });
  }

  return { xpub, xpubType, keyInfo, addresses };
}

const GAP = 20;

export function calcDeriveCounts(
  tokens: { path: string; transfers: number }[]
): { receiveCount: number; changeCount: number } {
  let maxReceive = -1;
  let maxChange = -1;

  for (const t of tokens) {
    if (t.transfers === 0) continue;
    const parts = t.path.split("/");
    const chain = Number(parts[parts.length - 2]);
    const index = Number(parts[parts.length - 1]);
    if (chain === 0) maxReceive = Math.max(maxReceive, index);
    else if (chain === 1) maxChange = Math.max(maxChange, index);
  }

  return {
    receiveCount: Math.max(GAP, maxReceive + GAP + 1),
    changeCount: Math.max(GAP, maxChange + GAP + 1),
  };
}

export function isOwnAddress(
  address: string,
  isOwnFromApi: boolean | undefined,
  addressMap: Map<string, DerivedAddress>
): boolean {
  if (isOwnFromApi !== undefined) return isOwnFromApi;
  return addressMap.has(address);
}

export function buildAddressMap(
  addresses: DerivedAddress[]
): Map<string, DerivedAddress> {
  const map = new Map<string, DerivedAddress>();
  for (const addr of addresses) {
    map.set(addr.address, addr);
  }
  return map;
}
