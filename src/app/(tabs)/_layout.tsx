import { Redirect, Tabs } from "expo-router";
import { House, Shirt, User, WandSparkles } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/auth/context";
import { TabBar, type TabItem } from "@/design-system/components";

type TabKey = "home" | "closet" | "try-on" | "profile";

const tabs: readonly TabItem<TabKey>[] = [
  { key: "home", label: "Home", icon: House },
  { key: "closet", label: "Closet", icon: Shirt },
  { key: "try-on", label: "Try on", icon: WandSparkles },
  { key: "profile", label: "Profile", icon: User },
];

// Everything under (tabs) needs a session. Signed-out users go back to the welcome screen.
export default function TabLayout() {
  const { status, profile } = useAuth();

  if (status === "loading") return null;
  if (status === "signedOut" || !profile) return <Redirect href="/" />;

  return (
    <Tabs
      // The design-system TabBar is the bottom navigation; Tabs only supplies the routes.
      tabBar={({ state, navigateToTab }) => (
        <SafeAreaView edges={["bottom"]} className="bg-background px-6 pb-2">
          <TabBar
            items={tabs}
            selected={state.routes[state.index].name as TabKey}
            onSelect={(key) => {
              const route = state.routes.find((item) => item.name === key);
              if (route) navigateToTab(route.key);
            }}
          />
        </SafeAreaView>
      )}
      screenOptions={{ headerShown: false }}
    >
      {tabs.map(({ key }) => (
        <Tabs.Screen key={key} name={key} />
      ))}
    </Tabs>
  );
}
