import { isActivePartner, normalizeRefCode } from "../../shared/homeLab";
import { chooseWatchAffiliatePartner } from "../../shared/watchAffiliate";
import { getHomeLabLedger, type ReferralLedger } from "../homeLab/ledger";
import { readWatchAffiliateReferralCookies } from "./cookies";
import { getWatchAffiliateLedger, type WatchAffiliateLedger } from "./ledger";

export async function resolveWatchWebinarCheckoutRef(input: {
  email: string;
  requestedCode?: string | null;
  cookieHeader?: string;
  now?: Date;
  partners?: ReferralLedger;
  affiliate?: WatchAffiliateLedger;
}): Promise<{ code: string | null; firstTouchTs: string | null }> {
  const now = input.now ?? new Date();
  const partners = input.partners ?? getHomeLabLedger();
  const affiliate = input.affiliate ?? getWatchAffiliateLedger();
  const cookies = readWatchAffiliateReferralCookies(input.cookieHeader);
  const stored = await affiliate.getReferral(input.email);
  const codes = [stored?.partnerCode, cookies.code, normalizeRefCode(input.requestedCode)];
  const map = new Map<string, NonNullable<Awaited<ReturnType<ReferralLedger["getPartner"]>>>>();
  for (const raw of codes) {
    const code = normalizeRefCode(raw);
    if (!code || map.has(code)) continue;
    const partner = await partners.getPartner(code);
    if (partner) map.set(partner.code, partner);
  }
  const chosen = chooseWatchAffiliatePartner({
    now,
    stored,
    cookieCode: cookies.code,
    cookieFirstTouchTs: cookies.firstTouchTs,
    requestedCode: input.requestedCode ?? null,
    lookup: (code) => map.get(code) ?? null,
  });
  if (!chosen.partner || !isActivePartner(chosen.partner)) {
    return { code: null, firstTouchTs: null };
  }
  return { code: chosen.partner.code, firstTouchTs: chosen.firstTouchTs };
}
