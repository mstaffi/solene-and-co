import { randomBytes } from "crypto";
import { normalizeContent } from "./content";
import { check, db, required } from "./db";
import { normalizeInviteCode } from "./invite";
import type { Guest, Invitation, InvitationContent, Order, Plan, Rsvp } from "./types";

type InvitationRow = {
  id: string;
  slug: string;
  profile_id: string;
  template_id: string;
  status: Invitation["status"];
  plan: Plan | null;
  content: InvitationContent;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

type OrderRow = {
  id: string;
  profile_id: string;
  invitation_id: string;
  plan: Plan;
  amount_cents: number;
  currency: string;
  status: Order["status"];
  provider: Order["provider"];
  stripe_session_id: string | null;
  etsy_receipt_id?: string | null;
  created_at: string;
  paid_at: string | null;
};

type RsvpRow = {
  id: string;
  invitation_id: string;
  guest_name: string;
  attending: Rsvp["attending"];
  guests_count: number;
  meal: Rsvp["meal"];
  dietary: string;
  message: string;
  created_at: string;
};

type GuestRow = {
  id: string;
  invitation_id: string;
  name: string;
  email: string;
  party_size: number;
  invite_code: string | null;
  created_at: string;
};

function toInvitation(row: InvitationRow): Invitation {
  return {
    id: row.id,
    slug: row.slug,
    ownerId: row.profile_id,
    templateId: row.template_id,
    status: row.status,
    plan: row.plan ?? undefined,
    content: normalizeContent(row.content),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at ?? undefined,
  };
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.profile_id,
    invitationId: row.invitation_id,
    plan: row.plan,
    amountCents: row.amount_cents,
    currency: row.currency,
    status: row.status,
    provider: row.provider,
    stripeSessionId: row.stripe_session_id ?? undefined,
    etsyReceiptId: row.etsy_receipt_id ?? undefined,
    createdAt: row.created_at,
    paidAt: row.paid_at ?? undefined,
  };
}

function toRsvp(row: RsvpRow): Rsvp {
  return {
    id: row.id,
    invitationId: row.invitation_id,
    guestName: row.guest_name,
    attending: row.attending,
    guestsCount: row.guests_count,
    meal: row.meal,
    dietary: row.dietary ?? "",
    message: row.message,
    createdAt: row.created_at,
  };
}

function toGuest(row: GuestRow): Guest {
  return {
    id: row.id,
    invitationId: row.invitation_id,
    name: row.name,
    email: row.email,
    partySize: row.party_size,
    inviteCode: row.invite_code ?? "",
    createdAt: row.created_at,
  };
}

function newInviteCode() {
  return randomBytes(16).toString("hex");
}

async function withInviteCode(row: GuestRow): Promise<GuestRow> {
  if (normalizeInviteCode(row.invite_code)) return row;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const invite_code = newInviteCode();
    const updated = check(
      await db()
        .from("guests")
        .update({ invite_code })
        .eq("id", row.id)
        .select("*")
        .maybeSingle<GuestRow>(),
    );
    if (updated?.invite_code) return updated;
  }
  throw new Error("Could not create a private invitation link.");
}

const UNIQUE_VIOLATION = "23505";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

export async function listInvitationsForOwner(ownerId: string) {
  const rows = required(
    await db()
      .from("invitations")
      .select("*")
      .eq("profile_id", ownerId)
      .order("updated_at", { ascending: false })
      .returns<InvitationRow[]>(),
  );
  return rows.map(toInvitation);
}

export async function getOwnedInvitation(id: string, ownerId: string) {
  if (!isUuid(id)) return null;
  const row = check(
    await db()
      .from("invitations")
      .select("*")
      .eq("id", id)
      .eq("profile_id", ownerId)
      .maybeSingle<InvitationRow>(),
  );
  return row ? toInvitation(row) : null;
}

export async function getPublishedInvitation(slug: string) {
  const row = check(
    await db()
      .from("invitations")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle<InvitationRow>(),
  );
  return row ? toInvitation(row) : null;
}

