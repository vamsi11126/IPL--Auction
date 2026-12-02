import React, { useEffect } from "react";
import { Trash2, X, Loader2 } from "lucide-react";

const ConfirmDialog = ({
  isOpen,
  title = "Are you sure?",
  description,
  detail,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (loading) return;
      if (e.key === "Escape") onCancel?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onCancel, onConfirm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#060B19]/85 backdrop-blur-sm"
        onClick={() => !loading && onCancel?.()}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-sm bg-[#0B1224] border border-white/10 rounded-2xl p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={() => !loading && onCancel?.()}
          aria-label="Close dialog"
          className="absolute top-4 right-4 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-11 h-11 rounded-full bg-red-500/10 border border-red-500/25 flex items-center justify-center mb-3">
            <Trash2 className="w-5 h-5 text-red-400" />
          </div>

          <h3 className="text-base font-bold text-white">{title}</h3>

          {description && (
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{description}</p>
          )}

          {detail && (
            <div className="mt-3 w-full px-3 py-2 rounded-xl bg-[#060B19] border border-white/[0.07]">
              <span className="text-xs font-mono font-semibold text-slate-200">{detail}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 mt-6">
          <button
            type="button"
            autoFocus
            onClick={() => !loading && onCancel?.()}
            disabled={loading}
            className="flex-1 h-10 rounded-xl bg-[#101A33] border border-white/10 text-slate-200 hover:text-white text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => !loading && onConfirm?.()}
            disabled={loading}
            className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
