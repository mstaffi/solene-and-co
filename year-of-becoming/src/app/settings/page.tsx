"use client";

import { useState } from "react";
import { Card, Field, PageHeader } from "@/components/ui";
import { useLife } from "@/lib/store";
import type { AppState } from "@/lib/types";

export default function SettingsPage() {
  const { state, update, replace, reset } = useLife();
  const [message, setMessage] = useState("");
  const [habit, setHabit] = useState("");

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `year-of-becoming-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Backup downloaded.");
  }

  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as AppState;
      if (parsed.version !== 1) throw new Error("Unknown backup");
      replace(parsed);
      setMessage("Backup restored.");
    } catch {
      setMessage("That file could not be restored.");
    }
  }

  return (
    <div>
      <PageHeader kicker="Settings" title="Keep this year yours." copy="Your dashboard is saved in this browser. Export a backup before you change devices or clear browser data." />
      <div className="grid-2">
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Your details</h2>
          <label>
            <div className="muted">Name, if you want it here</div>
            <Field value={state.profileName} onChange={(e) => update((d) => { d.profileName = e.target.value; })} />
          </label>
          <label style={{ display: "block", marginTop: 12 }}>
            <div className="muted">Wedding date</div>
            <Field type="date" value={state.weddingDate} onChange={(e) => update((d) => { d.weddingDate = e.target.value; })} />
          </label>
          <h3 className="serif">Daily habits</h3>
          {state.habits.map((item) => (
            <div key={item.id} className="row" style={{ marginBottom: 8 }}>
              <Field value={item.title} onChange={(e) => update((d) => { const row = d.habits.find((habitItem) => habitItem.id === item.id); if (row) row.title = e.target.value; })} />
              <button className="btn danger" onClick={() => update((d) => { d.habits = d.habits.filter((habitItem) => habitItem.id !== item.id); })}>Remove</button>
            </div>
          ))}
          <form className="row" onSubmit={(event) => {
            event.preventDefault();
            if (!habit.trim()) return;
            update((d) => { d.habits.push({ id: `habit-${Date.now()}`, title: habit.trim(), category: "growth" }); });
            setHabit("");
          }}>
            <Field value={habit} onChange={(e) => setHabit(e.target.value)} placeholder="Add a habit" />
            <button className="btn soft" type="submit">Add</button>
          </form>
        </Card>
        <Card>
          <h2 className="serif" style={{ marginTop: 0 }}>Backup</h2>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <button className="btn" onClick={exportBackup}>Export my year</button>
            <label className="btn ghost">
              Restore a backup
              <input type="file" accept="application/json" hidden onChange={(e) => importBackup(e.target.files?.[0])} />
            </label>
          </div>
          <button
            className="btn danger"
            style={{ marginTop: 16 }}
            onClick={() => {
              if (window.confirm("Restore the starting sample content? Your current entries will be replaced.")) reset();
            }}
          >
            Restore sample year
          </button>
          {message ? <p className="muted">{message}</p> : null}
          <p className="muted" style={{ marginTop: 16 }}>Sample photographs are from Unsplash and can be replaced with your own.</p>
        </Card>
      </div>
    </div>
  );
}
