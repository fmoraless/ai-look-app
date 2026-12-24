import { Image } from "expo-image";
import { router } from "expo-router";
import { View } from "react-native";

import {
  Button,
  Screen,
  Typography,
  Wordmark,
} from "@/design-system/components";
import { photos } from "@/onboarding/data";

export default function Welcome() {
  return (
    <Screen>
      <View className="items-center pb-5 pt-3">
        <Wordmark />
      </View>

      <View className="min-h-[200px] flex-1 overflow-hidden rounded-2xl bg-media">
        <Image
          source={photos.hero}
          contentFit="cover"
          contentPosition="top"
          accessibilityLabel="Two women wearing tailored looks"
          style={{ width: "100%", height: "100%" }}
        />
      </View>

      <View className="items-center pb-8 pt-8">
        <Typography variant="title" className="text-center font-medium">
          Your closet, styled by AI.
        </Typography>
        <Typography variant="subtitle" className="mt-2 text-center">
          Find new looks in clothes you own.
        </Typography>
      </View>

      <Button
        label="Get started"
        onPress={() => router.push("/onboarding/style")}
      />

      <View className="flex-row items-center justify-center pb-4 pt-4">
        <Typography variant="caption" className="text-foreground">
          Already a member?{" "}
        </Typography>
        <Typography
          variant="caption"
          accessibilityRole="link"
          className="font-medium text-primary"
        >
          Log in
        </Typography>
      </View>
    </Screen>
  );
}
