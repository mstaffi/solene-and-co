"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { AmbientPlayer } from "@/lib/music";
import { ACCENTS, EVENT_TYPES, NAME_FONTS, displayNames } from "@/lib/options";
import { MUSIC_TRACKS, TEMPLATE_LIST, getTemplate, musicFor } from "@/lib/templates";
import type { EventType, InvitationContent, InvitationFeatures, RsvpSettings, ScheduleItem } from "@/lib/types";

const inputClass =
  "mt-1.5 w-full border border-line bg-ivory px-3 py-2.5 font-sans text-sm outline-none focus:border-charcoal";
const labelClass = "font-sans text-[10px] uppercase tracking-[0.2em] text-stone";

const STEPS = [
  { id: "event", label: "Event", title: "Event information" },
  { id: "style", label: "Personalize", title: "Personalization" },
  { id: "schedule", label: "Schedule", title: "Event schedule" },
  { id: "rsvp", label: "RSVP", title: "RSVP settings" },
  { id: "preview", label: "Preview", title: "Preview your invitation" },
] as const;

const FEATURE_LABELS: Record<keyof InvitationFeatures, string> = {
  countdown: "Live countdown",
  calendar: "Add-to-calendar button",
  schedule: "Schedule of the day",
  map: "Venue map",
  gallery: "Photo gallery",
  scratch: "Scratch-to-reveal save the date",
};

