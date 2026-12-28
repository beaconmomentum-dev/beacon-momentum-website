import { parse, serialize } from "cookie";
import {
  WATCH_AFFILIATE_REF_COOKIE,
  WATCH_AFFILIATE_SESSION_COOKIE,
  WATCH_AFFILIATE_SESSION_TTL_MS,
  WATCH_AFFILIATE_TOUCH_COOKIE,
  WATCH_AFFILIATE_WINDOW_MS,
  normalizeRefCode,
} from "../../shared/watchAffiliate";

const REF_MAX_AGE_SECONDS = Math.floor(WATCH_AFFILIATE_WINDOW_MS / 1000);
const SESSION_MAX_AGE_SECONDS = Math.floor(WATCH_AFFILIATE_SESSION_TTL_MS / 1000);

function cookieOptions(secure: boolean, maxAge: number) {
  return {
    maxAge,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
  };
}

export function serializeWatchAffiliateReferralCookies(code: string, firstTouchTs: string, secure: boolean): string[] {
  return [
    serialize(WATCH_AFFILIATE_REF_COOKIE, code, cookieOptions(secure, REF_MAX_AGE_SECONDS)),
    serialize(WATCH_AFFILIATE_TOUCH_COOKIE, firstTouchTs, cookieOptions(secure, REF_MAX_AGE_SECONDS)),
  ];
}

export function readWatchAffiliateReferralCookies(cookieHeader: string | undefined): {
  code: string | null;
  firstTouchTs: string | null;
} {
  if (!cookieHeader) return { code: null, firstTouchTs: null };
  const parsed = parse(cookieHeader);
  const touch = parsed[WATCH_AFFILIATE_TOUCH_COOKIE]?.trim() || null;
  return {
    code: normalizeRefCode(parsed[WATCH_AFFILIATE_REF_COOKIE] ?? null),
    firstTouchTs: touch && !Number.isNaN(Date.parse(touch)) ? new Date(touch).toISOString() : null,
  };
}

export function serializeWatchAffiliateSessionCookie(token: string, secure: boolean): string {
  return serialize(WATCH_AFFILIATE_SESSION_COOKIE, token, cookieOptions(secure, SESSION_MAX_AGE_SECONDS));
}

export function clearWatchAffiliateSessionCookie(secure: boolean): string {
  return serialize(WATCH_AFFILIATE_SESSION_COOKIE, "", { ...cookieOptions(secure, 0), maxAge: 0 });
}

export function readWatchAffiliateSessionCookie(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const parsed = parse(cookieHeader);
  const token = parsed[WATCH_AFFILIATE_SESSION_COOKIE]?.trim() || "";
  return token || null;
}
