"use client";

import { RefreshCw } from "lucide-react";

export interface AdminRefreshButtonProps {
  onClick: () => void;
  loading?: boolean;
  className?: string;
}

/**
 * Shared responsive Refresh icon-and-label button for admin management toolbars.
 */
export default function AdminRefreshButton({
  onClick,
  loading = false,
  className = "",
}: AdminRefreshButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-border-default bg-clean-white px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-text-secondary hover:bg-mist-gray transition-colors cursor-pointer disabled:opacity-60 ${className}`}
    >
      <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
      <span className="hidden sm:inline">Refresh</span>
    </button>
  );
}
