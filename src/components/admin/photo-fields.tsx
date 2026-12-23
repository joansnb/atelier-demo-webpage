"use client";

import { useState } from "react";
import { TextField } from "@/components/account/text-field";
import {
  MAX_PHOTOS,
  photoField,
  type FieldErrors,
} from "@/lib/product-input";
import type { Photo } from "@/lib/sample-data";

const roles = ["Main photo", "Second photo, shown on hover"];

type PhotoFieldsProps = {
  photos: Photo[];
  errors: FieldErrors;
  /** Errors belong to a position in the list, so removing a photo clears them. */
  onRemove: () => void;
};

export function PhotoFields({ photos, errors, onRemove }: PhotoFieldsProps) {
  const [rows, setRows] = useState<{ key: number; photo?: Photo }[]>(() =>
    photos.length > 0
      ? photos.map((photo, key) => ({ key, photo }))
      : [{ key: 0 }],
  );

  return (
    <fieldset>
      <legend className="text-base font-medium">Photos</legend>
      <p className="mt-1 text-sm text-muted">
        Links to Unsplash photos, up to {MAX_PHOTOS}. The product page shows
        them in this order.
      </p>
      {rows.map(({ key, photo }, index) => (
        <div key={key} className="mt-6 space-y-4 border-t border-line pt-4">
          <div className="flex min-h-11 items-center justify-between gap-6 text-sm">
            <p className="font-medium">{roles[index] ?? `Photo ${index + 1}`}</p>
            {rows.length > 1 && (
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => {
                  setRows(rows.filter((row) => row.key !== key));
                  onRemove();
                  // This button is about to disappear.
                  document.getElementById("add-photo")?.focus();
                }}
                className="text-link cursor-pointer py-3"
              >
                Remove
              </button>
            )}
          </div>
          <TextField
            label="Address"
            name={photoField(index, "src")}
            type="url"
            defaultValue={photo?.src}
            placeholder="https://images.unsplash.com/photo-…"
            error={errors[photoField(index, "src")]}
          />
          <TextField
            label="Description"
            name={photoField(index, "alt")}
            defaultValue={photo?.alt}
            hint="What the photo shows, for people who can't see it."
            error={errors[photoField(index, "alt")]}
          />
          <TextField
            label="Focus point (optional)"
            name={photoField(index, "position")}
            defaultValue={photo?.position}
            hint="Which part to keep when the photo is cropped, such as 50% 20%."
            error={errors[photoField(index, "position")]}
          />
        </div>
      ))}
      <button
        id="add-photo"
        type="button"
        aria-disabled={rows.length >= MAX_PHOTOS}
        onClick={() => {
          if (rows.length >= MAX_PHOTOS) return;
          const key = Math.max(...rows.map((row) => row.key)) + 1;
          setRows([...rows, { key }]);
        }}
        className="text-link mt-4 cursor-pointer py-3 text-sm font-medium aria-disabled:cursor-default aria-disabled:text-muted"
      >
        Add a photo
      </button>
    </fieldset>
  );
}