export async function saveInvitation(params: {
  ownerId: string;
  templateId: string;
  content: InvitationContent;
  invitationId?: string;
}) {
  const now = new Date().toISOString();

  if (params.invitationId) {
    const existing = await getOwnedInvitation(params.invitationId, params.ownerId);
    if (!existing) return null;
    const content =
      existing.plan === "essential" ? { ...params.content, rsvpEnabled: false } : params.content;
    const row = required(
      await db()
        .from("invitations")
        .update({ template_id: params.templateId, content, updated_at: now })
        .eq("id", existing.id)
        .eq("profile_id", params.ownerId)
        .select("*")
        .single<InvitationRow>(),
    );
    return toInvitation(row);
  }

  const { first, second } = params.content.couple;
  const names = [first, second].filter(Boolean).map((name) => name.split(" ")[0]);
  const base = slugify(names.join("-and-")) || "invitation";

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = `${base}-${inviteCode()}`;
    const result = await db()
      .from("invitations")
      .insert({
        slug,
        profile_id: params.ownerId,
        template_id: params.templateId,
        status: "draft",
        content: params.content,
      })
      .select("*")
      .single<InvitationRow>();
    if (result.error?.code === UNIQUE_VIOLATION) continue;
    return toInvitation(required(result));
  }
  throw new Error("Could not find a free invitation link.");
}

function inviteCode() {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(6), (byte) => alphabet[byte % alphabet.length]).join("");
}

/** Records the plan without publishing. Used after a verified payment or an owner grant. */
export async function unlockInvitation(invitationId: string, plan: Plan) {
  const row = check(
    await db().from("invitations").select("*").eq("id", invitationId).maybeSingle<InvitationRow>(),
  );
  if (!row) return null;
  const content = normalizeContent(row.content);
  const updated = required(
    await db()
      .from("invitations")
      .update({
        plan,
        content: { ...content, rsvpEnabled: plan === "essential" ? false : content.rsvpEnabled },
        updated_at: new Date().toISOString(),
      })
      .eq("id", invitationId)
      .select("*")
      .single<InvitationRow>(),
  );
  return toInvitation(updated);
}

export async function setPublished(invitationId: string, ownerId: string, published: boolean) {
  const existing = await getOwnedInvitation(invitationId, ownerId);
  if (!existing) return { error: "Invitation not found." } as const;
  if (published && !existing.plan) return { error: "Payment is required before publishing." } as const;
  const now = new Date().toISOString();
  const row = required(
    await db()
      .from("invitations")
      .update({
        status: published ? "published" : "draft",
        published_at: published ? existing.publishedAt ?? now : existing.publishedAt ?? null,
        updated_at: now,
      })
      .eq("id", invitationId)
      .eq("profile_id", ownerId)
      .select("*")
      .single<InvitationRow>(),
  );
  return { invitation: toInvitation(row) } as const;
}

export async function createOrder(
  order: Omit<Order, "id" | "createdAt" | "status"> & { status?: Order["status"]; paidAt?: string },
) {
  const values = {
    profile_id: order.userId,
    invitation_id: order.invitationId,
    plan: order.plan,
    amount_cents: order.amountCents,
    currency: order.currency,
    provider: order.provider,
    stripe_session_id: order.stripeSessionId ?? null,
    status: order.status ?? "pending",
    paid_at: order.paidAt ?? null,
    ...(order.etsyReceiptId ? { etsy_receipt_id: order.etsyReceiptId } : {}),
  };
  const first = await db().from("orders").insert(values).select("*").single<OrderRow>();
  if (first.error && order.etsyReceiptId && /etsy_receipt_id|orders_provider_check/.test(first.error.message)) {
    const { etsy_receipt_id: _receipt, ...legacy } = values;
    void _receipt;
    const retry = await db()
      .from("orders")
      .insert({ ...legacy, provider: "test" })
      .select("*")
      .single<OrderRow>();
    if (retry.error?.code === UNIQUE_VIOLATION) {
      const duplicate = new Error("This Etsy order is already claimed.") as Error & { code?: string };
      duplicate.code = UNIQUE_VIOLATION;
      throw duplicate;
    }
    return toOrder(required(retry));
  }
  if (first.error?.code === UNIQUE_VIOLATION) {
    const duplicate = new Error("This Etsy order is already claimed.") as Error & { code?: string };
    duplicate.code = UNIQUE_VIOLATION;
    throw duplicate;
  }
  return toOrder(required(first));
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<Order, "status" | "paidAt" | "stripeSessionId">>,
) {
  const values: Partial<OrderRow> = {};
  if (patch.status) values.status = patch.status;
  if (patch.paidAt) values.paid_at = patch.paidAt;
  if (patch.stripeSessionId) values.stripe_session_id = patch.stripeSessionId;
  const row = check(
    await db().from("orders").update(values).eq("id", id).select("*").maybeSingle<OrderRow>(),
  );
  return row ? toOrder(row) : null;
}

