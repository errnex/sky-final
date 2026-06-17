"use client";

import { useState } from "react";
import type { Abi, Address } from "viem";
import { Button, Field, Input, SoftCard, Textarea } from "@/components/shared";
import { readContractFunction, formatContractError } from "@/services/blockchain/contract.service";
import { toJsonSafe } from "@/utils/json";

export function ReadFunctionExecutor({ address, abi }: { address?: Address; abi?: Abi }) {
  const [functionName, setFunctionName] = useState("");
  const [args, setArgs] = useState("[]");
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [isReading, setIsReading] = useState(false);

  async function execute() {
    if (!address || !abi) return;
    setIsReading(true);
    setResult(undefined);
    setError(undefined);
    try {
      const parsedArgs = args.trim() ? JSON.parse(args) : [];
      if (!Array.isArray(parsedArgs)) throw new Error("Arguments must be a JSON array.");
      const output = await readContractFunction({
        address,
        abi,
        functionName,
        args: parsedArgs
      });
      setResult(JSON.stringify(toJsonSafe(output), null, 2));
    } catch (err) {
      setError(formatContractError(err));
    } finally {
      setIsReading(false);
    }
  }

  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">Read function executor</h3>
      <div className="mt-4 grid gap-4">
        <Field label="Function name">
          <Input value={functionName} onChange={(event) => setFunctionName(event.target.value)} placeholder="balanceOf" />
        </Field>
        <Field label="Parameters JSON array">
          <Textarea rows={3} value={args} onChange={(event) => setArgs(event.target.value)} placeholder='["0x..."]' />
        </Field>
        <Button type="button" onClick={execute} disabled={!address || !abi || !functionName || isReading}>
          {isReading ? "Reading..." : "Execute read-only call"}
        </Button>
        {result ? <pre className="overflow-x-auto rounded-md bg-gray-950 p-4 text-xs text-gray-50 pharos-scrollbar">{result}</pre> : null}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </div>
    </SoftCard>
  );
}
