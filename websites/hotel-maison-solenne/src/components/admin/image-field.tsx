"use client";

import * as React from "react";

const UNSPLASH = "https://images.unsplash.com/";

export function ImageField({ name, initial }: { name: string; initial: string[] }) {
  const [urls, setUrls] = React.useState(initial);
  const [link, setLink] = React.useState("");
  const [note, setNote] = React.useState("");

  const upload = async (files: FileList | null) => {
    for (const file of Array.from(files ?? [])) {
      setNote(`Uploading ${file.name}…`);
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/admin/upload/", { method: "POST", body }).catch(() => null);
      const data = await res?.json().catch(() => null);
      if (!res?.ok) return setNote(data?.error ?? "The upload didn't work. Please try again.");
      setUrls((u) => [...u, data.url]);
    }
    setNote("Added. Save to keep it.");
  };

  return (
    <div>
      {urls.length > 0 && (
        <ul className="adm-photos">
          {urls.map((u, i) => (
            <li key={u + i}>
              <input type="hidden" name={name} value={u} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.startsWith(UNSPLASH) ? `${u.split("?")[0]}?w=264&h=264&fit=crop&auto=format` : u} alt={`Photo ${i + 1}`} />
              <div className="adm-row">
                {i > 0 && (
                  <button type="button" onClick={() => setUrls([u, ...urls.filter((_, j) => j !== i)])}>
                    Make first
                  </button>
                )}
                <button type="button" onClick={() => setUrls(urls.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="adm-row">
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple aria-label="Upload photos" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="or an Unsplash photo link" aria-label="Photo link" />
        <button
          type="button"
          className="adm-btn"
          data-kind="plain"
          disabled={!link.trim()}
          onClick={() => {
            if (!link.trim().startsWith(UNSPLASH)) return setNote(`Links must start with ${UNSPLASH}`);
            setUrls([...urls, link.trim().split("?")[0]]);
            setLink("");
            setNote("Added. Save to keep it.");
          }}
        >
          Add link
        </button>
      </div>
      <small role="status">{note}</small>
    </div>
  );
}
