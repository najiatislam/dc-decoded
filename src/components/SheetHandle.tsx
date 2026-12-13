'use client';

import { useRef } from 'react';

export default function SheetHandle({
  onDismiss,
  label,
}: {
  onDismiss: () => void;
  label: string;
}) {
  const startY = useRef<number | null>(null);
  const didDrag = useRef(false);

  return (
    <button
      type="button"
      aria-label={label}
      className="sheet-handle"
      onPointerDown={(event) => {
        startY.current = event.clientY;
        didDrag.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={(event) => {
        const distance = startY.current === null ? 0 : event.clientY - startY.current;
        startY.current = null;
        if (distance > 48) {
          didDrag.current = true;
          onDismiss();
        }
      }}
      onPointerCancel={() => {
        startY.current = null;
      }}
      onClick={() => {
        if (!didDrag.current) onDismiss();
        didDrag.current = false;
      }}
    >
      <span aria-hidden="true" />
    </button>
  );
}
