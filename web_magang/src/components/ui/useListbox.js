import { useCallback, useRef, useState } from "react";

const OPEN_KEYS = ["ArrowDown", "ArrowUp", "Enter", " "];

export default function useListbox({ options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const triggerRef = useRef(null);
  const selectedIndex = options.findIndex((option) => option.value === value);

  const openList = useCallback(() => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [selectedIndex]);

  const closeList = useCallback(({ restoreFocus = false } = {}) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const toggleList = useCallback(() => {
    if (open) {
      closeList();
    } else {
      openList();
    }
  }, [open, closeList, openList]);

  const selectAt = useCallback(
    (index) => {
      const option = options[index];
      if (!option) return;
      onChange(option.value);
      closeList({ restoreFocus: true });
    },
    [onChange, options, closeList],
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (!open) {
        if (options.length === 0) return;

        if (OPEN_KEYS.includes(event.key)) {
          event.preventDefault();
          openList();
        }
        return;
      }

      switch (event.key) {
        case "Escape":
          event.preventDefault();
          closeList({ restoreFocus: true });
          return;
        case "Tab":
          closeList();
          return;
        default:
          break;
      }

      if (options.length === 0) return;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setActiveIndex((current) => (current + 1) % options.length);
          break;
        case "ArrowUp":
          event.preventDefault();
          setActiveIndex((current) => (current - 1 + options.length) % options.length);
          break;
        case "Home":
          event.preventDefault();
          setActiveIndex(0);
          break;
        case "End":
          event.preventDefault();
          setActiveIndex(options.length - 1);
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          selectAt(activeIndex);
          break;
        default:
          break;
      }
    },
    [activeIndex, closeList, open, openList, options.length, selectAt],
  );

  return {
    open,
    activeIndex,
    setActiveIndex,
    triggerRef,
    closeList,
    toggleList,
    selectAt,
    handleKeyDown,
  };
}
