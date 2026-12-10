"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COLLECTIONS, MOMENTS } from "@/lib/options";
import type { MomentId, TemplateConfig } from "@/lib/types";
import { TemplateCard } from "./TemplateGallery";

export function MomentsBrowser({ templates }: { templates: TemplateConfig[] }) {
  const [moment, setMoment] = useState<MomentId>(MOMENTS[0].id);
  const active = MOMENTS.find((item) => item.id === moment)!;
  const visible = templates.filter((template) => template.moments.includes(moment));
  const collectionLabel = (template: TemplateConfig) => COLLECTIONS.find((item) => item.id === template.collection)?.label;

  return (
    <div>
      <div role="tablist" aria-label="Solène Moments" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MOMENTS.map((item) => {
          const selected = item.id === moment;
          const count = templates.filter((template) => template.moments.includes(item.id)).length;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setMoment(item.id)}
              className={`border px-3 py-4 text-left transition ${selected ? "border-charcoal bg-charcoal text-cream" : "border-line bg-ivory hover:border-charcoal"}`}
            >
              <span className="block font-display text-lg leading-tight sm:text-xl">{item.label}</span>
              <span className={`mt-1 block font-sans text-[9px] uppercase tracking-[0.18em] ${selected ? "text-cream/70" : "text-stone"}`}>
                {count} {count === 1 ? "design" : "designs"}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={moment}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="mx-auto mt-10 max-w-xl text-center font-serif text-xl italic text-stone"
        >
          {active.line}
        </motion.p>
      </AnimatePresence>

      <div role="tabpanel" aria-label={active.label} className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:gap-x-8">
        {visible.map((template, i) => (
          <TemplateCard key={`${moment}-${template.id}`} template={template} index={i} note={collectionLabel(template)} />
        ))}
      </div>
    </div>
  );
}
