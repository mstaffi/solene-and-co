"use client";

import { Card, Checklist, Field, Notes, PageHeader, PhotoGallery, fileToPhoto } from "@/components/ui";
import { monthKey, uid } from "@/lib/dates";
import { useDay, useLife } from "@/lib/store";

export default function BeautyPage() {
  const { state, update } = useLife();
  const { day, setDay } = useDay();

  return (
    <div>
      <PageHeader kicker="Beauty, hair & self-care" title="A documented becoming." copy="Track your natural hair journey, routines, and the quieter rituals of care." />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="floral" src="/photos/hair.jpg" alt="Hair inspiration" style={{ marginBottom: 16 }} />
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Today’s care</h2>
          <label className="row"><input type="checkbox" checked={day.hairRoutine} onChange={(e) => setDay((d) => { d.hairRoutine = e.target.checked; })} /> Hair routine</label>
          <label className="row"><input type="checkbox" checked={day.skincare} onChange={(e) => setDay((d) => { d.skincare = e.target.checked; })} /> Skincare</label>
          <h3 className="serif">Hair routine</h3>
          <Checklist items={state.beauty.routine} onChange={(items) => update((d) => { d.beauty.routine = items; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Length retention goals</h2>
          <Checklist items={state.beauty.lengthGoals} onChange={(items) => update((d) => { d.beauty.lengthGoals = items; })} />
          <h3 className="serif">Skincare</h3>
          <Checklist items={state.beauty.skincare} onChange={(items) => update((d) => { d.beauty.skincare = items; })} />
          <h3 className="serif">Grooming</h3>
          <Checklist items={state.beauty.grooming} onChange={(items) => update((d) => { d.beauty.grooming = items; })} />
        </Card>
      </div>
      <Card>
        <h2 className="serif" style={{ marginTop: 0 }}>Natural hair growth tracker</h2>
        <button
          className="btn soft"
          onClick={() => update((d) => { d.beauty.hairLogs.unshift({ id: uid(), month: monthKey(), length: "", notes: "" }); })}
        >
          Add a monthly check-in
        </button>
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {state.beauty.hairLogs.map((log) => (
            <div key={log.id} className="glass" style={{ padding: 12, borderRadius: 18 }}>
              <div className="grid-2">
                <Field type="month" value={log.month} onChange={(e) => update((d) => { const row = d.beauty.hairLogs.find((item) => item.id === log.id); if (row) row.month = e.target.value; })} />
                <Field placeholder="Length or note" value={log.length} onChange={(e) => update((d) => { const row = d.beauty.hairLogs.find((item) => item.id === log.id); if (row) row.length = e.target.value; })} />
              </div>
              <textarea className="area" style={{ marginTop: 8 }} value={log.notes} onChange={(e) => update((d) => { const row = d.beauty.hairLogs.find((item) => item.id === log.id); if (row) row.notes = e.target.value; })} />
              {log.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="photo" src={log.photo} alt="Hair progress" style={{ marginTop: 8 }} />
              ) : null}
              <label className="btn ghost" style={{ display: "inline-flex", marginTop: 8 }}>
                Upload progress photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    const photo = await fileToPhoto(file);
                    update((d) => { const row = d.beauty.hairLogs.find((item) => item.id === log.id); if (row) row.photo = photo; });
                  }}
                />
              </label>
            </div>
          ))}
        </div>
        <h3 className="serif">The journey, in your words</h3>
        <textarea className="area" value={state.beauty.journey} onChange={(e) => update((d) => { d.beauty.journey = e.target.value; })} />
      </Card>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Self-care days</h2>
          <Notes entries={state.beauty.selfCareDays} titlePlaceholder="A self-care day" onChange={(entries) => update((d) => { d.beauty.selfCareDays = entries; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Beauty inspiration</h2>
          <PhotoGallery cards={state.beauty.inspiration} allowReorder onChange={(cards) => update((d) => { d.beauty.inspiration = cards; })} />
        </Card>
      </div>
    </div>
  );
}
