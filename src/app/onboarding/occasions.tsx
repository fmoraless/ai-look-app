import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { errorMessage } from "@/auth/auth-ui";
import { useAuth } from "@/auth/context";
import {
  Button,
  ChoiceRow,
  OnboardingHeader,
  Screen,
  Typography,
} from "@/design-system/components";
import { useOnboarding } from "@/onboarding/context";
import { occasions } from "@/onboarding/data";

export default function OccasionsStep() {
  const { selections, toggle, markCompleted } = useOnboarding();
  const { status, saveOnboarding } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signedIn = status === "signedIn";

  // Without an account, the choices are kept in memory and the user creates
  // or logs into an account; the choices are saved right after that.
  async function finish() {
    setError(null);
    markCompleted();
    if (!signedIn) {
      router.push("/sign-up");
      return;
    }
    setSaving(true);
    try {
      await saveOnboarding(selections);
      router.replace("/home");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <OnboardingHeader
        step={3}
        total={3}
        onBack={() => router.back()}
        onSkip={finish}
      />
      <View className="pb-4 pt-3">
        <Typography variant="title">What do you dress for?</Typography>
        <Typography variant="subtitle" className="mt-1">
          Pick your everyday occasions.
        </Typography>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-4"
      >
        {occasions.map(({ id, label, image }, index) => (
          <ChoiceRow
            key={id}
            label={label}
            image={image}
            divider={index < occasions.length - 1}
            selected={selections.occasions.includes(id)}
            onPress={() => toggle("occasions", id)}
          />
        ))}
      </ScrollView>

      <View className="gap-2 pb-4 pt-2">
        {error && (
          <Typography variant="caption" className="text-foreground">
            {error}
          </Typography>
        )}
        <Button
          label={
            saving ? "Saving..." : signedIn ? "Build my wardrobe" : "Continue"
          }
          disabled={saving || selections.occasions.length === 0}
          onPress={finish}
        />
      </View>
    </Screen>
  );
}
