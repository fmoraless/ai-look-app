import { router, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { ActivityIndicator, Pressable, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";

import { useAuth } from "@/auth/context";
import colors from "@/colors";
import { ClosetGrid } from "@/closet/ClosetGrid";
import { useCloset } from "@/closet/context";
import {
  addAnalyzedItems,
  analyzeOutfitPhoto,
  pipelineErrorMessage,
  prepareOutfitPhoto,
  type Analysis,
  type Stage,
} from "@/closet/pipeline";
import type { ClosetItem } from "@/closet/types";
import { Button, Screen, Typography } from "@/design-system/components";

type Phase = "preview" | "working" | "done" | "error";
type UiStage = "preparing" | "analyzing" | Stage;

const STAGE_LABEL: Record<UiStage, (count: number) => string> = {
  preparing: () => "Preparing your photo…",
  analyzing: () => "Finding each piece with AI…",
  cropping: (count) => `Cropping ${count} ${count === 1 ? "piece" : "pieces"}…`,
  uploading: () => "Uploading to your closet…",
  saving: () => "Saving to your wardrobe…",
};

// Preview a chosen photo, then turn it into closet pieces.
// Each failure keeps the photo and the analysis so "Try again" resumes where it stopped.
export default function AddOutfit() {
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const { getToken } = useAuth();
  const { addItems } = useCloset();

  const [phase, setPhase] = useState<Phase>("preview");
  const [stage, setStage] = useState<UiStage>("preparing");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [added, setAdded] = useState<ClosetItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    const token = getToken();
    if (!token || !uri) {
      setMessage("Sign in again to add this outfit.");
      setPhase("error");
      return;
    }

    setPhase("working");
    setMessage(null);
    try {
      let current = analysis;
      if (!current) {
        setStage("preparing");
        const photo = await prepareOutfitPhoto(uri);
        setStage("analyzing");
        current = await analyzeOutfitPhoto(token, photo);
        setAnalysis(current);
      }
      const saved = await addAnalyzedItems(token, current, setStage);
      addItems(saved);
      setAdded(saved);
      setPhase("done");
    } catch (caught) {
      setMessage(pipelineErrorMessage(caught));
      setPhase("error");
    }
  }

  const busy = phase === "working";
  const count = analysis?.items.length ?? 0;

  return (
    <Screen>
      <View className="h-12 flex-row items-center">
        <View className="w-11 items-start">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            disabled={busy}
            onPress={() => router.back()}
            className="h-11 w-11 items-start justify-center"
          >
            <ChevronLeft
              size={24}
              color={colors.foreground}
              strokeWidth={1.7}
            />
          </Pressable>
        </View>
        <View className="flex-1 items-center">
          <Typography variant="heading">Add outfit</Typography>
        </View>
        <View className="w-11" />
      </View>

      {phase === "done" ? (
        <ClosetGrid
          items={added}
          header={
            <View className="items-center pb-6 pt-4">
              <Typography variant="title" className="text-center">
                {`${added.length} ${added.length === 1 ? "piece" : "pieces"} added`}
              </Typography>
              <Typography variant="subtitle" className="mt-2 text-center">
                AI turned your photo into individual pieces.
              </Typography>
            </View>
          }
          footer={
            <View className="gap-3 pt-2">
              <Button
                label="View my closet"
                onPress={() => router.replace("/closet")}
              />
              <Button
                label="Add another photo"
                variant="secondary"
                onPress={() => router.back()}
              />
            </View>
          }
        />
      ) : (
        <View className="flex-1 pb-4">
          <View className="items-center pb-5 pt-4">
            <Typography variant="title" className="text-center">
              Your outfit
            </Typography>
            <Typography variant="subtitle" className="mt-1 text-center">
              Make sure the photo shows the whole outfit.
            </Typography>
          </View>

          <View className="min-h-[200px] flex-1 overflow-hidden rounded-2xl bg-media">
            {uri && (
              <Image
                source={{ uri }}
                contentFit="cover"
                contentPosition="top"
                accessibilityRole="image"
                accessibilityLabel="Outfit photo to add"
                style={{
                  width: "100%",
                  height: "100%",
                  opacity: busy ? 0.6 : 1,
                }}
              />
            )}
          </View>

          <View className="pt-4" accessibilityLiveRegion="polite">
            {busy && (
              <View className="flex-row items-center justify-center gap-3 pb-3">
                <ActivityIndicator color={colors.primary} />
                <Typography variant="caption">
                  {STAGE_LABEL[stage](count)}
                </Typography>
              </View>
            )}
            {phase === "error" && message && (
              <Typography
                variant="caption"
                className="pb-3 text-center text-danger"
              >
                {message}
              </Typography>
            )}
            <Button
              label={
                busy
                  ? "Adding to closet…"
                  : phase === "error"
                    ? "Try again"
                    : "Add outfit to closet"
              }
              disabled={busy || !uri}
              onPress={run}
            />
          </View>
        </View>
      )}
    </Screen>
  );
}
