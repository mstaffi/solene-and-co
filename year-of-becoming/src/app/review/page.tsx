"use client";

import { Card, PageHeader, PhotoGallery, Stat } from "@/components/ui";
import { goalsCompletion } from "@/lib/progress";
import { useLife } from "@/lib/store";

export default function ReviewPage() {
  const { state, update } = useLife();
  const completed = state.goals.filter((goal) => goal.status === "completed");
  const milestones = state.months.flatMap((month) => month.milestones.filter((item) => item.done).map((item) => `${month.name}: ${item.title}`));
  const revenue = state.businesses.reduce((sum, business) => sum + business.revenue.reduce((inner, item) => inner + item.amount, 0), 0);
  const photos = [
    ...state.photos,
    ...state.vision.flatMap((collection) => collection.cards),
    ...state.beauty.hairLogs.filter((log) => log.photo).map((log) => ({ id: log.id, src: log.photo as string, caption: log.month })),
  ];

  return (
    <div>
      <PageHeader
        kicker="December 2027"
        title="My 2027 in review"
        copy="This page gathers what you actually saved. It grows as the year does."
      />
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <Stat label="Goals achieved" value={`${completed.length}`} hint={`${goalsCompletion(state.goals)}% of goals`} />
        <Stat label="Milestones" value={`${milestones.length}`} hint="marked complete" />
        <Stat label="Prayers answered" value={`${state.faith.answered.length}`} />
        <Stat label="Business revenue" value={`$${revenue.toLocaleString()}`} hint="from recorded entries" />
      </div>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Goals achieved</h2>
          {completed.length === 0 ? <p className="muted">Completed goals will be listed here.</p> : <ul>{completed.map((goal) => <li key={goal.id}>{goal.title}</li>)}</ul>}
          <h3 className="serif">Milestones reached</h3>
          {milestones.length === 0 ? <p className="muted">No milestones marked yet.</p> : <ul>{milestones.map((item) => <li key={item}>{item}</li>)}</ul>}
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Prayers answered</h2>
          {state.faith.answered.length === 0 ? <p className="muted">Answered prayers will gather here.</p> : state.faith.answered.map((entry) => <p key={entry.id}><strong>{entry.title}.</strong> {entry.body}</p>)}
          <h3 className="serif">Favourite memories</h3>
          {state.memories.length === 0 ? <p className="muted">Saved moments will appear here.</p> : state.memories.map((entry) => <p key={entry.id}><strong>{entry.title}.</strong> {entry.body}</p>)}
        </Card>
      </div>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Business achievements</h2>
          <textarea className="area" value={state.reviewNotes.business} onChange={(e) => update((d) => { d.reviewNotes.business = e.target.value; })} />
          {state.businesses.map((business) => (
            <p key={business.id} className="muted">{business.name}: ${business.revenue.reduce((sum, item) => sum + item.amount, 0).toLocaleString()} recorded</p>
          ))}
          <h3 className="serif">Personal growth</h3>
          <textarea className="area" value={state.reviewNotes.growth} onChange={(e) => update((d) => { d.reviewNotes.growth = e.target.value; })} />
          {state.growth.becoming ? <p className="serif" style={{ fontSize: 22 }}>{state.growth.becoming}</p> : null}
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Lessons learned</h2>
          <textarea className="area" value={state.reviewNotes.lessons} onChange={(e) => update((d) => { d.reviewNotes.lessons = e.target.value; })} />
          <h3 className="serif">What I want to remember</h3>
          <textarea className="area" value={state.reviewNotes.favourites} onChange={(e) => update((d) => { d.reviewNotes.favourites = e.target.value; })} />
          <h3 className="serif">The woman I became</h3>
          <p className="muted">{state.growth.becoming || "Your words from the year will rest here."}</p>
        </Card>
      </div>
      <Card>
        <h2 className="serif" style={{ marginTop: 0 }}>Photos from the year</h2>
        <PhotoGallery cards={state.photos} onChange={(cards) => update((d) => { d.photos = cards; })} />
        {photos.length > 0 ? (
          <div className="masonry" style={{ marginTop: 16 }}>
            {photos.slice(0, 12).map((photo) => (
              <figure key={photo.id} className="tile" style={{ margin: "0 0 16px" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="photo" src={photo.src} alt={photo.caption} style={{ height: "auto" }} />
                <figcaption className="muted">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
