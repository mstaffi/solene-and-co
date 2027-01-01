"use client";

import Link from "next/link";
import { useState } from "react";
import { Card, Field, PageHeader, ProgressBar } from "@/components/ui";
import { uid } from "@/lib/dates";
import { checklistProgress } from "@/lib/progress";
import { useLife } from "@/lib/store";

export default function BusinessIndexPage() {
  const { state, update } = useLife();
  const [name, setName] = useState("");

  return (
    <div>
      <PageHeader
        kicker="Business & entrepreneurship"
        title="Work built with care."
        copy="Separate rooms for Luxe Roots, Solène & Co., and creative ventures. Add another business whenever you are ready."
      />
      <div className="grid-3">
        {state.businesses.map((business) => {
          const progress = checklistProgress([...business.goals, ...business.tasks, ...business.milestones, ...business.products, ...business.marketing]);
          const revenue = business.revenue.reduce((sum, item) => sum + item.amount, 0);
          return (
            <Link key={business.id} href={`/business/${business.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Card>
                <div className="brand-kicker">{business.name}</div>
                <h2 className="serif" style={{ fontSize: 32, margin: "8px 0" }}>{business.name}</h2>
                <p className="muted">{business.tagline}</p>
                <ProgressBar value={progress} />
                <p className="muted" style={{ marginTop: 10 }}>{progress}% of tracked work · ${revenue.toLocaleString()} recorded</p>
              </Card>
            </Link>
          );
        })}
      </div>
      <Card className="">
        <form
          className="row"
          style={{ marginTop: 16 }}
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            const id = `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${uid()}`;
            update((draft) => {
              draft.businesses.push({
                id,
                name: name.trim(),
                tagline: "A new venture.",
                goals: [],
                tasks: [],
                milestones: [],
                ideas: [],
                revenue: [],
                products: [],
                marketing: [],
              });
            });
            setName("");
          }}
        >
          <Field value={name} onChange={(event) => setName(event.target.value)} placeholder="Add another business" />
          <button className="btn" type="submit">Create</button>
        </form>
      </Card>
    </div>
  );
}