const QUICK_MOMENTS = ["Ceremony", "Cocktail hour", "Reception", "After-party", "Welcome dinner", "Farewell brunch"];

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  maxLength = 160,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className={labelClass}>
        {label}
        {required && <span className="text-rose-deep"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (value: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 font-serif text-lg">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1.5 h-4 w-4 accent-charcoal" />
      <span>{children}</span>
    </label>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-6">
      <h3 className="font-display text-xl">{title}</h3>
      {hint && <p className="mt-1 font-serif text-stone">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function validateStep(step: number, content: InvitationContent): string | null {
  const labels = EVENT_TYPES[content.eventType];
  if (step === 0) {
    if (!content.couple.first.trim()) return `Please enter the ${labels.first.toLowerCase()}'s name.`;
    if (labels.secondRequired && !content.couple.second.trim()) return "Please enter both names.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(content.eventDate)) return "Please choose the event date.";
    if (!/^\d{2}:\d{2}$/.test(content.eventTime)) return "Please choose the event time.";
    if (!content.venue.name.trim()) return "Please enter the venue name.";
  }
  if (step === 2 && content.schedule.some((item) => !item.time.trim() || !item.title.trim())) {
    return "Each moment needs a time and a title. Fill them in or remove the empty row.";
  }
  if (step === 3 && content.rsvp.deadline && content.rsvp.deadline > content.eventDate) {
    return "The reply deadline must be on or before the event date.";
  }
  return null;
}

export function InvitationEditor({
  initialTemplateId,
  initialContent,
  invitationId: initialInvitationId,
  status,
  paid,
  ownerAccess,
  slug,
}: {
  initialTemplateId: string;
  initialContent: InvitationContent;
  invitationId?: string;
  status?: "draft" | "published";
  paid?: boolean;
  ownerAccess?: boolean;
  slug?: string;
}) {
  const router = useRouter();
  const [templateId, setTemplateId] = useState(initialTemplateId);
  const [content, setContent] = useState<InvitationContent>(initialContent);
  const [invitationId, setInvitationId] = useState(initialInvitationId);
  const [step, setStep] = useState(0);
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [replay, setReplay] = useState(0);
  const [saving, setSaving] = useState<null | "draft" | "checkout" | "publish">(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [listening, setListening] = useState(false);
  const playerRef = useRef<AmbientPlayer | null>(null);

  const template = getTemplate(templateId) ?? TEMPLATE_LIST[0];
  const published = status === "published";
  const labels = EVENT_TYPES[content.eventType];
  const onPreviewStep = step === STEPS.length - 1;

  useEffect(() => () => playerRef.current?.dispose(), []);

  function update(patch: Partial<InvitationContent>) {
    setContent((current) => ({ ...current, ...patch }));
  }
  function updateVenue(patch: Partial<InvitationContent["venue"]>) {
    setContent((current) => ({ ...current, venue: { ...current.venue, ...patch } }));
  }
  function updateRsvp(patch: Partial<RsvpSettings>) {
    setContent((current) => ({ ...current, rsvp: { ...current.rsvp, ...patch } }));
  }
  function updateFeature(key: keyof InvitationFeatures, value: boolean) {
    setContent((current) => ({ ...current, features: { ...current.features, [key]: value } }));
  }
  function updateSchedule(index: number, patch: Partial<ScheduleItem>) {
    setContent((current) => ({
      ...current,
      schedule: current.schedule.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }

  function chooseTemplate(id: string) {
    const next = getTemplate(id);
    if (!next) return;
    setTemplateId(id);
    setReplay((value) => value + 1);
    setContent((current) =>
      current.heroImage.startsWith("/templates/") ? { ...current, heroImage: next.cover } : current,
    );
  }

  function toggleListen() {
    playerRef.current ??= new AmbientPlayer();
    if (listening) {
      playerRef.current.stop();
      setListening(false);
    } else {
      playerRef.current.start(musicFor(template, content));
      setListening(true);
    }
  }

  function chooseTrack(trackId: string | null) {
    update({ musicTrack: trackId });
    if (listening && playerRef.current) {
      playerRef.current.stop();
      playerRef.current.dispose();
      playerRef.current = new AmbientPlayer();
      const track = MUSIC_TRACKS.find((item) => item.id === trackId)?.config ?? template.music;
      playerRef.current.start(track);
    }
  }

  function goTo(target: number) {
    if (target > step) {
      for (let i = step; i < target; i += 1) {
        const error = validateStep(i, content);
        if (error) {
          setStep(i);
          setMessage({ kind: "error", text: error });
          return;
        }
      }
    }
    setMessage(null);
    setStep(target);
    if (target === STEPS.length - 1) setReplay((value) => value + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadPhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setMessage(null);
    const uploaded: string[] = [];
    for (const file of Array.from(files).slice(0, 8)) {
      if (file.size > 4_000_000) {
        setMessage({ kind: "error", text: `${file.name} is larger than 4 MB.` });
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      try {
        const response = await fetch("/api/upload", { method: "POST", body });
        const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
        if (response.ok && data.url) uploaded.push(data.url);
        else setMessage({ kind: "error", text: data.error ?? `Could not upload ${file.name}.` });
      } catch {
        setMessage({ kind: "error", text: `Could not upload ${file.name}. Check your connection.` });
      }
    }
    if (uploaded.length) {
      setContent((current) => {
        const ownPhotos = current.photos.filter((photo) => photo.startsWith("/media/"));
        const photos = [...ownPhotos, ...uploaded].slice(0, 12);
        const keepHero = current.heroImage.startsWith("/media/");
        return { ...current, photos, heroImage: keepHero ? current.heroImage : uploaded[0] };
      });
    }
    setUploading(false);
  }

  function removePhoto(photo: string) {
    setContent((current) => {
      const photos = current.photos.filter((item) => item !== photo);
      return {
        ...current,
        photos,
        heroImage: current.heroImage === photo ? photos[0] ?? template.cover : current.heroImage,
      };
    });
  }

  async function save(intent: "draft" | "checkout" | "publish") {
    for (let i = 0; i < STEPS.length - 1; i += 1) {
      const error = validateStep(i, content);
      if (error) {
        setStep(i);
        setMessage({ kind: "error", text: error });
        return;
      }
    }
    setSaving(intent);
    setMessage(null);
    let data: { id?: string; error?: string } = {};
    let ok = false;
    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, content, invitationId }),
      });
      data = (await response.json().catch(() => ({}))) as typeof data;
      ok = response.ok && Boolean(data.id);
    } catch {
      data = { error: "You appear to be offline. Your changes are still here, so try again." };
    }
    if (!ok || !data.id) {
      setSaving(null);
      setMessage({ kind: "error", text: data.error ?? "We could not save your invitation." });
      return;
    }
    setInvitationId(data.id);
    if (intent === "checkout") {
      setSaving(null);
      router.push(`/checkout/${data.id}`);
      return;
    }
    if (intent === "publish") {
      const publishedResponse = await fetch("/api/invitations/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId: data.id }),
      });
      const publishedBody = (await publishedResponse.json().catch(() => ({}))) as { slug?: string; error?: string };
      setSaving(null);
      if (!publishedResponse.ok || !publishedBody.slug) {
        setMessage({ kind: "error", text: publishedBody.error ?? "We could not publish your invitation." });
        return;
      }
      router.push(`/dashboard?published=${publishedBody.slug}`);
      return;
    }
    setSaving(null);
    window.history.replaceState(null, "", `/create?invitation=${data.id}`);
    setMessage({
      kind: "ok",
      text: published ? "Changes saved. Your live invitation is updated." : "Saved to your account.",
    });
  }

  const usingSamplePhotos = !content.photos.some((photo) => photo.startsWith("/media/"));

  const preview = (
    <InvitationExperience key={`${templateId}-${replay}`} template={template} content={content} mode="preview" frame="contained" />
  );

  return (
    <div>
      <ol className="mb-8 grid grid-cols-5 gap-1 border-b border-line" aria-label="Steps">
        {STEPS.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => goTo(index)}
              aria-current={index === step ? "step" : undefined}
              className={`-mb-px w-full border-b-2 pb-3 text-left font-sans text-[9px] uppercase tracking-[0.16em] sm:text-[10px] ${
                index === step ? "border-charcoal text-charcoal" : index < step ? "border-terracotta/60 text-stone" : "border-transparent text-stone/70"
              }`}
            >
              <span className="block font-display text-lg normal-case tracking-normal sm:text-xl">{index + 1}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          </li>
        ))}
      </ol>

      {!onPreviewStep && (
        <div className="mb-6 grid grid-cols-2 border border-line bg-ivory p-1 lg:hidden" role="tablist">
          {(["edit", "preview"] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pane === id}
              onClick={() => setPane(id)}
              className={`py-2.5 font-sans text-[10px] uppercase tracking-[0.2em] ${pane === id ? "bg-charcoal text-cream" : "text-stone"}`}
            >
              {id === "edit" ? STEPS[step].label : "Live preview"}
            </button>
          ))}
        </div>
      )}

      <div className={onPreviewStep ? "" : "grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]"}>
        <div className={`space-y-6 ${pane === "edit" || onPreviewStep ? "" : "hidden lg:block"}`}>
          <h2 className="font-display text-3xl">{STEPS[step].title}</h2>

          {step === 0 && (
            <div className="space-y-4">
              <label className="block">
                <span className={labelClass}>Event type</span>
                <select
                  value={content.eventType}
                  onChange={(event) => update({ eventType: event.target.value as EventType })}
                  className={inputClass}
                >
                  {Object.entries(EVENT_TYPES).map(([id, item]) => (
                    <option key={id} value={id}>{item.label}</option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={labels.first} required value={content.couple.first} maxLength={80} onChange={(first) => update({ couple: { ...content.couple, first } })} />
                <Field label={labels.second} required={labels.secondRequired} value={content.couple.second} maxLength={80} onChange={(second) => update({ couple: { ...content.couple, second } })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date" type="date" required value={content.eventDate} onChange={(eventDate) => update({ eventDate })} />
                <Field label="Time" type="time" required value={content.eventTime} onChange={(eventTime) => update({ eventTime })} />
              </div>
              <Field label="Venue" required value={content.venue.name} maxLength={120} onChange={(name) => updateVenue({ name })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Venue address" value={content.venue.address} onChange={(address) => updateVenue({ address })} />
                <Field label="City & province" value={content.venue.city} maxLength={120} onChange={(city) => updateVenue({ city })} />
              </div>
              <Field
                label="Map search (optional)"
                placeholder="Defaults to the venue and address"
                value={content.venue.mapQuery}
                maxLength={200}
                onChange={(mapQuery) => updateVenue({ mapQuery })}
              />
              <Group title="Invitation wording">
                <Field label="Opening line" placeholder="Together with their families" value={content.greeting} maxLength={120} onChange={(greeting) => update({ greeting })} />
                <label className="block">
                  <span className={labelClass}>Announcement</span>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={content.announcement}
                    onChange={(event) => update({ announcement: event.target.value })}
                    className={`${inputClass} font-serif text-base`}
                  />
                </label>
              </Group>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <Group title="Design">
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {TEMPLATE_LIST.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => chooseTemplate(item.id)}
                      aria-pressed={item.id === templateId}
                      className={`overflow-hidden border text-left transition ${item.id === templateId ? "border-charcoal ring-1 ring-charcoal" : "border-line opacity-80 hover:opacity-100"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.cover} alt="" className="aspect-[3/4] w-full object-cover" />
                      <span className="block truncate px-1.5 py-1 font-sans text-[9px] uppercase tracking-[0.12em]">
                        {item.name.replace("Royal ", "")}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="font-serif text-stone">
                  <strong className="font-medium text-charcoal">{template.name}</strong>: {template.description}{" "}
                  <Link href={`/templates/${template.id}/demo`} className="underline underline-offset-4" target="_blank">
                    Open demo
                  </Link>
                </p>
              </Group>

              <Group title="Photographs" hint="The cover photo leads the invitation; the rest appear in the gallery.">
                {usingSamplePhotos && (
                  <p className="bg-lavender/40 px-3 py-2 font-serif text-stone">Sample photographs are shown. Upload your own to replace them.</p>
                )}
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-stone bg-ivory px-4 py-8 text-center">
                  <span className="font-display text-xl">{uploading ? "Uploading…" : "Upload photographs"}</span>
                  <span className="font-sans text-xs text-stone">JPG, PNG, or WebP · up to 4 MB each · up to 12 photos</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    className="sr-only"
                    onChange={(event) => {
                      void uploadPhotos(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {content.photos.map((photo) => (
                    <div key={photo}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo} alt="" className={`aspect-square w-full object-cover ${content.heroImage === photo ? "ring-2 ring-terracotta" : ""}`} />
                      <div className="mt-1 flex justify-between font-sans text-[9px] uppercase tracking-[0.12em]">
                        <button type="button" onClick={() => update({ heroImage: photo })} className="text-stone">
                          {content.heroImage === photo ? "Cover ✓" : "Set cover"}
                        </button>
                        <button type="button" onClick={() => removePhoto(photo)} className="text-rose-deep">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </Group>

              <Group title="Typography" hint="The lettering used for the names.">
                <div className="grid gap-2 sm:grid-cols-2">
                  {[{ id: null, label: `Design default`, className: "" }, ...NAME_FONTS].map((font) => (
                    <label key={font.id ?? "default"} className="flex cursor-pointer items-center gap-3 border border-line bg-ivory px-3 py-3 has-[:checked]:border-charcoal">
                      <input type="radio" name="nameFont" checked={content.nameFont === font.id} onChange={() => update({ nameFont: font.id })} className="accent-charcoal" />
                      <span className={`${font.className || "font-display"} text-2xl`}>{content.couple.first.split(" ")[0] || "Aa"}</span>
                      <span className="ml-auto font-sans text-[10px] uppercase tracking-[0.14em] text-stone">{font.label}</span>
                    </label>
                  ))}
                </div>
              </Group>

              <Group title="Accent colour" hint="Used for ornaments, dividers and details.">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => update({ accent: null })}
                    aria-pressed={content.accent === null}
                    className={`flex h-10 items-center border px-3 font-sans text-[10px] uppercase tracking-[0.14em] ${content.accent === null ? "border-charcoal ring-1 ring-charcoal" : "border-line"}`}
                  >
                    Design default
                  </button>
                  {ACCENTS.map((accent) => (
                    <button
                      key={accent.value}
                      type="button"
                      title={accent.label}
                      aria-label={accent.label}
                      aria-pressed={content.accent === accent.value}
                      onClick={() => update({ accent: accent.value })}
                      className={`h-10 w-10 rounded-full border-2 ${content.accent === accent.value ? "border-charcoal ring-2 ring-charcoal ring-offset-2 ring-offset-cream" : "border-ivory"}`}
                      style={{ background: accent.value }}
                    />
                  ))}
                </div>
              </Group>

              <Group title="Event description" hint="A few words about you or the celebration. Leave blank to hide.">
                <textarea
                  rows={4}
                  maxLength={1200}
                  value={content.description}
                  onChange={(event) => update({ description: event.target.value })}
                  className={`${inputClass} font-serif text-base`}
                />
              </Group>

              <Group title="Music" hint="Original Solène Digital Studio compositions, played in the browser. No licensing needed.">
                <Toggle checked={content.musicEnabled} onChange={(musicEnabled) => update({ musicEnabled })}>
                  Play background music when guests open the invitation
                </Toggle>
                {content.musicEnabled && (
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="block min-w-[14rem] flex-1">
                      <span className={labelClass}>Track</span>
                      <select value={content.musicTrack ?? ""} onChange={(event) => chooseTrack(event.target.value || null)} className={inputClass}>
                        <option value="">Design default · {template.music.title}</option>
                        {MUSIC_TRACKS.map((track) => (
                          <option key={track.id} value={track.id}>{track.title}</option>
                        ))}
                      </select>
                    </label>
                    <button type="button" onClick={toggleListen} className="h-[42px] border border-charcoal px-4 font-sans text-[10px] uppercase tracking-[0.18em]">
                      {listening ? "Stop" : "Listen"}
                    </button>
                  </div>
                )}
              </Group>

              <Group title="Invitation features">
                {(Object.keys(FEATURE_LABELS) as (keyof InvitationFeatures)[]).map((key) => (
                  <Toggle key={key} checked={content.features[key]} onChange={(value) => updateFeature(key, value)}>
                    {FEATURE_LABELS[key]}
                  </Toggle>
                ))}
              </Group>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="font-serif text-lg text-stone">Ceremony, reception and any additional celebrations, with times and locations.</p>
              {content.schedule.map((item, index) => (
                <div key={index} className="space-y-3 border border-line bg-ivory p-4">
                  <div className="grid grid-cols-[7rem_1fr] gap-3">
                    <Field label="Time" required placeholder="4:00 pm" maxLength={24} value={item.time} onChange={(time) => updateSchedule(index, { time })} />
                    <Field label="Moment" required placeholder="Ceremony" maxLength={80} value={item.title} onChange={(title) => updateSchedule(index, { title })} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Location" placeholder="The garden terrace" maxLength={120} value={item.location ?? ""} onChange={(location) => updateSchedule(index, { location })} />
                    <Field label="Note" placeholder="Cocktail attire" value={item.detail ?? ""} onChange={(detail) => updateSchedule(index, { detail })} />
                  </div>
                  <div className="flex justify-between gap-3 font-sans text-[10px] uppercase tracking-[0.16em]">
                    <div className="flex gap-3 text-stone">
                      <button type="button" disabled={index === 0} onClick={() => update({ schedule: move(content.schedule, index, -1) })} className="disabled:opacity-30">↑ Up</button>
                      <button type="button" disabled={index === content.schedule.length - 1} onClick={() => update({ schedule: move(content.schedule, index, 1) })} className="disabled:opacity-30">↓ Down</button>
                    </div>
                    <button type="button" onClick={() => update({ schedule: content.schedule.filter((_, i) => i !== index) })} className="text-rose-deep">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              {content.schedule.length < 12 && (
                <div className="flex flex-wrap gap-2">
                  {[...QUICK_MOMENTS, ""].map((title) => (
                    <button
                      key={title || "custom"}
                      type="button"
                      onClick={() => update({ schedule: [...content.schedule, { time: "", title, location: "", detail: "" }] })}
                      className="border border-dashed border-stone px-3 py-2 font-sans text-[10px] uppercase tracking-[0.16em]"
                    >
                      + {title || "Custom moment"}
                    </button>
                  ))}
                </div>
              )}
              {!content.features.schedule && (
                <p className="bg-rose/20 px-3 py-2 font-serif text-stone">The schedule is hidden. Turn it on under Personalize → Invitation features.</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <Toggle checked={content.rsvpEnabled} onChange={(rsvpEnabled) => update({ rsvpEnabled })}>
                Collect RSVPs on the invitation <span className="text-stone">(Signature and Bespoke plans)</span>
              </Toggle>
              {content.rsvpEnabled && (
                <>
                  <p className="font-serif text-lg text-stone">Guests always give their name and whether they will attend.</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Reply by (optional)" type="date" value={content.rsvp.deadline} onChange={(deadline) => updateRsvp({ deadline })} />
                    <label className="block">
                      <span className={labelClass}>Maximum party size per reply</span>
                      <select
                        value={content.rsvp.maxPartySize}
                        onChange={(event) => updateRsvp({ maxPartySize: Number(event.target.value) })}
                        className={inputClass}
                      >
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((count) => (
                          <option key={count} value={count}>{count === 1 ? "1 · guest only" : `${count} people`}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <Toggle checked={content.rsvp.askMeal} onChange={(askMeal) => updateRsvp({ askMeal })}>Ask for a meal preference</Toggle>
                  <Toggle checked={content.rsvp.askDietary} onChange={(askDietary) => updateRsvp({ askDietary })}>Ask about dietary requirements and allergies</Toggle>
                </>
              )}
            </div>
          )}

          {onPreviewStep && (
            <div className="grid gap-10 lg:grid-cols-[400px_minmax(0,1fr)]">
              <div>
                <div className="relative mx-auto h-[min(760px,calc(100dvh-10rem))] min-h-[600px] max-w-[400px] overflow-hidden rounded-[40px] border-[10px] border-charcoal shadow-2xl">
                  {preview}
                </div>
                <button type="button" onClick={() => setReplay((value) => value + 1)} className="mx-auto mt-3 block font-sans text-[10px] uppercase tracking-[0.18em] underline underline-offset-4">
                  Replay opening
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { step: 0, title: "Event", lines: [`${labels.label} · ${displayNames(content.couple)}`, `${content.eventDate} at ${content.eventTime}`, [content.venue.name, content.venue.city].filter(Boolean).join(", ")] },
                  { step: 1, title: "Personalize", lines: [template.name, `${content.photos.length} photos · ${content.musicEnabled ? `music: ${musicFor(template, content).title}` : "no music"}`, `Features: ${(Object.keys(FEATURE_LABELS) as (keyof InvitationFeatures)[]).filter((key) => content.features[key]).map((key) => FEATURE_LABELS[key].toLowerCase()).join(", ") || "none"}`] },
                  { step: 2, title: "Schedule", lines: content.schedule.length ? content.schedule.map((item) => `${item.time} · ${item.title}${item.location ? `, ${item.location}` : ""}`) : ["No schedule"] },
                  { step: 3, title: "RSVP", lines: content.rsvpEnabled ? [`Reply by ${content.rsvp.deadline || "any time"} · up to ${content.rsvp.maxPartySize} per reply`, [content.rsvp.askMeal && "meal choice", content.rsvp.askDietary && "dietary needs"].filter(Boolean).join(" & ") || "Names and attendance only"] : ["RSVP turned off"] },
                ].map((section) => (
                  <div key={section.title} className="border border-line bg-ivory p-4">
                    <div className="flex items-center justify-between">
                      <p className={labelClass}>{section.title}</p>
                      <button type="button" onClick={() => goTo(section.step)} className="font-sans text-[10px] uppercase tracking-[0.18em] underline underline-offset-4">
                        Edit
                      </button>
                    </div>
                    {section.lines.map((line, i) => (
                      <p key={i} className="mt-1 font-serif text-lg">{line}</p>
                    ))}
                  </div>
                ))}
                {(paid || ownerAccess) && !published && (
                  <p className="bg-lavender/40 px-3 py-2 font-serif text-lg">
                    {ownerAccess ? "Studio owner access. You can publish this invitation without checkout." : "Payment received. Save, then publish from your dashboard."}
                  </p>
                )}
              </div>
            </div>
          )}

          {message && (
            <p role={message.kind === "error" ? "alert" : "status"} className={`px-3 py-2 font-sans text-sm ${message.kind === "error" ? "bg-rose/30 text-rose-deep" : "bg-lavender/40 text-charcoal"}`}>
              {message.text}
            </p>
          )}

          <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-cream/95 px-4 py-4 backdrop-blur sm:mx-0 sm:px-0">
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className="px-2 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] text-stone">
                ← Back
              </button>
            )}
            <button
              type="button"
              onClick={() => void save("draft")}
              disabled={saving !== null || uploading}
              className="border border-charcoal px-5 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] disabled:opacity-60"
            >
              {saving === "draft" ? "Saving…" : published ? "Save changes" : "Save draft"}
            </button>
            {!onPreviewStep ? (
              <button type="button" onClick={() => goTo(step + 1)} className="flex-1 bg-charcoal px-5 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] text-cream sm:flex-none">
                Next · {STEPS[step + 1].label} →
              </button>
            ) : published ? (
              slug && (
                <Link href={`/i/${slug}`} className="bg-charcoal px-5 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] text-cream">
                  View live invitation
                </Link>
              )
            ) : paid || ownerAccess ? (
              <button
                type="button"
                onClick={() => void save("publish")}
                disabled={saving !== null || uploading}
                className="bg-charcoal px-5 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] text-cream disabled:opacity-60"
              >
                {saving === "publish" ? "Publishing…" : "Publish invitation"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void save("checkout")}
                disabled={saving !== null || uploading}
                className="flex-1 bg-charcoal px-5 py-3.5 font-sans text-[10px] uppercase tracking-[0.22em] text-cream disabled:opacity-60 sm:flex-none"
              >
                {saving === "checkout" ? "Saving…" : "Continue to checkout →"}
              </button>
            )}
          </div>
        </div>

        {!onPreviewStep && (
          <aside className={pane === "preview" ? "" : "hidden lg:block"}>
            <div className="lg:sticky lg:top-24">
              <div className="mb-3 flex items-center justify-between">
                <p className={labelClass}>Live preview · {template.name}</p>
                <button type="button" onClick={() => setReplay((value) => value + 1)} className="font-sans text-[10px] uppercase tracking-[0.18em] underline underline-offset-4">
                  Replay opening
                </button>
              </div>
              <div className="relative mx-auto h-[min(760px,calc(100dvh-10rem))] min-h-[600px] max-w-[400px] overflow-hidden rounded-[40px] border-[10px] border-charcoal shadow-2xl">
                {preview}
              </div>
              <p className="mt-3 text-center font-serif text-stone">Preview only · replies here are not saved.</p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function move<T>(items: T[], index: number, offset: number) {
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(index + offset, 0, item);
  return next;
}
