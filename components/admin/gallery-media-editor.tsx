"use client";

import { useState } from "react";
import { MediaPathField } from "@/components/admin/media-path-field";

type GalleryItem = { id: string; path: string };

export function GalleryMediaEditor({ values }: { values: string[] }) {
  const [items, setItems] = useState<GalleryItem[]>(() =>
    values.length
      ? values.map((path, index) => ({ id: `saved-${index}-${path}`, path }))
      : [{ id: "new-visual", path: "" }],
  );

  return (
    <fieldset className="admin-gallery-editor admin-field-full">
      <legend>Visuels supplémentaires</legend>
      <p>Ajoute plusieurs logos, déclinaisons ou affiches. Ils apparaîtront dans la galerie publique une fois le projet publié.</p>
      <div className="admin-gallery-media-list">
        {items.map((item, index) => (
          <div className="admin-gallery-media-item" key={item.id}>
            <MediaPathField
              name="gallery_paths"
              inputId={`gallery-path-${item.id}`}
              label={`Visuel de galerie ${index + 1}`}
              value={item.path}
              accept="image/jpeg,image/png,image/webp,image/avif"
            />
            <button
              className="admin-text-button"
              type="button"
              onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
            >
              Retirer ce visuel
            </button>
          </div>
        ))}
      </div>
      <button
        className="admin-button admin-button-small"
        type="button"
        disabled={items.length >= 30}
        onClick={() => setItems((current) => [...current, { id: crypto.randomUUID(), path: "" }])}
      >
        + Ajouter un visuel
      </button>
    </fieldset>
  );
}
