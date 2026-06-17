import { WarningBox } from "@/components/shared";

export function WriteActionWarning() {
  return (
    <WarningBox>
      Write action skills only prepare previews here. Actual sending, deployment, or batch execution must still be approved in the connected wallet.
    </WarningBox>
  );
}
