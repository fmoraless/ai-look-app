import { router } from "expo-router";
import { ScrollView, View } from "react-native";

import {
  Button,
  ImageChoiceCard,
  OnboardingHeader,
  Screen,
  Typography,
} from "@/design-system/components";
import { useOnboarding } from "@/onboarding/context";
import { styles } from "@/onboarding/data";

export default function StyleStep() {
  const { selections, toggle } = useOnboarding();

  return (
    <Screen>
      <OnboardingHeader
        step={1}
        total={3}
        onBack={() => router.back()}
        onSkip={() => router.push("/onboarding/colors")}
      />
      <View className="pb-5 pt-3">
        <Typography variant="title">What’s your style?</Typography>
        <Typography variant="subtitle" className="mt-1">
          Choose as many as you like.
        </Typography>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="flex-row flex-wrap justify-between gap-y-3 pb-4"
      >
        {styles.map(({ id, label, image }) => (
          <ImageChoiceCard
            key={id}
            className="w-[48%]"
            label={label}
            image={image}
            selected={selections.styles.includes(id)}
            onPress={() => toggle("styles", id)}
          />
        ))}
      </ScrollView>

      <View className="pb-4 pt-2">
        <Button
          label="Continue"
          disabled={selections.styles.length === 0}
          onPress={() => router.push("/onboarding/colors")}
        />
      </View>
    </Screen>
  );
}
