"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/shared";

export function DownloadScriptButton({ filename, content }: { filename: string; content: string }) {
  function download() {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" variant="secondary" onClick={download}>
      <Download className="mr-2 h-4 w-4" />
      Download
    </Button>
  );
}
