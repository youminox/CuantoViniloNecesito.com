export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/cuantovinilonecesito-chat";

export const OPEN_CHAT_EVENT = "cvn-open-chat";

export function openVinylChat(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToCalculator(opts?: { mode?: "nesting" | "surfaces"; preset?: string }) {
  if (typeof window === "undefined") return;
  if (opts) {
    window.dispatchEvent(new CustomEvent("cvn-select-calculator", { detail: opts }));
  }
  const el = document.getElementById("calculadora-vinilo");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
