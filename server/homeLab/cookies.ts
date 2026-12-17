import { parse, serialize } from "cookie";
import { REF_COOKIE_NAME, REF_TOUCH_COOKIE_NAME, REFERRAL_WINDOW_MS, normalizeRefCode } from "../../shared/homeLab";

const COOKIE_MAX_AGE_SECONDS = Math.floor(REFERRAL_WINDOW_MS / 1000);

function cookieOptions(secure: boolean) {
  return {
    maxAge: COOKIE_MAX_AGE_SECONDS,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
  };
}

export function serializeReferralCookies(code: string, firstTouchTs: string, secure: boolean): string[] {
  return [
    serialize(REF_COOKIE_NAME, code, cookieOptions(secure)),
    serialize(REF_TOUCH_COOKIE_NAME, firstTouchTs, cookieOptions(secure)),
  ];
}

export function readReferralCookies(cookieHeader: string | undefined): { code: string | null; firstTouchTs: string | null } {
  if (!cookieHeader) return { code: null, firstTouchTs: null };
  const parsed = parse(cookieHeader);
  const touch = parsed[REF_TOUCH_COOKIE_NAME]?.trim() || null;
  return {
    code: normalizeRefCode(parsed[REF_COOKIE_NAME] ?? null),
    firstTouchTs: touch && !Number.isNaN(Date.parse(touch)) ? new Date(touch).toISOString() : null,
  };
}
