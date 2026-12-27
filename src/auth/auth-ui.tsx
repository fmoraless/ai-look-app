import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { useAuth, type Profile } from "@/auth/context";
import colors from "@/colors";
import { Typography, Wordmark } from "@/design-system/components";
import { useOnboarding } from "@/onboarding/context";

// Where a signed-in user goes when there is no onboarding to save.
export function afterAuthRoute(profile: Profile | null) {
  return profile?.onboardedAt ? "/home" : "/onboarding/style";
}

// After sign-in or sign-up: if the user just finished onboarding, save those
// choices to the server and open home. Otherwise use the profile's state.
export function useFinishAuth() {
  const { saveOnboarding } = useAuth();
  const { completed, selections } = useOnboarding();

  return async (profile: Profile) => {
    if (!profile.onboardedAt && completed) {
      await saveOnboarding(selections);
      router.replace("/home");
      return;
    }
    router.replace(afterAuthRoute(profile));
  };
}

export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Try again.";
}

export function AuthHeader() {
  return (
    <View className="h-12 flex-row items-center">
      <View className="w-11 items-start">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          className="h-11 w-11 items-start justify-center"
        >
          <ChevronLeft size={24} color={colors.foreground} strokeWidth={1.7} />
        </Pressable>
      </View>
      <View className="flex-1 items-center">
        <Wordmark />
      </View>
      <View className="w-11" />
    </View>
  );
}

export function OrDivider() {
  return (
    <View className="flex-row items-center gap-3 py-4">
      <View className="h-px flex-1 bg-divider" />
      <Typography variant="caption">or</Typography>
      <View className="h-px flex-1 bg-divider" />
    </View>
  );
}
