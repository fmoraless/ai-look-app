import { Image } from "expo-image";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";

import {
  Button,
  ColorSwatch,
  OnboardingHeader,
  Screen,
  Typography,
} from "@/design-system/components";
import { useOnboarding } from "@/onboarding/context";
import { fabrics, photos } from "@/onboarding/data";

export default function ColorsStep() {
  const { selections, toggle } = useOnboarding();

  return (
    <Screen>
      <OnboardingHeader
        step={2}
        total={3}
        onBack={() => router.back()}
        onSkip={() => router.push("/onboarding/occasions")}
      />
      <View className="pb-5 pt-3">
        <Typography variant="title">Pick your colors</Typography>
        <Typography variant="subtitle" className="mt-1">
          Which shades do you love wearing?
        </Typography>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-4"
      >
        <View className="h-[124px] overflow-hidden rounded-2xl bg-media">
          <Image
            source={photos.rack}
            contentFit="cover"
            accessibilityLabel="Clothes hanging on a rack"
            style={{ width: "100%", height: "100%" }}
          />
        </View>

        <View className="flex-row flex-wrap gap-y-4 pt-8">
          {fabrics.map(({ id, label, image }) => (
            <View key={id} className="w-1/3 items-center">
              <ColorSwatch
                showLabel
                label={label}
                image={image}
                selected={selections.colors.includes(id)}
                onPress={() => toggle("colors", id)}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View className="pb-4 pt-2">
        <Button
          label="Continue"
          disabled={selections.colors.length === 0}
          onPress={() => router.push("/onboarding/occasions")}
        />
      </View>
    </Screen>
  );
}
