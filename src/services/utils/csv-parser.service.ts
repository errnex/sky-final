import type { BatchRecipient } from "@/types/batch-payment";

export function parseRecipientsCsv(csv: string): BatchRecipient[] {
  return csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line, index) => {
      if (index !== 0) return true;
      return !/^address\s*[,;\t ]+\s*amount/i.test(line);
    })
    .map((line, index) => {
      const parts = line.includes(",")
        ? line.split(",").map((item) => item.trim())
        : line.split(/\s+/).map((item) => item.trim());
      const [address = "", amount = "", ...labelParts] = parts;
      const label = labelParts.join(" ").trim();
      return {
        id: `csv-${index}-${address}`,
        address,
        amount,
        label
      };
    });
}
