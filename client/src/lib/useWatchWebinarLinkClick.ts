import type { MouseEvent } from "react";
import { useLocation } from "wouter";
import { capturePartnerRefFromLocation, withPartnerRef } from "@/lib/partnerRef";
import { getWatchPartnerRef } from "@/lib/watchPartnerRef";

/**
 * Wouter navigates to the href prop, while the partner tracker adds ?ref=
 * directly to the rendered anchor. Follow the rendered anchor so the code
 * stays in the destination URL.
 */
export function useWatchWebinarLinkClick() {
  const [, navigate] = useLocation();
  return (event: MouseEvent<HTMLElement>) => {
    const href = event.currentTarget.getAttribute("href");
    if (!href) return;
    event.preventDefault();
    const parsed = new URL(href, window.location.origin);
    if (parsed.searchParams.has("ref")) {
      navigate(href);
      return;
    }
    navigate(withPartnerRef(href, getWatchPartnerRef()?.code ?? capturePartnerRefFromLocation(window.location.search)));
  };
}
