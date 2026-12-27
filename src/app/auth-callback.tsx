import { useEffect } from "react";
import { View } from "react-native";

import { Screen, Typography } from "@/design-system/components";

// Only the app's own return schemes are allowed (ailookapp://, or exp:// in Expo Go),
// so this page can't be used to redirect the token anywhere else.
const APP_SCHEME = /^(ailookapp|exp|exp\+[a-z0-9-]+):\/\//i;

// Web bridge for Google sign-in. CloudHike returns the browser here with the
// token in the fragment; this page hands it to the app's return URL (sent in the
// `app` query param by src/auth/client.ts), which closes the sign-in session.
export default function AuthCallback() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const app = new URLSearchParams(window.location.search).get("app") ?? "";
    if (!APP_SCHEME.test(app)) return;
    window.location.replace(`${app}${window.location.hash}`);
  }, []);

  return (
    <Screen>
      <View className="flex-1 items-center justify-center">
        <Typography variant="subtitle">Returning to Drape…</Typography>
      </View>
    </Screen>
  );
}
