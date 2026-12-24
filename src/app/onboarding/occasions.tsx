import { router } from "expo-router";
import { ScrollView, View } from "react-native";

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
  const { selections, toggle } = useOnboarding();

  return (
    <Screen>
      <OnboardingHeader
        step={3}
        total={3}
        onBack={() => router.back()}
        onSkip={() => router.replace("/home")}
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

      <View className="pb-4 pt-2">
        <Button
          label="Build my wardrobe"
          disabled={selections.occasions.length === 0}
          onPress={() => router.replace("/home")}
        />
      </View>
    </Screen>
  );
}
