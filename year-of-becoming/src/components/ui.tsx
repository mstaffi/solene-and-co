"use client";

import { useState, type ReactNode } from "react";
import type { ChecklistItem, NoteEntry, PhotoCard } from "@/lib/types";
import { uid } from "@/lib/dates";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`glass card ${className}`}>{children}</section>;
}

export function PageHeader({
  kicker,
  title,
  copy,
}: {
  kicker: string;
  title: string;
  copy?: string;
}) {
  return (
    <header className="page-header" style={{ marginBottom: 22 }}>
      <div className="brand-kicker">{kicker}</div>
      <h1 className="hero-title" style={{ fontSize: "clamp(36px, 5vw, 58px)", marginTop: 8 }}>
        {title}
      </h1>
      {copy ? <p className="muted" style={{ maxWidth: 640, lineHeight: 1.6 }}>{copy}</p> : null}
    </header>
  );
}

export function Field(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className="field" {...props} />;
}

export function Area(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="area" {...props} />;
}

export function GrowArea({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      className="area grow"
      rows={1}
      value={value}
      ref={(node) => {
        if (!node) return;
        node.style.height = "auto";
        node.style.height = `${node.scrollHeight}px`;
      }}
      onChange={(event) => {
        const node = event.currentTarget;
        node.style.height = "auto";
        node.style.height = `${node.scrollHeight}px`;
        onChange(event.target.value);
      }}
    />
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="bar" aria-label={`${value}%`}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="stat">
      <div className="muted" style={{ fontSize: 13 }}>{label}</div>
      <strong>{value}</strong>
      {hint ? <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>{hint}</div> : null}
    </Card>
  );
}

export function Checklist({
  items,
  onChange,
  placeholder = "Add an item",
}: {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState("");
  return (
    <div>
      <div style={{ display: "grid", gap: 8 }}>
        {items.map((item) => (
          <div key={item.id} className="row">
            <button
              className={`check ${item.done ? "on" : ""}`}
              aria-label={item.done ? "Mark incomplete" : "Mark complete"}
              onClick={() => onChange(items.map((entry) => (entry.id === item.id ? { ...entry, done: !entry.done } : entry)))}
            >
              {item.done ? "✓" : ""}
            </button>
            <GrowArea
              value={item.title}
              onChange={(title) =>
                onChange(items.map((entry) => (entry.id === item.id ? { ...entry, title } : entry)))
              }
            />
            <button className="btn danger" onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <form
        className="row"
        style={{ marginTop: 12 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          onChange([...items, { id: uid(), title: text.trim(), done: false }]);
          setText("");
        }}
      >
        <Field value={text} onChange={(event) => setText(event.target.value)} placeholder={placeholder} />
        <button className="btn soft" type="submit">Add</button>
      </form>
    </div>
  );
}

export function Notes({
  entries,
  onChange,
  titlePlaceholder = "Title",
}: {
  entries: NoteEntry[];
  onChange: (entries: NoteEntry[]) => void;
  titlePlaceholder?: string;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {entries.map((entry) => (
        <article key={entry.id} className="glass" style={{ padding: 14, borderRadius: 18 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <input
              className="field"
              value={entry.title}
              onChange={(event) =>
                onChange(entries.map((item) => (item.id === entry.id ? { ...item, title: event.target.value } : item)))
              }
            />
            <button className="btn danger" onClick={() => onChange(entries.filter((item) => item.id !== entry.id))}>
              Remove
            </button>
          </div>
          <Area
            style={{ marginTop: 8 }}
            value={entry.body}
            onChange={(event) =>
              onChange(entries.map((item) => (item.id === entry.id ? { ...item, body: event.target.value } : item)))
            }
          />
          <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{entry.date}</div>
        </article>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim() && !body.trim()) return;
          onChange([
            { id: uid(), title: title.trim() || titlePlaceholder, body: body.trim(), date: new Date().toISOString().slice(0, 10) },
            ...entries,
          ]);
          setTitle("");
          setBody("");
        }}
        style={{ display: "grid", gap: 8 }}
      >
        <Field value={title} onChange={(event) => setTitle(event.target.value)} placeholder={titlePlaceholder} />
        <Area value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write here" />
        <button className="btn" type="submit">Save entry</button>
      </form>
    </div>
  );
}

export async function fileToPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const max = 1400;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not read image");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function PhotoGallery({
  cards,
  onChange,
  allowReorder = false,
}: {
  cards: PhotoCard[];
  onChange: (cards: PhotoCard[]) => void;
  allowReorder?: boolean;
}) {
  const [dragId, setDragId] = useState<string | null>(null);

  async function addFiles(files: FileList | null) {
    if (!files) return;
    const next = [...cards];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const src = await fileToPhoto(file);
      next.push({ id: uid(), src, caption: file.name.replace(/\.[^.]+$/, "") });
    }
    onChange(next);
  }

  function move(id: string, direction: -1 | 1) {
    const index = cards.findIndex((card) => card.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= cards.length) return;
    const next = [...cards];
    const [card] = next.splice(index, 1);
    next.splice(target, 0, card);
    onChange(next);
  }

  return (
    <div>
      <label className="btn soft" style={{ display: "inline-flex", marginBottom: 14 }}>
        Upload images
        <input type="file" accept="image/*" multiple hidden onChange={(event) => addFiles(event.target.files)} />
      </label>
      <div className="masonry">
        {cards.map((card) => (
          <article
            key={card.id}
            className="glass tile"
            style={{ padding: 10 }}
            draggable={allowReorder}
            onDragStart={() => setDragId(card.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (!dragId || dragId === card.id) return;
              const from = cards.findIndex((item) => item.id === dragId);
              const to = cards.findIndex((item) => item.id === card.id);
              const next = [...cards];
              const [moved] = next.splice(from, 1);
              next.splice(to, 0, moved);
              onChange(next);
              setDragId(null);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="photo" src={card.src} alt={card.caption || "Saved photograph"} style={{ height: "auto", minHeight: 160 }} />
            <input
              className="field"
              style={{ marginTop: 8 }}
              value={card.caption}
              onChange={(event) =>
                onChange(cards.map((item) => (item.id === card.id ? { ...item, caption: event.target.value } : item)))
              }
              placeholder="Caption"
            />
            <div className="row" style={{ marginTop: 8, flexWrap: "wrap" }}>
              {allowReorder ? (
                <>
                  <button className="btn ghost" onClick={() => move(card.id, -1)}>Earlier</button>
                  <button className="btn ghost" onClick={() => move(card.id, 1)}>Later</button>
                </>
              ) : null}
              <button className="btn danger" onClick={() => onChange(cards.filter((item) => item.id !== card.id))}>
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
