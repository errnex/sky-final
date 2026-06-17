import { ExternalLink } from "lucide-react";

export function ExplorerLink({ href, label = "View on PharosScan" }: { href: string; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 text-sm font-medium text-pharos-accent hover:underline"
    >
      {label}
      <ExternalLink className="h-4 w-4" />
    </a>
  );
}
