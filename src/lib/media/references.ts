import { MEDIA_ID_KEY } from "./rules";

/** True if `value` holds `id` under a key that follows the MEDIA_ID_KEY convention, at any depth. */
export function jsonReferencesMedia(value: unknown, id: number, key = ""): boolean {
  if (Array.isArray(value)) {
    // Array items inherit the array's key: `imageIds: [3, 5]`.
    return value.some((item) => jsonReferencesMedia(item, id, key));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).some(([k, v]) => jsonReferencesMedia(v, id, k));
  }
  return value === id && MEDIA_ID_KEY.test(key);
}
