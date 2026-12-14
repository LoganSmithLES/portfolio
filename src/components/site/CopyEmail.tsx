/**
 * "Copy email address" for people whose browser has no mail app set up.
 * The address is still only assembled when the button is pressed (see
 * revealEmail in lib/safety.ts), so it never sits in the page for scrapers.
 * If the clipboard isn't available, the address is shown to copy by hand.
 */
import { useState } from "react";
import { revealEmail } from "../../lib/safety";

/** For running text: "show address", which turns into the address (a mailto link) when pressed. */
export function EmailLink() {
  const [address, setAddress] = useState<string | null>(null);
  if (address) {
    return (
      <a href={`mailto:${address}`} className="link text-ink">
        {address}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => setAddress(revealEmail())} className="link text-ink">
      show address
    </button>
  );
}

export default function CopyEmail({ className = "btn btn-ghost text-[14px]" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "show">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(revealEmail());
      setState("copied");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("show");
    }
  };

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <button type="button" onClick={copy} className={className} aria-live="polite">
        {state === "copied" ? "Address copied" : "Copy email address"}
      </button>
      {state === "show" && <span className="font-mono text-[13px] text-ink select-all">{revealEmail()}</span>}
    </span>
  );
}
