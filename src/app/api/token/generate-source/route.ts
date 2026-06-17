import { NextResponse } from "next/server";
import solc from "solc";
import { generateERC20Source } from "@/services/contracts/erc20-generator.service";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

type SolcOutput = {
  errors?: { severity: "warning" | "error"; formattedMessage: string }[];
  contracts?: Record<
    string,
    Record<
      string,
      {
        abi: unknown[];
        evm: { bytecode: { object: string } };
      }
    >
  >;
};

function compile(contractName: string, source: string) {
  const input = {
    language: "Solidity",
    sources: {
      "GeneratedToken.sol": {
        content: source
      }
    },
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      outputSelection: {
        "*": {
          "*": ["abi", "evm.bytecode"]
        }
      }
    }
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input))) as SolcOutput;
  const errors = output.errors?.filter((item) => item.severity === "error") ?? [];
  if (errors.length) {
    throw new Error(errors.map((item) => item.formattedMessage).join("\n"));
  }

  const compiled = output.contracts?.["GeneratedToken.sol"]?.[contractName];
  if (!compiled?.evm.bytecode.object) {
    throw new Error("Solidity compiler did not return bytecode.");
  }

  return {
    abi: compiled.abi,
    bytecode: `0x${compiled.evm.bytecode.object}`,
    compilerVersion: solc.version()
  };
}

export async function POST(request: Request) {
  const allowed = rateLimit(`token-generate:${getRateLimitKey(request)}`, 20);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const generated = generateERC20Source(body);
    const compiled = compile(generated.contractName, generated.source);
    return NextResponse.json({
      ok: true,
      data: {
        ...generated,
        ...compiled
      }
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Token source generation failed." },
      { status: 500 }
    );
  }
}
