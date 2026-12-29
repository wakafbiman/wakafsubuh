export const REFERRAL_COOKIE_NAME = "ws_ref";
export const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface ActiveReferralInfo {
  code: string;
  fullName: string;
  teamName: string;
}

export function normalizeReferralCode(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 32);
}

/**
 * Extracts the leading letter and numeric team ID from a team name such as "C101" or "B-204".
 * Example: "C101" -> { letter: "C", teamNumber: "101", normalizedTeam: "C101" }
 */
export function parseTeamName(teamName: string): {
  letter: string;
  teamNumber: string;
  normalizedTeam: string;
} | null {
  const cleaned = teamName.trim().toUpperCase().replace(/\s+/g, "");
  const match = cleaned.match(/([A-Z])-?(\d+)/);
  if (!match) return null;
  const letter = match[1];
  const teamNumber = match[2];
  return {
    letter,
    teamNumber,
    normalizedTeam: `${letter}${teamNumber}`,
  };
}

/**
 * Builds the official Wakaf Subuh volunteer code:
 * WS + [Team Letter] + [3-digit member number] + "-" + [Team Number]
 * Example: team "C101", member 1 -> "WSC001-101"
 */
export function buildVolunteerCode(
  teamName: string,
  memberSequence: number,
): string | null {
  const parsed = parseTeamName(teamName);
  if (!parsed || memberSequence < 1) return null;
  const paddedSeq = String(memberSequence).padStart(3, "0");
  return `WS${parsed.letter}${paddedSeq}-${parsed.teamNumber}`;
}

/**
 * Extracts the numeric volunteer sequence (e.g., 1 from "WSC001-101") for a given team.
 */
export function extractMemberSequence(
  code: string,
  teamName: string,
): number | null {
  const parsed = parseTeamName(teamName);
  if (!parsed) return null;
  const regex = new RegExp(`^WS${parsed.letter}(\\d+)-${parsed.teamNumber}$`);
  const match = normalizeReferralCode(code).match(regex);
  if (!match) return null;
  return Number.parseInt(match[1], 10);
}
