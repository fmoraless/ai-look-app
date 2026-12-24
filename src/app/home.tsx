import { router } from "expo-router";
import { View } from "react-native";

import {
  Button,
  Screen,
  Typography,
  Wordmark,
} from "@/design-system/components";
import { useOnboarding } from "@/onboarding/context";

function count(value: number, noun: string) {
  return `${value} ${noun}${value === 1 ? "" : "s"}`;
}

// Destination for the end of onboarding until the wardrobe screens exist.
export default function Home() {
  const { selections, reset } = useOnboarding();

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
          {`Saved ${count(selections.styles.length, "style")}, ${count(selections.colors.length, "color")}, and ${count(selections.occasions.length, "occasion")}.`}
        </Typography>
      </View>
      <View className="pb-4">
        <Button
          label="Start over"
          variant="secondary"
          onPress={() => {
            reset();
            router.replace("/");
          }}
        />
      </View>
    </Screen>
  );
}
