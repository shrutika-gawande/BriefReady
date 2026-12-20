import { useEffect, useRef } from 'react';

export function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="br-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="flex justify-between items-center px-5 py-4 border-b border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink)]">
        <b className="text-base font-semibold">{title}</b>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--line-strong)] bg-transparent text-[var(--mut)] px-3 py-1 text-sm font-medium cursor-pointer hover:text-[var(--ink)] hover:border-[var(--mut)]"
        >
          Close ✕
        </button>
      </div>
      <div className="p-5 max-h-[70vh] overflow-auto">{children}</div>
    </dialog>
  );
}