export async function findOrder(filter: {
  id?: string;
  userId?: string;
  invitationId?: string;
  stripeSessionId?: string;
}) {
  if ((filter.id && !isUuid(filter.id)) || (filter.invitationId && !isUuid(filter.invitationId))) {
    return null;
  }
  let query = db().from("orders").select("*");
  if (filter.id) query = query.eq("id", filter.id);
  if (filter.userId) query = query.eq("profile_id", filter.userId);
  if (filter.invitationId) query = query.eq("invitation_id", filter.invitationId);
  if (filter.stripeSessionId) query = query.eq("stripe_session_id", filter.stripeSessionId);
  const row = check(await query.limit(1).maybeSingle<OrderRow>());
  return row ? toOrder(row) : null;
}

export async function addRsvp(rsvp: Omit<Rsvp, "id" | "createdAt">) {
  const row = required(
    await db()
      .from("rsvps")
      .insert({
        invitation_id: rsvp.invitationId,
        guest_name: rsvp.guestName,
        attending: rsvp.attending,
        guests_count: rsvp.guestsCount,
        meal: rsvp.meal,
        dietary: rsvp.dietary,
        message: rsvp.message,
      })
      .select("*")
      .single<RsvpRow>(),
  );
  return toRsvp(row);
}

export async function listRsvps(invitationId: string) {
  const rows = required(
    await db()
      .from("rsvps")
      .select("*")
      .eq("invitation_id", invitationId)
      .order("created_at", { ascending: false })
      .returns<RsvpRow[]>(),
  );
  return rows.map(toRsvp);
}

/** Returns the order only if this call moved it to paid, so webhook retries are harmless. */
export async function markOrderPaid(orderId: string, stripeSessionId: string) {
  if (!isUuid(orderId)) return null;
  const row = check(
    await db()
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString(), stripe_session_id: stripeSessionId })
      .eq("id", orderId)
      .neq("status", "paid")
      .select("*")
      .maybeSingle<OrderRow>(),
  );
  return row ? toOrder(row) : null;
}

export async function markOrderUnpaid(orderId: string, status: "failed" | "expired") {
  if (!isUuid(orderId)) return;
  check(await db().from("orders").update({ status }).eq("id", orderId).eq("status", "pending"));
}

export async function listOrdersForOwner(ownerId: string) {
  const rows = required(
    await db()
      .from("orders")
      .select("*")
      .eq("profile_id", ownerId)
      .order("created_at", { ascending: false })
      .returns<OrderRow[]>(),
  );
  return rows.map(toOrder);
}

export async function listGuests(invitationId: string) {
  const rows = required(
    await db()
      .from("guests")
      .select("*")
      .eq("invitation_id", invitationId)
      .order("created_at", { ascending: true })
      .returns<GuestRow[]>(),
  );
  const guests = [];
  for (const row of rows) guests.push(toGuest(await withInviteCode(row)));
  return guests;
}

export async function getGuestByInvite(invitationId: string, inviteCode: string) {
  const code = normalizeInviteCode(inviteCode);
  if (!code) return null;
  const row = check(
    await db()
      .from("guests")
      .select("*")
      .eq("invitation_id", invitationId)
      .eq("invite_code", code)
      .maybeSingle<GuestRow>(),
  );
  return row ? toGuest(row) : null;
}

export async function addGuest(guest: { invitationId: string; ownerId: string; name: string; email: string; partySize: number }) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const result = await db()
      .from("guests")
      .insert({
        invitation_id: guest.invitationId,
        profile_id: guest.ownerId,
        name: guest.name,
        email: guest.email,
        party_size: guest.partySize,
        invite_code: newInviteCode(),
      })
      .select("id")
      .single();
    if (!result.error) return;
    if (result.error.code !== UNIQUE_VIOLATION) throw new Error(result.error.message);
  }
  throw new Error("Could not create a private invitation link.");
}

export async function removeGuest(guestId: string, invitationId: string, ownerId: string) {
  if (!isUuid(guestId)) return;
  check(
    await db()
      .from("guests")
      .delete()
      .eq("id", guestId)
      .eq("invitation_id", invitationId)
      .eq("profile_id", ownerId),
  );
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
