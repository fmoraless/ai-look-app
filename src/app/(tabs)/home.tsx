import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useAuth } from "@/auth/context";
import { ClosetGrid } from "@/closet/ClosetGrid";
import { OutfitEmptyState } from "@/closet/OutfitEmptyState";
import { useCloset } from "@/closet/context";
import { useOutfitPicker } from "@/closet/use-outfit-picker";
import { WardrobeHeader } from "@/closet/WardrobeHeader";
import {
  Button,
  Screen,
  Typography,
  Wordmark,
} from "@/design-system/components";

// First tab. The wardrobe, plus the entry point for adding an outfit photo.
export default function Home() {
  const { status, profile, user } = useAuth();
  const closet = useCloset();
  const picker = useOutfitPicker();

  if (status === "loading") return null;
  if (status === "signedOut" || !profile) return <Redirect href="/" />;

  const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();
  const loadingFirstTime =
    closet.status === "loading" && closet.items.length === 0;

  return (
    <Screen>
      <View className="flex-row items-center justify-between pb-2 pt-3">
        <Wordmark />
        <View
          accessibilityRole="image"
          accessibilityLabel="Your account"
          className="h-11 w-11 items-center justify-center rounded-full bg-primary-soft"
        >
          <Typography variant="heading" className="text-primary">
            {initial}
          </Typography>
        </View>
      </View>

      <ClosetGrid
        items={closet.items}
        header={
          <WardrobeHeader
            title="My wardrobe"
            count={closet.items.length}
            onAdd={() => picker.pick("library")}
            busy={picker.busy}
          />
        }
        footer={
          closet.items.length > 0 ? (
            <View className="pt-2">
              <Typography variant="caption" className="text-center">
                Pieces are added automatically from your outfit photos.
              </Typography>
            </View>
          ) : undefined
        }
        empty={
          loadingFirstTime ? (
            <View className="items-center py-16">
              <ActivityIndicator />
            </View>
          ) : closet.status === "error" && closet.items.length === 0 ? (
            <View className="items-center gap-3 py-16">
              <Typography variant="caption" className="text-center text-danger">
                We couldn’t load your wardrobe.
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
