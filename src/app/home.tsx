import { Redirect, router } from "expo-router";
import { View } from "react-native";

import { useAuth } from "@/auth/context";
import {
  Button,
  Screen,
  Typography,
  Wordmark,
} from "@/design-system/components";

function count(value: number, noun: string) {
  return `${value} ${noun}${value === 1 ? "" : "s"}`;
}

// Destination after onboarding. Preferences come from the server profile,
// so they survive app restarts.
export default function Home() {
  const { status, profile, signOut } = useAuth();

  if (status === "loading") return null;
  if (status === "signedOut" || !profile) return <Redirect href="/" />;

  return (
    <Screen>
      <View className="items-center pb-5 pt-3">
        <Wordmark />
      </View>
      <View className="flex-1 items-center justify-center">
        <Typography variant="title" className="text-center">
          Your wardrobe is ready.
        </Typography>
        <Typography variant="subtitle" className="mt-2 text-center">
          {`Saved ${count(profile.styles.length, "style")}, ${count(profile.colors.length, "color")}, and ${count(profile.occasions.length, "occasion")}.`}
        </Typography>
      </View>
      <View className="pb-4">
        <Button
          label="Log out"
          variant="secondary"
          onPress={async () => {
            await signOut();
            router.replace("/");
          }}
        />
      </View>
    </Screen>
  );
}
