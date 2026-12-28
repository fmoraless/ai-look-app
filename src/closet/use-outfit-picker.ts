import { router } from "expo-router";
import { useState } from "react";

import { errorMessage } from "@/auth/auth-ui";
import { pickOutfitPhoto } from "@/closet/pick-photo";

// Opens the gallery or camera, then moves to the preview screen with the photo.
export function useOutfitPicker() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(source: "library" | "camera") {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const uri = await pickOutfitPhoto(source);
      if (uri) router.push({ pathname: "/add-outfit", params: { uri } });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return { pick, busy, error };
}
