const INVITE_CODE = /^[a-f0-9]{32}$/;

export function normalizeInviteCode(value: unknown) {
  const code = typeof value === "string" ? value.trim().toLowerCase() : "";
  return INVITE_CODE.test(code) ? code : "";
}

export function guestInvitePath(slug: string, code: string) {
  return `/i/${encodeURIComponent(slug)}?invite=${encodeURIComponent(code)}`;
}
