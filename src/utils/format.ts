import { formatEther, formatUnits, parseEther, parseUnits } from "viem";

export function formatBigInt(value: bigint, decimals = 18, maxFractionDigits = 8) {
  const formatted = decimals === 18 ? formatEther(value) : formatUnits(value, decimals);
  const [whole, fraction = ""] = formatted.split(".");
  if (!fraction) return whole;
  const trimmed = fraction.slice(0, maxFractionDigits).replace(/0+$/, "");
  return trimmed ? `${whole}.${trimmed}` : whole;
}

export function parseTokenAmount(value: string, decimals = 18) {
  if (decimals === 18) return parseEther(value);
  return parseUnits(value, decimals);
}

export function shortenAddress(value?: string, visible = 6) {
  if (!value) return "";
  if (value.length <= visible * 2 + 2) return value;
  return `${value.slice(0, visible)}...${value.slice(-4)}`;
}

export function formatDateTime(timestamp: number) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(timestamp));
}
