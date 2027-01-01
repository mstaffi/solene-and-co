"use client";

import { Card, Checklist, Notes, PageHeader } from "@/components/ui";
import { todayISO } from "@/lib/dates";
import { scriptureFor } from "@/lib/scripture";
import { useDay, useLife } from "@/lib/store";

export default function FaithPage() {
  const { state, update } = useLife();
  const { day, setDay } = useDay();
  const scripture = scriptureFor();
  const date = todayISO();

  return (
    <div>
      <PageHeader
        kicker="Faith & spiritual growth"
        title="Keep God at the centre."
        copy="A peaceful place for Scripture, prayer, gratitude, and the quiet work of becoming."
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="floral" src="/photos/blush-florals.jpg" alt="Soft florals" style={{ marginBottom: 16 }} />
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Today with God</h2>
          <p className="serif" style={{ fontSize: 22 }}>{scripture.text}</p>
          <p className="muted">{scripture.ref}</p>
          <label className="row"><input type="checkbox" checked={day.bible} onChange={(e) => setDay((d) => { d.bible = e.target.checked; })} /> Bible reading</label>
          <label className="row"><input type="checkbox" checked={day.prayed} onChange={(e) => setDay((d) => { d.prayed = e.target.checked; })} /> Prayer</label>
          <label className="row"><input type="checkbox" checked={day.devotional} onChange={(e) => setDay((d) => { d.devotional = e.target.checked; })} /> Devotional</label>
          <p className="muted" style={{ marginTop: 12 }}>Reading plan</p>
          <textarea className="area" value={state.faith.readingPlan} onChange={(e) => update((draft) => { draft.faith.readingPlan = e.target.value; })} />
          <p className="muted">Today’s prayer</p>
          <textarea className="area" value={day.prayer} onChange={(e) => setDay((d) => { d.prayer = e.target.value; })} />
          <p className="muted">{date}</p>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Daily devotional checklist</h2>
          <Checklist items={state.faith.devotional} onChange={(items) => update((draft) => { draft.faith.devotional = items; })} />
          <h3 className="serif">Monthly spiritual goals</h3>
          <Checklist items={state.faith.monthlyGoals} onChange={(items) => update((draft) => { draft.faith.monthlyGoals = items; })} />
        </Card>
      </div>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>My prayers for 2027</h2>
          <textarea className="area" style={{ minHeight: 180 }} value={state.faith.prayers2027} onChange={(e) => update((draft) => { draft.faith.prayers2027 = e.target.value; })} />
          <h3 className="serif">Weekly spiritual reflection</h3>
          <textarea className="area" value={state.faith.weeklyReflection} onChange={(e) => update((draft) => { draft.faith.weeklyReflection = e.target.value; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Prayer journal</h2>
          <Notes entries={state.faith.prayerJournal} titlePlaceholder="A prayer" onChange={(entries) => update((draft) => { draft.faith.prayerJournal = entries; })} />
        </Card>
      </div>
      <div className="grid-2">
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Answered prayers</h2>
          <Notes entries={state.faith.answered} titlePlaceholder="How God answered" onChange={(entries) => update((draft) => { draft.faith.answered = entries; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Scripture collection</h2>
          <Notes entries={state.faith.scriptures} titlePlaceholder="Reference" onChange={(entries) => update((draft) => { draft.faith.scriptures = entries; })} />
          <h3 className="serif">Gratitude journal</h3>
          <Notes entries={state.faith.gratitude} titlePlaceholder="I am grateful for" onChange={(entries) => update((draft) => { draft.faith.gratitude = entries; })} />
        </Card>
      </div>
    </div>
  );
}
