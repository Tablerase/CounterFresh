import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import DeleteIcon from "@/components/DeleteIcon/DeleteIcon.tsx";

export interface CloseButtonProps {
  class?: string;
  position?: "fixed" | "inline";
  size?: number;
}

export default function CloseButton({
  class: className = "",
  position = "fixed",
  size = 32,
}: CloseButtonProps) {
  const isClosing = useSignal(false);
  const isDesktop = useSignal(false);

  useEffect(() => {
    if (isTauri()) {
      isDesktop.value = true;
    }
  }, []);

  async function handleClose() {
    if (isClosing.value) return;
    isClosing.value = true;

    if (isTauri()) {
      try {
        await getCurrentWindow().close();
        return;
      } catch (e) {
        console.warn("Failed to close via Tauri window API:", e);
      }
    }

    try {
      globalThis.close();
    } catch {
      // Ignored if blocked by browser sandbox
    }

    setTimeout(() => {
      isClosing.value = false;
    }, 1500);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }
    globalThis.addEventListener("keydown", handleKeyDown);
    return () => globalThis.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Hide the close button when running in a standard browser tab
  if (!isDesktop.value) {
    return null;
  }

  const positionClass = position === "fixed"
    ? "fixed top-4 right-4 z-50"
    : "relative";

  return (
    <div class={`${positionClass} ${className}`}>
      <button
        id="close-app-window-button"
        type="button"
        onClick={handleClose}
        disabled={isClosing.value}
        aria-label="Close Application Window"
        title="Close Window (Esc)"
        class={`p-1 cursor-pointer transition-transform duration-200 focus:outline-none select-none ${
          isClosing.value
            ? "opacity-50 cursor-wait"
            : "hover:scale-125 active:scale-95"
        }`}
      >
        <DeleteIcon width={size} height={size} />
      </button>
    </div>
  );
}
