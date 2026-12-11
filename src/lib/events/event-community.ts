import type { SidebarCommunity } from "@/types/community";

const GENERIC_COMMUNITY_LABEL = "Community";

export function isGenericCommunityLabel(name: string | null | undefined): boolean {
  if (!name?.trim()) return true;
  return name.trim().toLowerCase() === GENERIC_COMMUNITY_LABEL.toLowerCase();
}

function normalizeCommunityId(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === "string") {
    const t = value.trim();
    return t.length > 0 ? t : null;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return null;
}

function communityNameFromRecord(record: Record<string, unknown>): string | null {
  for (const key of ["name", "title", "community_name"]) {
    const raw = record[key];
    if (typeof raw === "string" && raw.trim()) return raw.trim();
  }
  return null;
}

export function extractCommunityFromEventRow(row: Record<string, unknown>): {
  id: string | null;
  name: string | null;
} {
  let id: string | null =
    normalizeCommunityId(row.community_id) ??
    normalizeCommunityId(row.communityId) ??
    normalizeCommunityId(row.group_id) ??
    normalizeCommunityId(row.group);

  if (!id) {
    const community = row.community;
    if (typeof community === "string" || typeof community === "number") {
      id = normalizeCommunityId(community);
    } else if (community && typeof community === "object") {
      const c = community as Record<string, unknown>;
      id =
        normalizeCommunityId(c.id) ??
        normalizeCommunityId(c.community_id) ??
        normalizeCommunityId(c.uuid);
    }
  }

  let name: string | null =
    typeof row.community_name === "string" && row.community_name.trim()
      ? row.community_name.trim()
      : null;

  if (!name && row.community && typeof row.community === "object") {
    name = communityNameFromRecord(row.community as Record<string, unknown>);
  }
  if (!name && row.group && typeof row.group === "object") {
    name = communityNameFromRecord(row.group as Record<string, unknown>);
    if (!id) {
      id = normalizeCommunityId((row.group as Record<string, unknown>).id);
    }
  }

  return { id, name };
}

function idsMatch(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function resolveEventCommunityLabel(
  communityId: string | null | undefined,
  communityName: string | null | undefined,
  memberships: SidebarCommunity[],
): string {
  if (communityId) {
    const member = memberships.find(
      (m) => idsMatch(m.id, communityId) || idsMatch(m.slug, communityId),
    );
    if (member?.name) return member.name;
  }
  if (communityName && !isGenericCommunityLabel(communityName)) {
    return communityName.trim();
  }
  if (communityId) {
    const member = memberships.find(
      (m) => m.slug === communityId || idsMatch(m.id, communityId),
    );
    if (member?.name) return member.name;
  }
  return communityName?.trim() || GENERIC_COMMUNITY_LABEL;
}
