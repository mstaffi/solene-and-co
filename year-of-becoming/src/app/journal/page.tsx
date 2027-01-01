"use client";

import { Card, Notes, PageHeader, PhotoGallery } from "@/components/ui";
import { useLife } from "@/lib/store";

export default function JournalPage() {
  const { state, update } = useLife();

  return (
    <div>
      <PageHeader kicker="Journal & memories" title="A private keeping of the year." copy="Daily pages, answered prayers, photographs, and a letter for the woman you will be in December." />
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Daily entries</h2>
          <Notes entries={state.journal} titlePlaceholder="Today" onChange={(entries) => update((d) => { d.journal = entries; })} />
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Important moments</h2>
          <Notes entries={state.memories} titlePlaceholder="A moment" onChange={(entries) => update((d) => { d.memories = entries; })} />
          <h3 className="serif">Answered prayers</h3>
          <Notes entries={state.faith.answered} titlePlaceholder="Answered prayer" onChange={(entries) => update((d) => { d.faith.answered = entries; })} />
        </Card>
      </div>
      <Card>
        <h2 className="serif" style={{ marginTop: 0 }}>Photographs</h2>
        <PhotoGallery cards={state.photos} allowReorder onChange={(cards) => update((d) => { d.photos = cards; })} />
        <h3 className="serif">Gratitude</h3>
        <Notes entries={state.faith.gratitude} titlePlaceholder="Grateful for" onChange={(entries) => update((d) => { d.faith.gratitude = entries; })} />
        <h3 className="serif">Monthly reflections</h3>
        {state.months.map((month, index) => (
          <label key={month.key} style={{ display: "block", marginBottom: 8 }}>
            <div className="muted">{month.name}</div>
            <textarea className="area" value={month.reflection} onChange={(e) => update((d) => { d.months[index].reflection = e.target.value; })} />
          </label>
        ))}
      </Card>
      <Card className="">
        <div style={{ marginTop: 16 }}>
          <h2 className="serif" style={{ marginTop: 0 }}>Dear future me</h2>
          <p className="muted">Write a letter to open at the end of 2027. You may seal it until then, or open it sooner if you need to.</p>
          {state.letter.sealed && !state.letter.opened ? (
            <div>
              <p className="serif" style={{ fontSize: 28 }}>This letter is sealed.</p>
              <button className="btn" onClick={() => update((d) => { d.letter.opened = true; })}>Open the letter</button>
            </div>
          ) : (
            <>
              <textarea className="area" style={{ minHeight: 200 }} value={state.letter.body} onChange={(e) => update((d) => { d.letter.body = e.target.value; d.letter.opened = true; })} placeholder="Dear me, at the end of 2027..." />
              <button className="btn soft" style={{ marginTop: 8 }} onClick={() => update((d) => { d.letter.sealed = true; d.letter.opened = false; })}>Seal until later</button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
