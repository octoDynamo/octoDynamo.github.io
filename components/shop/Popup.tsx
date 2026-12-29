"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A big window in the middle of the screen. Close it with the cross, Esc, or a click beside it. */
export function Popup({ label, close, onClose, children }: { label: string; close: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
  }, []);
  return (
    <dialog ref={box} className="popup" aria-label={label} onClose={onClose} onClick={(e) => e.target === e.currentTarget && box.current?.close()}>
      <div className="leaf">
        <button type="button" className="btn red shut" onClick={() => box.current?.close()}>{close}<span aria-hidden> ×</span></button>
        {children}
      </div>
    </dialog>
  );
}
