import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { TEMPLATE_LIST, getTemplate } from "@/lib/templates";

export function generateStaticParams() {
  return TEMPLATE_LIST.map((template) => ({ id: template.id }));
}

export async function generateMetadata({ params }: PageProps<"/templates/[id]/demo">): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplate(id);
  return {
    title: template ? `${template.name}: live demo · Solène Digital Studio` : "Demo · Solène Digital Studio",
    robots: { index: false },
  };
}

export default function TemplateDemoPage({ params }: PageProps<"/templates/[id]/demo">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-charcoal" />}>
      <TemplateDemo params={params} />
    </Suspense>
  );
}

async function TemplateDemo({ params }: Pick<PageProps<"/templates/[id]/demo">, "params">) {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) notFound();
  return <InvitationExperience template={template} content={template.sample} mode="demo" />;
}
