import { View } from "react-native";

import { Screen, Typography } from "@/design-system/components";

// Third tab. AI try-on looks will be generated from garments in the closet.
export default function TryOn() {
  return (
    <Screen>
      <View className="pb-5 pt-3">
        <Typography variant="title">Try on</Typography>
        <Typography variant="subtitle" className="mt-1">
          Build looks from the clothes you own.
        </Typography>
      </View>
    </Screen>
  );
}
