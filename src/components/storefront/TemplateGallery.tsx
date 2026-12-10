"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { COLLECTIONS } from "@/lib/options";
import type { Collection, TemplateConfig } from "@/lib/types";

export function TemplateGallery({ templates }: { templates: TemplateConfig[] }) {
  const [collection, setCollection] = useState<Collection>("royal");
  const tabs = COLLECTIONS.filter((tab) => templates.some((template) => template.collection === tab.id));
  const visible = templates.filter((template) => template.collection === collection);
  const active = COLLECTIONS.find((tab) => tab.id === collection)!;

  return (
    <div>
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Collections" className="mx-auto flex w-max rounded-full border border-line bg-ivory p-1">
          {tabs.map((tab) => {
            const selected = tab.id === collection;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={(event) => {
                  setCollection(tab.id);
                  event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
                }}
                className="relative whitespace-nowrap rounded-full px-4 py-3 font-sans text-[10px] uppercase tracking-[0.2em] sm:px-5 sm:text-[11px]"
              >
                {selected && (
                  <motion.span
                    layoutId="collection-pill"
                    className="absolute inset-0 rounded-full bg-charcoal"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className={`relative ${selected ? "text-cream" : "text-stone"}`}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-4 text-center font-serif text-lg italic text-stone">{active.note}</p>

      <div role="tabpanel" className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:gap-x-8">
        {visible.map((template, i) => (
          <TemplateCard key={template.id} template={template} index={i} />
        ))}
      </div>
    </div>
  );
}

export function TemplateCard({ template, index, note }: { template: TemplateConfig; index: number; note?: string }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5 }}
      className="group flex flex-col"
    >
      <Link
        href={`/templates/${template.id}/demo`}
        className="relative block overflow-hidden rounded-t-[999px] border border-line bg-ivory p-1.5 sm:p-2"
        aria-label={`View ${template.name} demo`}
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={template.cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-transparent" />
        </div>
        {template.badge && (
          <span
            className={`absolute left-3 top-[18%] rounded-full px-2.5 py-1 font-sans text-[8px] uppercase tracking-[0.2em] sm:left-4 sm:text-[9px] ${
              template.badge === "New" ? "bg-rose text-charcoal" : "bg-charcoal text-cream"
            }`}
          >
            {template.badge}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col border-x border-b border-line bg-ivory px-3 pb-4 pt-4 text-center sm:px-5 sm:pb-5">
        {note && <p className="mb-1 font-sans text-[9px] uppercase tracking-[0.2em] text-terracotta-deep">{note}</p>}
        <h3 className="font-display text-xl leading-tight sm:text-2xl">{template.name}</h3>
        <p className="mt-2 flex-1 font-serif text-[15px] leading-snug text-stone sm:text-lg">{template.description}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Link
            href={`/templates/${template.id}/demo`}
            className="border border-charcoal px-2 py-2.5 font-sans text-[9px] uppercase tracking-[0.16em] transition hover:bg-cream sm:text-[10px]"
          >
            View demo
          </Link>
          <a
            href={`/use/${template.id}`}
            className="bg-charcoal px-2 py-2.5 font-sans text-[9px] uppercase tracking-[0.16em] text-cream transition hover:bg-terracotta-deep sm:text-[10px]"
          >
            Use this design
          </a>
        </div>
      </div>
    </motion.article>
  );
}
