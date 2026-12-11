import { useEffect, useRef } from "react";
let lockCount = 0;
let originalOverflow = "";

// Trap focus and restore it to the opener when a modal closes.
/** @param {()=>void} onEscape @returns {import("react").RefObject<HTMLElement|null>} */
export function useDialog(onEscape) {
  const ref = useRef(/** @type {HTMLElement|null} */ (null));
  const escapeRef = useRef(onEscape);
  escapeRef.current = onEscape;
  useEffect(() => {
    const opener = /** @type {HTMLElement|null} */ (document.activeElement);
    if (lockCount++ === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    const panel = ref.current;
    if (!panel)
      return () => {
        if (--lockCount === 0) document.body.style.overflow = originalOverflow;
      };
    /** @returns {HTMLElement[]} */
    const controls = () =>
      /** @type {HTMLElement[]} */ ([
        ...panel.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), [contenteditable="true"], [tabindex="0"]',
        ),
      ]);
    (
      controls().find((el) => el.matches("input")) ||
      controls()[0] ||
      panel
    ).focus();
    const onKey = (event) => {
      if (
        [...document.querySelectorAll('[aria-modal="true"]')].at(-1) !== panel
      )
        return;
      if (event.key === "Escape") {
        event.preventDefault();
        escapeRef.current?.();
      }
      if (event.key !== "Tab") return;
      const items = controls();
      const first = items[0],
        last = items.at(-1);
      if (!items.length) {
        event.preventDefault();
        panel.focus();
      } else {
        const boundary = event.shiftKey ? first : last;
        const destination = event.shiftKey ? last : first;
        if (
          boundary?.matches(":focus") ||
          !panel.contains(document.activeElement)
        ) {
          event.preventDefault();
          destination?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      if (--lockCount === 0) document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, []);
  return ref;
}
