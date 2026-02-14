export function formatAmount(satoshis: string, decimals: number): string {
  if (!satoshis || satoshis === "0") return "0";

  const negative = satoshis.startsWith("-");
  const abs = negative ? satoshis.slice(1) : satoshis;
  const padded = abs.padStart(decimals + 1, "0");
  const intPart = padded.slice(0, padded.length - decimals);
  const fracPart = padded.slice(padded.length - decimals).replace(/0+$/, "");

  const intFormatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = negative ? "-" : "";

  return fracPart
    ? `${sign}${intFormatted}.${fracPart}`
    : `${sign}${intFormatted}`;
}

export function shortenHash(hash: string, chars = 8): string {
  if (hash.length <= chars * 2 + 3) return hash;
  return `${hash.slice(0, chars)}...${hash.slice(-chars)}`;
}

export function formatTimestamp(unix: number): string {
  return new Date(unix * 1000).toLocaleString();
}
