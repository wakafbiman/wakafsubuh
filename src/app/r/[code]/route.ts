import { NextRequest, NextResponse } from "next/server";
import {
  normalizeReferralCode,
  REFERRAL_COOKIE_MAX_AGE,
  REFERRAL_COOKIE_NAME,
} from "@/lib/referral";

/**
 * GET /r/[code]
 * Short referral link for Wakaf Subuh volunteers (e.g. /r/WSC001-101).
 * Sets/overwrites the 7-day ws_ref cookie (last-click wins) and redirects to the donation form.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const { code: rawCode } = await context.params;
  const code = normalizeReferralCode(rawCode);

  const program = request.nextUrl.searchParams.get("program");
  const amount = request.nextUrl.searchParams.get("amount");

  const targetUrl = request.nextUrl.clone();
  targetUrl.search = "";

  if (program && /^[a-z0-9-]+$/i.test(program)) {
    targetUrl.pathname = `/program/${encodeURIComponent(program)}`;
  } else {
    targetUrl.pathname = "/";
  }

  if (amount && /^\d+$/.test(amount)) {
    targetUrl.searchParams.set("amount", amount);
  }
  if (code) {
    targetUrl.searchParams.set("ref", code);
  }
  targetUrl.hash = "form-wakaf";

  const response = NextResponse.redirect(targetUrl);
  if (code) {
    response.cookies.set(REFERRAL_COOKIE_NAME, code, {
      maxAge: REFERRAL_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}
