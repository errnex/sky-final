# Sailor Pharos Action Agent

Sailor Pharos Action Agent is a Web3 dashboard for Pharos Pacific Mainnet. It helps users connect a wallet, review Pharos market data, ask an AI assistant, read contracts, generate scripts, deploy ERC20 tokens, send PROS or ERC20 transfers, and track real transaction status from Pharos RPC.

The app does not use private keys, seed phrases, hardcoded signers, fake balances, or simulated transaction results. Write actions only happen after the connected wallet approves the transaction.

## Features

- Wallet connection with injected wallet options such as Rabby, MetaMask, OKX Wallet, Trust Wallet, and compatible browser wallets.
- Automatic Pharos Pacific Mainnet chain handling.
- Light and dark theme toggle.
- Pharos Market widget with CoinGecko, custom API, or manual fallback values.
- Sailor Agent chat with multi-provider AI fallback.
- Transaction Copilot for native PROS and ERC20 transfer previews.
- Smart Contract Reader with optional ABI-based read calls.
- Token Launch Assistant for generating, compiling, estimating gas, and deploying ERC20 tokens.
- Batch Payment / Airdrop with table, CSV paste, and CSV upload input.
- Pharos Skill Playground for visual skill execution and previews.
- Contract Script Generator for viem, ethers, web3, and curl snippets.
- Transaction History with automatic RPC refresh from pending to confirmed or failed.

## Pharos Network

```text
Network: Pharos Pacific Mainnet
Chain ID: 1672
RPC URL: https://rpc.pharos.xyz/
Explorer: https://www.pharosscan.xyz/
Native token: PROS
```

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Wagmi
- Viem
- Zustand
- Solc
- Server-side API routes
- Pharos Skill Engine integration

## Requirements

- Node.js 20 or newer
- npm
- Browser wallet extension
- Wallet funded with PROS for gas when testing write actions
- Optional API keys for market data and AI providers

## Setup

Install dependencies:

```bash
npm install
```

Install Pharos Skill Engine for agent workflows:

```bash
npm run skills:add
```

Create local environment file:

```powershell
copy .env.example .env.local
```

Fill the required Pharos values:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_PHAROS_RPC_URL=https://rpc.pharos.xyz/
NEXT_PUBLIC_PHAROS_CHAIN_ID=1672
NEXT_PUBLIC_PHAROS_EXPLORER_URL=https://www.pharosscan.xyz/
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
```

Run development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

### Pharos Market

Recommended CoinGecko setup:

```env
PHAROS_MARKET_COINGECKO_ID=pharos-network
COINGECKO_API_KEY=
PHAROS_MARKET_API_SOURCE=CoinGecko
```

Custom market API setup:

```env
PHAROS_MARKET_API_URL=
PHAROS_MARKET_API_KEY=
PHAROS_MARKET_API_KEY_HEADER=Authorization
PHAROS_MARKET_API_KEY_PREFIX=Bearer
PHAROS_MARKET_API_SOURCE=
```

Manual fallback values:

```env
PHAROS_MARKET_PRICE_USD=
PHAROS_MARKET_CAP_USD=
PHAROS_MARKET_CHANGE_24H_PCT=
PHAROS_MARKET_API_SOURCE=Manual
```

The custom market API can return fields such as `priceUsd`, `price_usd`, `price`, `marketCapUsd`, `market_cap`, `change24hPct`, or `price_change_percentage_24h`.

### Sailor Agent AI

Set at least one provider API key. The app tries configured providers in order and falls back when a provider is missing, rate-limited, or fails.

```env
SAILOR_AGENT_PROVIDER_ORDER=gemini,openrouter,openai,anthropic,deepseek,qwen,groq,mistral,together,cohere,huggingface,cerebras,custom

GEMINI_API_KEY=
OPENROUTER_API_KEY=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
CLAUDE_API_KEY=
DEEPSEEK_API_KEY=
QWEN_API_KEY=
DASHSCOPE_API_KEY=
GROQ_API_KEY=
MISTRAL_API_KEY=
TOGETHER_API_KEY=
COHERE_API_KEY=
HUGGINGFACE_API_KEY=
HF_TOKEN=
CEREBRAS_API_KEY=
CUSTOM_OPENAI_API_KEY=
CUSTOM_OPENAI_BASE_URL=
CUSTOM_OPENAI_MODEL=
```

### Contract Metadata

```env
SOURCIFY_API_URL=https://sourcify.dev/server
FOURBYTE_API_URL=https://www.4byte.directory/api/v1
```

Verification UI is intentionally conservative. It does not show fake verification success unless a real verification backend is implemented.

## Routes

- `/dashboard/sailor-agent`
- `/dashboard/transaction-copilot`
- `/dashboard/contract-reader`
- `/dashboard/token-launch`
- `/dashboard/batch-payment`
- `/dashboard/skill-playground`
- `/dashboard/script-generator`
- `/dashboard/transactions`

## Safety Flow

Every write action follows this flow:

1. User fills a command or form.
2. App validates address, amount, and parameters.
3. App checks wallet balance from Pharos RPC.
4. App estimates gas from Pharos RPC.
5. App shows a preview.
6. User clicks confirm in the UI.
7. Wallet extension opens.
8. Transaction is sent only after wallet approval.
9. App stores the tx hash locally and refreshes status from RPC.

## Manual Smoke Test

1. Connect wallet.
2. Switch or approve Pharos Pacific Mainnet.
3. Confirm the app shows `Welcome 0x...`.
4. Open Pharos Market and check that price, market cap, and 24h change load.
5. Ask Sailor Agent: `Explain how to safely send PROS on Pharos.`
6. Open Transaction Copilot and prepare a tiny PROS transfer.
7. Open Smart Contract Reader and analyze a deployed ERC20 contract.
8. Open Token Launch Assistant and generate ERC20 source plus gas estimate.
9. Open Batch Payment / Airdrop and validate one CSV row.
10. Open Pharos Skill Playground and run `Check Balance`.
11. Open Contract Script Generator and generate a `balanceOf` script.
12. Open Transaction History and confirm pending transactions update to confirmed or failed.

## Production

Check TypeScript:

```bash
npm run typecheck
```

Build:

```bash
npm run build
```

Start production server:

```bash
npm run start
```

## GitHub Notes

Do not commit `.env.local`, `.env`, `.next`, `node_modules`, `dist`, `out`, or `*.tsbuildinfo`. The included `.gitignore` already excludes them.

API keys must stay in `.env.local` or the deployment platform secret manager.
