import { ActivityIndicator, Pressable, View } from "react-native";
import { Plus } from "lucide-react-native";

import colors from "@/colors";
import { Typography } from "@/design-system/components";

// Title, piece count, and the add button shared by Home and Closet.
export function WardrobeHeader({
  title,
  count,
  onAdd,
  busy,
}: {
  title: string;
  count: number;
  onAdd: () => void;
  busy: boolean;
}) {
  return (
    <View className="flex-row items-end justify-between pb-5 pt-2">
      <View className="flex-1">
        <Typography variant="title">{title}</Typography>
        <Typography variant="caption" className="mt-0.5">
          {`${count} ${count === 1 ? "piece" : "pieces"}`}
        </Typography>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add outfit from gallery"
        accessibilityState={{ disabled: busy, busy }}
        disabled={busy}
        onPress={onAdd}
        className="h-11 w-11 items-center justify-center rounded-full bg-primary"
      >
        {busy ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Plus size={22} color={colors.primaryForeground} strokeWidth={2} />
        )}
      </Pressable>
    </View>
  );
}
