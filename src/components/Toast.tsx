"use client";

import { showToast, useToast } from "@/lib/store";
import { Close } from "./Icons";

export function Toast() {
  const toast = useToast();
  return (
    <div className="toast-area" role="status">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.text}</span>
          {toast.undo && <button onClick={toast.undo}>Undo</button>}
          <button aria-label="Close" onClick={() => showToast(null)}><Close /></button>
        </div>
      )}
    </div>
  );
}
