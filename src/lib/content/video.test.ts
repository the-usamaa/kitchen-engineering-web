import { describe, expect, it } from "vitest";

import { parseVideoUrl } from "./video";

describe("parseVideoUrl", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "youtube"],
    ["https://youtu.be/dQw4w9WgXcQ", "youtube"],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "youtube"],
    ["https://vimeo.com/123456789", "vimeo"],
    ["https://example.com/clip.mp4", "file"],
  ])("accepts %s", (url, kind) => {
    expect(parseVideoUrl(url)?.kind).toBe(kind);
  });

  it.each([
    "http://youtu.be/dQw4w9WgXcQ",
    "https://youtube.com/watch?v=short",
    "https://example.com/page",
    "javascript:alert(1)",
    "not a url",
  ])("rejects %s", (url) => {
    expect(parseVideoUrl(url)).toBeNull();
  });
});
