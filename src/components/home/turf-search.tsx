"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TurfSearch() {
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Search is coming soon. Browse the featured turfs below for now.");
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <form
        onSubmit={onSubmit}
        className="-mt-10 grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-lg transition-shadow duration-300 hover:shadow-xl sm:grid-cols-[1fr_1fr_auto] sm:p-5"
      >
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" placeholder="Area or city" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" name="date" type="date" />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full sm:w-auto">
            Search
          </Button>
        </div>
        {message ? (
          <p className="text-sm text-muted-foreground sm:col-span-3">{message}</p>
        ) : null}
      </form>
    </section>
  );
}
