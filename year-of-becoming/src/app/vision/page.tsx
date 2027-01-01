"use client";

import { useState } from "react";
import { Card, PageHeader, PhotoGallery } from "@/components/ui";
import { useLife } from "@/lib/store";

export default function VisionPage() {
  const { state, update } = useLife();
  const [active, setActive] = useState(state.vision[0]?.id ?? "faith");
  const collection = state.vision.find((item) => item.id === active) ?? state.vision[0];

  return (
    <div>
      <PageHeader
        kicker="Vision board"
        title="A magazine of the life ahead."
        copy="Collect images, write captions, rearrange what matters, and let the year stay visible."
      />
      <div className="row" style={{ flexWrap: "wrap", marginBottom: 16 }}>
        {state.vision.map((item) => (
          <button key={item.id} className={`btn ${item.id === collection?.id ? "" : "ghost"}`} onClick={() => setActive(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
      {collection ? (
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>{collection.name}</h2>
          <PhotoGallery
            cards={collection.cards}
            allowReorder
            onChange={(cards) => update((draft) => {
              const row = draft.vision.find((item) => item.id === collection.id);
              if (row) row.cards = cards;
            })}
          />
        </Card>
      ) : null}
    </div>
  );
}
