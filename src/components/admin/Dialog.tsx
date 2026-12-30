"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Close } from "../Icons";

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className="dialog" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="dialog-in">
        <header><h2>{title}</h2><button aria-label="Close" onClick={onClose}><Close /></button></header>
        {children}
      </div>
    </dialog>
  );
}
