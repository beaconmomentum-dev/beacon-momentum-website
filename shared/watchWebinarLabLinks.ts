/** Display-only links shown after a DIY purchase. Beacon Community enforces access. */
export type WatchLabLink = { label: string; href: string };

export const WATCH_WEBINAR_RETURN_TIER_KEY = "watch_webinar_checkout_return_tier";

export function tierFromConfirmationAmount(amount: number | null | undefined, currency?: string | null): string | null {
  if ((currency ?? "").toLowerCase() !== "usd") return null;
  if (amount === 149700) return "watch_diy_lab";
  if (amount === 199700) return "watch_diy_lab_agents";
  if (amount === 99700) return "watch_only";
  return null;
}

export function watchWebinarLabLinks(tier: string | null | undefined, es: boolean): WatchLabLink[] {
  const suffix = es ? "/es" : "";
  if (tier !== "watch_diy_lab" && tier !== "watch_diy_lab_agents") return [];
  const links: WatchLabLink[] = [
    { label: es ? "Abrir sus materiales del DIY Home Lab" : "Open your DIY Home Lab materials", href: "https://beaconcommunity.net/labs/diy-home-lab" + suffix },
  ];
  if (tier === "watch_diy_lab_agents") {
    links.push({ label: es ? "Abrir sus materiales para construir agentes con seguridad" : "Open your Building Agents Securely materials", href: "https://beaconcommunity.net/labs/building-agents-securely" + suffix });
  }
  return links;
}
