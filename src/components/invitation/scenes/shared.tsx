"use client";

import Link from "next/link";
import type { GuestInvite, InvitationContent, TemplateConfig, TemplateTheme } from "@/lib/types";
import type { ExperienceMode } from "../InvitationExperience";

export type SceneProps = {
  template: TemplateConfig;
  content: InvitationContent;
  theme: TemplateTheme;
  mode: ExperienceMode;
  slug?: string;
  invite?: GuestInvite;
  hostView?: boolean;
  nameClass: string;
  closed: boolean;
};

export function initials(content: InvitationContent) {
  const { first, second } = content.couple;
  return `${first.trim()[0] ?? ""}${second.trim()[0] ?? ""}`.toUpperCase();
}

/** "Aria’s" for a single guest of honour, "Léa & Noah" for a couple. */
export function headline(content: InvitationContent) {
  const first = content.couple.first.trim().split(/\s+/)[0] ?? "";
  const second = content.couple.second.trim().split(/\s+/)[0] ?? "";
  return second ? `${first} & ${second}` : `${first}’s`;
}

export function DemoActions({ template, className, style }: { template: TemplateConfig; className?: string; style?: React.CSSProperties }) {
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link href="/templates" className={`border px-5 py-3 font-sans text-[10px] uppercase tracking-[0.22em] ${className ?? ""}`} style={{ borderColor: "var(--line)", ...style }}>
        Back to templates
      </Link>
      <a href={`/use/${template.id}`} className={`px-5 py-3 font-sans text-[10px] uppercase tracking-[0.22em] ${className ?? ""}`} style={{ background: "var(--ink)", color: "var(--paper)", ...style }}>
        Use this design
      </a>
    </div>
  );
}
