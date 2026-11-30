import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const GAP = 8;
const EDGE = 12;

export default function Popover({
  open,
  anchorRef,
  onClose,
  children,
  align = "start",
  matchAnchorWidth = false,
  width,
  className = "",
}) {
  const panelRef = useRef(null);
  const [position, setPosition] = useState(null);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;

    const anchorRect = anchor.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const spaceBelow = window.innerHeight - anchorRect.bottom - GAP;
    const spaceAbove = anchorRect.top - GAP;
    const openUp = panelRect.height > spaceBelow && spaceAbove > spaceBelow;
    const top = openUp
      ? Math.max(EDGE, anchorRect.top - panelRect.height - GAP)
      : Math.min(anchorRect.bottom + GAP, window.innerHeight - panelRect.height - EDGE);
    const desiredLeft = align === "end" ? anchorRect.right - panelRect.width : anchorRect.left;
    const left = Math.min(
      Math.max(EDGE, desiredLeft),
      Math.max(EDGE, window.innerWidth - panelRect.width - EDGE),
    );
    const nextWidth = width ?? (matchAnchorWidth ? anchorRect.width : undefined);

    setPosition((current) => {
      if (
        current &&
        current.top === top &&
        current.left === left &&
        current.width === nextWidth
      ) {
        return current;
      }

      return { top, left, width: nextWidth };
    });
  }, [align, anchorRef, matchAnchorWidth, width]);

  useLayoutEffect(() => {
    if (!open) return;

    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (panelRef.current?.contains(event.target)) return;
      if (anchorRef.current?.contains(event.target)) return;
      onClose();
    };

    const handleReflow = () => updatePosition();
    const panel = panelRef.current;
    const resizeObserver =
      panel && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleReflow)
        : null;

    if (panel) resizeObserver?.observe(panel);

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleReflow);
    window.addEventListener("scroll", handleReflow, true);

    return () => {
      resizeObserver?.disconnect();
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleReflow);
      window.removeEventListener("scroll", handleReflow, true);
    };
  }, [open, anchorRef, onClose, updatePosition]);

  if (!open) return null;

  return createPortal(
    <div
      ref={panelRef}
      style={{
        position: "fixed",
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        width: position?.width,
        maxWidth: "calc(100vw - 24px)",
        visibility: position ? "visible" : "hidden",
      }}
      className={`z-[80] ${className}`}
    >
      {children}
    </div>,
    document.body,
  );
}
