import { NextResponse } from "next/server";
import { DESIGN_COOKIE, getTemplate } from "@/lib/templates";

export async function GET(request: Request, { params }: RouteContext<"/use/[templateId]">) {
  const { templateId } = await params;
  const template = getTemplate(templateId);
  if (!template) {
    return NextResponse.redirect(new URL("/templates", request.url));
  }
  const response = NextResponse.redirect(new URL(`/create?template=${template.id}`, request.url));
  response.cookies.set(DESIGN_COOKIE, template.id, {
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}
