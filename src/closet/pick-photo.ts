import * as ImagePicker from "expo-image-picker";

export class PermissionDeniedError extends Error {
  constructor(source: "library" | "camera") {
    super(
      source === "camera"
        ? "Allow camera access in Settings to take an outfit photo."
        : "Allow photo access in Settings to choose an outfit photo.",
    );
  }
}

// Returns the chosen photo's local URI, or null when the user cancels.
export async function pickOutfitPhoto(
  source: "library" | "camera",
): Promise<string | null> {
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new PermissionDeniedError("camera");
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    return result.canceled ? null : result.assets[0].uri;
  }

  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PermissionDeniedError("library");
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 1,
  });
  return result.canceled ? null : result.assets[0].uri;
}
