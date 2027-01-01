import { scoped } from "./scope";
import React, { useState, useEffect, useRef } from "react";
export function Player({ r, t, store }) {
  const ref = useRef(),
    [url, set] = useState(""),
    [note, type] = useState("");
  useEffect(() => {
    let u,
      live = true;
    fetch(scoped(r.file))
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject()))
      .then((b) => {
        if (live) {
          u = URL.createObjectURL(
            new Blob([b], {
              type: r.filename.toLowerCase().endsWith(".mp4")
                ? "video/mp4"
                : "video/webm",
            }),
          );
          set(u);
        }
      })
      .catch(() => set("error"));
    return () => {
      live = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [r.file]);
  if (!url || url === "error") return <p>{url ? t("Indisponible") : "…"}</p>;
  return (
    <div>
      <video
        style={{ width: "100%", maxHeight: 340 }}
        ref={ref}
        controls
        playsInline
        src={url}
      />
      <div className="toolbar">
        <input
          placeholder={t("Observations")}
          value={note}
          onChange={(e) => type(e.target.value)}
        />
        <button
          disabled={!note.trim()}
          onClick={() => {
            store({
              ...r,
              clips: [
                ...(r.clips || []),
                { at: Math.floor(ref.current.currentTime), text: note },
              ],
            }).then((ok) => ok && type(""));
          }}
        >
          {t("Ajouter une note")}
        </button>
      </div>
      {r.clips?.map((x, i) => (
        <button key={i} onClick={() => (ref.current.currentTime = x.at)}>
          {Math.floor(x.at / 60)}:{String(x.at % 60).padStart(2, "0")} ·{" "}
          {x.text}
        </button>
      ))}
    </div>
  );
}
export async function extract(file) {
  const pdf = await import("/pdf.mjs");
  pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
  let doc = await pdf.getDocument({
      data: await file.arrayBuffer(),
      isEvalSupported: false,
    }).promise,
    text = "";
  try {
    for (
      let i = 1;
      i <= Math.min(15, doc.numPages) && text.length < 6000;
      i++
    ) {
      const p = await doc.getPage(i);
      text +=
        (await p.getTextContent()).items.map((x) => x.str).join(" ") + "\n";
    }
    return text.slice(0, 6000);
  } finally {
    await doc.destroy();
  }
}
export function detect(text, axes, L) {
  return axes.flatMap((a) => {
    let words = [a, ...L[a]];
    let key = words.find((w) => text.toLowerCase().includes(w.toLowerCase()));
    let m =
      key &&
      text.match(
        new RegExp(
          key + "[ :–-]{1,6}([0-9]{1,3})(?: ?/ ?(10|100)\\b| ?%|\\b)",
          "i",
        ),
      );
    if (!m) return [];
    let level = Number(m[1]) * (m[2] === "10" ? 10 : 1);
    return level <= 100 ? [{ title: a, level }] : [];
  });
}
