"use client";

import { FormEvent, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function todayValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function TurfSearch() {
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [locationError, setLocationError] = useState("");
  const [dateError, setDateError] = useState("");
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const nextLocationError = location.trim()
      ? ""
      : "Enter an area or city to search.";
    const nextDateError = !date
      ? "Choose a date for your match."
      : date < todayValue()
        ? "Choose today or a later date."
        : "";

    setLocationError(nextLocationError);
    setDateError(nextDateError);

    if (nextLocationError || nextDateError) {
      return;
    }

    setMessage("Search is coming soon. Browse the featured turfs below for now.");
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
      <form
        noValidate
        onSubmit={onSubmit}
        className="grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-lg sm:grid-cols-[1fr_1fr_auto] sm:p-6"
      >
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            name="location"
            placeholder="Area or city"
            value={location}
            onChange={(event) => {
              setLocation(event.target.value);
              setLocationError("");
              setMessage("");
            }}
            aria-invalid={Boolean(locationError)}
            aria-describedby={locationError ? "location-error" : undefined}
            className="h-11"
          />
          {locationError ? (
            <p id="location-error" className="text-sm text-destructive" role="alert">
              {locationError}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <div className="relative">
            <Input
              id="date"
              name="date"
              type="date"
              value={date}
              onFocus={(event) => {
                event.currentTarget.min = todayValue();
              }}
              onChange={(event) => {
                setDate(event.target.value);
                setDateError("");
                setMessage("");
              }}
              aria-invalid={Boolean(dateError)}
              aria-describedby={dateError ? "date-error" : undefined}
              className={`relative h-11 pr-10 ${date ? "" : "date-empty"}`}
            />
            {!date ? (
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
                Select a date
              </span>
            ) : null}
            <CalendarDays className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          {dateError ? (
            <p id="date-error" className="text-sm text-destructive" role="alert">
              {dateError}
            </p>
          ) : null}
        </div>
        <div className="flex items-end">
          <Button type="submit" className="h-11 w-full sm:w-auto">
            Search
          </Button>
        </div>
        {message ? (
          <p className="text-sm text-muted-foreground sm:col-span-3" role="status">
            {message}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground sm:col-span-3">
            Enter a location and date to look for a turf.
          </p>
        )}
      </form>
    </section>
  );
}
