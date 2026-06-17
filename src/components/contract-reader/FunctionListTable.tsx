import type { ContractFunctionInfo } from "@/types/contract";
import { Badge, SoftCard } from "@/components/shared";

export function FunctionListTable({
  title,
  functions
}: {
  title: string;
  functions: ContractFunctionInfo[];
}) {
  return (
    <SoftCard>
      <h3 className="font-semibold text-pharos-ink">{title}</h3>
      {functions.length === 0 ? (
        <p className="mt-3 text-sm text-pharos-muted">No functions available from the supplied ABI.</p>
      ) : (
        <div className="mt-4 overflow-x-auto pharos-scrollbar">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-pharos-line text-xs uppercase text-pharos-muted">
              <tr>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Inputs</th>
                <th className="py-2 pr-4">Outputs</th>
                <th className="py-2">Mode</th>
              </tr>
            </thead>
            <tbody>
              {functions.map((fn) => (
                <tr key={`${fn.kind}-${fn.name}-${fn.inputs.length}`} className="border-b border-gray-100">
                  <td className="py-3 pr-4 font-medium text-pharos-ink">{fn.name}</td>
                  <td className="py-3 pr-4 text-pharos-muted">
                    {fn.inputs.map((input) => `${input.name}: ${input.type}`).join(", ") || "-"}
                  </td>
                  <td className="py-3 pr-4 text-pharos-muted">
                    {fn.outputs.map((output) => `${output.name}: ${output.type}`).join(", ") || "-"}
                  </td>
                  <td className="py-3">
                    <Badge tone={fn.kind === "read" ? "blue" : "amber"}>{fn.kind}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SoftCard>
  );
}
