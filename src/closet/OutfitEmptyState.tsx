import { Camera, Shirt } from "lucide-react-native";
import { Pressable, View } from "react-native";

import colors from "@/colors";
import { Button, Typography } from "@/design-system/components";

// Shown when the closet has no pieces yet. Both actions open the same picker flow.
export function OutfitEmptyState({
  onPick,
  busy,
  error,
}: {
  onPick: (source: "library" | "camera") => void;
  busy: boolean;
  error: string | null;
}) {
  return (
    <View className="flex-1 pt-2">
      <View className="h-[240px] items-center justify-center rounded-2xl bg-primary-soft">
        <Shirt size={64} color={colors.primary} strokeWidth={1.4} />
      </View>

      <View className="items-center pb-6 pt-6">
        <Typography variant="heading" className="text-center">
          Add your first outfit
        </Typography>
        <Typography variant="subtitle" className="mt-2 text-center">
          Choose a photo and AI will turn each item into a closet piece.
        </Typography>
      </View>

      {error && (
        <Typography variant="caption" className="mb-3 text-center text-danger">
          {error}
        </Typography>
      )}

      <Button
        label={busy ? "Opening…" : "Choose from gallery"}
        disabled={busy}
        onPress={() => onPick("library")}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Take a photo"
        disabled={busy}
        onPress={() => onPick("camera")}
        className="min-h-[48px] flex-row items-center justify-center"
      >
        <Camera size={19} color={colors.primary} strokeWidth={1.7} />
        <Typography className="ml-2 font-medium text-primary">
          Take a photo
        </Typography>
      </Pressable>
    </View>
  );
}
