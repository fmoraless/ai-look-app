import { ActivityIndicator, View } from "react-native";

import { useAuth } from "@/auth/context";
import { ClosetGrid } from "@/closet/ClosetGrid";
import { OutfitEmptyState } from "@/closet/OutfitEmptyState";
import { useCloset } from "@/closet/context";
import { useOutfitPicker } from "@/closet/use-outfit-picker";
import { WardrobeHeader } from "@/closet/WardrobeHeader";
import { Button, Screen, Typography } from "@/design-system/components";

// Second tab. Every saved garment, newest first.
export default function Closet() {
  const { status } = useAuth();
  const closet = useCloset();
  const picker = useOutfitPicker();

  if (status !== "signedIn") return null;

  return (
    <Screen>
      <ClosetGrid
        items={closet.items}
        header={
          <WardrobeHeader
            title="My closet"
            count={closet.items.length}
            onAdd={() => picker.pick("library")}
            busy={picker.busy}
          />
        }
        empty={
          closet.status === "loading" || closet.status === "idle" ? (
            <View className="items-center py-16">
              <ActivityIndicator />
            </View>
          ) : closet.status === "error" ? (
            <View className="items-center gap-3 py-16">
              <Typography variant="caption" className="text-center text-danger">
                We couldn’t load your closet.
              </Typography>
              <Button
                label="Try again"
                variant="secondary"
                onPress={closet.refresh}
              />
            </View>
          ) : (
            <OutfitEmptyState
              onPick={picker.pick}
              busy={picker.busy}
              error={picker.error}
            />
          )
        }
      />
    </Screen>
  );
}
