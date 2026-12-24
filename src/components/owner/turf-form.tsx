"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TurfListItem } from "@/lib/api";
import { createTurf, TurfFormInput, updateTurf } from "@/lib/turfs";

const emptyForm: TurfFormInput = {
  name: "",
  description: "",
  location: "",
  pricePerHour: "",
  imageUrl: "",
  openHour: "6",
  closeHour: "23",
  isActive: true,
};

function toForm(turf?: TurfListItem): TurfFormInput {
  if (!turf) return emptyForm;
  return {
    name: turf.name,
    description: turf.description,
    location: turf.location,
    pricePerHour: turf.pricePerHour,
    imageUrl: turf.imageUrl ?? "",
    openHour: String(turf.openHour),
    closeHour: String(turf.closeHour),
    isActive: turf.isActive ?? true,
  };
}

function formatHour(hour: number) {
  if (hour === 24) return "12:00 AM (next day)";
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
}

export function TurfForm({
  turf,
  basePath = "/owner/turfs",
}: {
  turf?: TurfListItem;
  basePath?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<TurfFormInput>(toForm(turf));
  const [errors, setErrors] = useState<Partial<Record<keyof TurfFormInput, string>>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField<K extends keyof TurfFormInput>(key: K, value: TurfFormInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setError("");
  }

  function validate() {
    const nextErrors: Partial<Record<keyof TurfFormInput, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (form.description.trim().length < 10) {
      nextErrors.description = "Description must be at least 10 characters.";
    }
    if (form.location.trim().length < 2) {
      nextErrors.location = "Location must be at least 2 characters.";
    }
    if (!form.pricePerHour || Number(form.pricePerHour) <= 0) {
      nextErrors.pricePerHour = "Enter a price greater than 0.";
    }
    if (form.imageUrl.trim()) {
      try {
        new URL(form.imageUrl.trim());
      } catch {
        nextErrors.imageUrl = "Enter a valid image URL.";
      }
    }
    const openHour = Number(form.openHour);
    const closeHour = Number(form.closeHour);
    if (!Number.isInteger(openHour) || openHour < 0 || openHour > 23) {
      nextErrors.openHour = "Open hour must be between 0 and 23.";
    }
    if (!Number.isInteger(closeHour) || closeHour < 1 || closeHour > 24) {
      nextErrors.closeHour = "Close hour must be between 1 and 24.";
    } else if (closeHour <= openHour) {
      nextErrors.closeHour = "Close hour must be after open hour.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (turf) {
        await updateTurf(turf.id, form);
      } else {
        await createTurf(form);
      }
      router.push(basePath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this turf");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Turf name</Label>
        <Input
          id="name"
          value={form.name}
          onChange={(event) => updateField("name", event.target.value)}
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name ? <p className="text-sm text-destructive">{errors.name}</p> : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          aria-invalid={Boolean(errors.description)}
          className="min-h-28 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
        {errors.description ? (
          <p className="text-sm text-destructive">{errors.description}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Use at least 10 characters.</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          value={form.location}
          onChange={(event) => updateField("location", event.target.value)}
          aria-invalid={Boolean(errors.location)}
        />
        {errors.location ? <p className="text-sm text-destructive">{errors.location}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="pricePerHour">Price per hour</Label>
          <Input
            id="pricePerHour"
            type="number"
            min="1"
            step="1"
            value={form.pricePerHour}
            onChange={(event) => updateField("pricePerHour", event.target.value)}
            aria-invalid={Boolean(errors.pricePerHour)}
          />
          {errors.pricePerHour ? (
            <p className="text-sm text-destructive">{errors.pricePerHour}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="openHour">Open hour</Label>
          <select
            id="openHour"
            value={form.openHour}
            onChange={(event) => updateField("openHour", event.target.value)}
            aria-invalid={Boolean(errors.openHour)}
            className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {Array.from({ length: 24 }).map((_, hour) => (
              <option key={hour} value={hour}>
                {formatHour(hour)}
              </option>
            ))}
          </select>
          {errors.openHour ? <p className="text-sm text-destructive">{errors.openHour}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="closeHour">Close hour</Label>
          <select
            id="closeHour"
            value={form.closeHour}
            onChange={(event) => updateField("closeHour", event.target.value)}
            aria-invalid={Boolean(errors.closeHour)}
            className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {Array.from({ length: 24 }).map((_, index) => {
              const hour = index + 1;
              return (
                <option key={hour} value={hour}>
                  {formatHour(hour)}
                </option>
              );
            })}
          </select>
          {errors.closeHour ? <p className="text-sm text-destructive">{errors.closeHour}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL</Label>
        <Input
          id="imageUrl"
          value={form.imageUrl}
          onChange={(event) => updateField("imageUrl", event.target.value)}
          placeholder="https://"
          aria-invalid={Boolean(errors.imageUrl)}
        />
        {errors.imageUrl ? (
          <p className="text-sm text-destructive">{errors.imageUrl}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Optional. Paste a public image link.</p>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(event) => updateField("isActive", event.target.checked)}
        />
        Show this turf to players
      </label>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="h-10" disabled={loading}>
        {loading ? "Saving..." : turf ? "Save changes" : "Create turf"}
      </Button>
    </form>
  );
}
