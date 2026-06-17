import { createPublicClient, http } from "viem";
import { pharosPacific } from "@/config/chains";

export const pharosPublicClient = createPublicClient({
  chain: pharosPacific,
  transport: http(pharosPacific.rpcUrls.default.http[0], {
    timeout: 15_000,
    retryCount: 1
  })
});
