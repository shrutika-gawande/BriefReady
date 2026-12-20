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
      <div className="flex justify-between items-center px-5 py-4 bg-[var(--v)] text-[#1A1209]">
        <b className="text-lg">{title}</b>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border-0 bg-black/20 text-[#1A1209] px-3 py-1.5 font-semibold cursor-pointer hover:bg-black/30"
        >
          Close ✕
        </button>
      </div>
      <div className="p-5 max-h-[70vh] overflow-auto">{children}</div>
    </dialog>
  );
}
