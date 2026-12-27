/** Studio owner accounts, from OWNER_EMAILS. These accounts can publish without checkout. */
export function ownerEmails(value = process.env.OWNER_EMAILS ?? "") {
  return value
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isSiteOwner(email: string | null | undefined, value = process.env.OWNER_EMAILS ?? "") {
  if (!email) return false;
  return ownerEmails(value).includes(email.trim().toLowerCase());
}
