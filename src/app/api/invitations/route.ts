import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeContent } from "@/lib/content";
import { saveInvitation } from "@/lib/invitations";
import { getTemplate } from "@/lib/templates";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const template = getTemplate(typeof body?.templateId === "string" ? body.templateId : null);
  if (!template) return NextResponse.json({ error: "Please choose a template." }, { status: 400 });

  const result = sanitizeContent(body?.content);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });

  const invitation = await saveInvitation({
    ownerId: user.id,
    templateId: template.id,
    content: result.content,
    invitationId: typeof body?.invitationId === "string" ? body.invitationId : undefined,
  });
  if (!invitation) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });

  return NextResponse.json({ id: invitation.id, slug: invitation.slug, status: invitation.status });
}
