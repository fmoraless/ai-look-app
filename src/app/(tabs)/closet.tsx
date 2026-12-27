import { View } from "react-native";

import { Screen, Typography } from "@/design-system/components";

// Second tab. Garments will be listed here once the closet is built.
export default function Closet() {
  return (
    <Screen>
      <View className="pb-5 pt-3">
        <Typography variant="title">My closet</Typography>
        <Typography variant="subtitle" className="mt-1">
          Your clothes will appear here.
        </Typography>
      </View>
    </Screen>
  );
}
