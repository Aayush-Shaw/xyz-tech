"use client";

import { AlertTriangle, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type Props = {
  message: string;
  isSaving: boolean;
  onEdit: () => void;
  onSaveAnyway: () => void;
};

export function ConsistencyWarning({
  message,
  isSaving,
  onEdit,
  onSaveAnyway,
}: Props) {
  return (
    <div
      role="alert"
      className="animate-fade-in space-y-3 rounded-lg border border-warn/40 bg-warn/10 p-3"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="size-4 shrink-0 text-warn" aria-hidden="true" />
        <span className="text-sm font-medium text-fg">Score and comment check</span>
        <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
        <Badge variant="brand">AI</Badge>
      </div>
      <p className="text-sm text-fg">{message}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={isSaving} onClick={onEdit}>
          Edit review
        </Button>
        <Button variant="primary" isLoading={isSaving} onClick={onSaveAnyway}>
          Save anyway
        </Button>
      </div>
    </div>
  );
}
