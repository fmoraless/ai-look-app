import type { ImageSource } from "expo-image";

const BASE = "https://images.unsplash.com";

// Unsplash photo ids are hotlinked from images.unsplash.com, sized by the CDN.
export function unsplash(
  id: string,
  width: number,
  height?: number,
): ImageSource {
  const size = `w=${width}${height ? `&h=${height}` : ""}`;
  return {
    uri: `${BASE}/${id}?auto=format&fit=crop&q=75&${size}`,
  };
}
