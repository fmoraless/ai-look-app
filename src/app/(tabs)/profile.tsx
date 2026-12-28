import { router } from "expo-router";
import { View } from "react-native";

import { useAuth } from "@/auth/context";
import {
  Button,
  Screen,
  Section,
  Typography,
} from "@/design-system/components";
import { fabrics, occasions, styles } from "@/onboarding/data";

type Option = { id: string; label: string };

// Saved preferences store option ids; show their labels instead.
function labelsFor(options: readonly Option[], ids: string[]) {
  if (ids.length === 0) return "None yet";
  return ids
    .map((id) => options.find((option) => option.id === id)?.label ?? id)
    .join(", ");
}

// Fourth tab. Account details, saved preferences, and sign-out.
export default function Profile() {
  const { user, profile, signOut } = useAuth();

  return (
    <Screen>
      <View className="pb-5 pt-3">
        <Typography variant="title">Profile</Typography>
        {user && (
          <Typography variant="subtitle" className="mt-1">
            {user.name ? `${user.name} · ${user.email}` : user.email}
          </Typography>
        )}
      </View>

      <View className="flex-1">
        <Section title="Style">
          <Typography>{labelsFor(styles, profile?.styles ?? [])}</Typography>
        </Section>
        <Section title="Colors">
          <Typography>{labelsFor(fabrics, profile?.colors ?? [])}</Typography>
        </Section>
        <Section title="Occasions">
          <Typography>
            {labelsFor(occasions, profile?.occasions ?? [])}
          </Typography>
        </Section>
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
