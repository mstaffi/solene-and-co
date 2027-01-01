"use client";

import { Card, Checklist, Field, Notes, PageHeader } from "@/components/ui";
import { uid } from "@/lib/dates";
import { useLife } from "@/lib/store";

export default function GrowthPage() {
  const { state, update } = useLife();

  return (
    <div>
      <PageHeader kicker="Personal development" title="The woman I am becoming." copy="Reading, skills, courage, and the quieter work of character." />
      <Card>
        <h2 className="serif" style={{ marginTop: 0 }}>The woman I am becoming</h2>
        <p className="muted">Qualities, habits, and values you want to develop.</p>
        <textarea className="area" style={{ minHeight: 160 }} value={state.growth.becoming} onChange={(e) => update((d) => { d.growth.becoming = e.target.value; })} />
      </Card>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Reading tracker</h2>
          {state.growth.reading.map((book) => (
            <div key={book.id} style={{ display: "grid", gap: 6, marginBottom: 12 }}>
              <Field value={book.title} onChange={(e) => update((d) => { const row = d.growth.reading.find((item) => item.id === book.id); if (row) row.title = e.target.value; })} />
              <Field placeholder="Author" value={book.author} onChange={(e) => update((d) => { const row = d.growth.reading.find((item) => item.id === book.id); if (row) row.author = e.target.value; })} />
              <select className="select" value={book.status} onChange={(e) => update((d) => { const row = d.growth.reading.find((item) => item.id === book.id); if (row) row.status = e.target.value as typeof book.status; })}>
                <option value="to-read">To read</option>
                <option value="reading">Reading</option>
                <option value="finished">Finished</option>
              </select>
              <textarea className="area" value={book.notes} onChange={(e) => update((d) => { const row = d.growth.reading.find((item) => item.id === book.id); if (row) row.notes = e.target.value; })} />
            </div>
          ))}
          <button className="btn soft" onClick={() => update((d) => { d.growth.reading.push({ id: uid(), title: "New book", author: "", status: "to-read", notes: "" }); })}>Add a book</button>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Skills to learn</h2>
          <Checklist items={state.growth.skills} onChange={(items) => update((d) => { d.growth.skills = items; })} />
          <h3 className="serif">Personal projects</h3>
          <Checklist items={state.growth.projects} onChange={(items) => update((d) => { d.growth.projects = items; })} />
        </Card>
      </div>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Confidence goals</h2>
          <Checklist items={state.growth.confidence} onChange={(items) => update((d) => { d.growth.confidence = items; })} />
          <h3 className="serif">Monthly challenges</h3>
          <Checklist items={state.growth.challenges} onChange={(items) => update((d) => { d.growth.challenges = items; })} />
          <h3 className="serif">New experiences</h3>
          <Checklist items={state.growth.experiences} onChange={(items) => update((d) => { d.growth.experiences = items; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Personal reflections</h2>
          <Notes entries={state.growth.reflections} titlePlaceholder="Reflection" onChange={(entries) => update((d) => { d.growth.reflections = entries; })} />
        </Card>
      </div>
    </div>
  );
}
