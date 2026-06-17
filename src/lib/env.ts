export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  pharosRpcUrl: process.env.NEXT_PUBLIC_PHAROS_RPC_URL ?? "https://rpc.pharos.xyz/",
  pharosChainId: Number(process.env.NEXT_PUBLIC_PHAROS_CHAIN_ID ?? 1672),
  pharosExplorerUrl: process.env.NEXT_PUBLIC_PHAROS_EXPLORER_URL ?? "https://www.pharosscan.xyz/",
  walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID,
  geminiApiKey: process.env.GEMINI_API_KEY,
  pharosSkillEngineEnabled: process.env.PHAROS_SKILL_ENGINE_ENABLED !== "false",
  pharosSkillEnginePath: process.env.PHAROS_SKILL_ENGINE_PATH,
  pharosSkillEngineRepo:
    process.env.PHAROS_SKILL_ENGINE_REPO ?? "https://github.com/PharosNetwork/pharos-skill-engine",
  sourcifyApiUrl: process.env.SOURCIFY_API_URL,
  fourbyteApiUrl: process.env.FOURBYTE_API_URL
};
