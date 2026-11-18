/** Testimonial videos are linked, not uploaded: YouTube, Vimeo, or a direct https .mp4/.webm file. */
export type VideoSource =
  { kind: "youtube" | "vimeo"; embed: string } | { kind: "file"; src: string };

const YOUTUBE_ID = /^[\w-]{11}$/;

export function parseVideoUrl(raw: string): VideoSource | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id =
      host === "youtu.be"
        ? parts[0]
        : parts[0] === "watch"
          ? url.searchParams.get("v")
          : ["embed", "shorts", "live"].includes(parts[0])
            ? parts[1]
            : null;
    if (!id || !YOUTUBE_ID.test(id)) return null;
    return { kind: "youtube", embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname
      .split("/")
      .filter(Boolean)
      .find((p) => /^\d{5,}$/.test(p));
    if (!id) return null;
    return { kind: "vimeo", embed: `https://player.vimeo.com/video/${id}` };
  }

  if (/\.(mp4|webm)$/i.test(url.pathname)) return { kind: "file", src: url.toString() };
  return null;
}
