import { PageHeader, RealTimeBadge } from "@/components/shared";
import { LocalActionHistoryTable } from "./LocalActionHistoryTable";
import { TxStatusChecker } from "./TxStatusChecker";

export function TransactionsPage() {
  return (
    <div>
      <PageHeader
        title="Transaction History"
        description="Review local app-created actions and check any Pharos transaction status from real RPC data."
        right={<RealTimeBadge />}
      />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <LocalActionHistoryTable />
        <TxStatusChecker />
      </div>
    </div>
  );
}
