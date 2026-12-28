import { FlatList, View, type ListRenderItem } from "react-native";
import type { ReactElement } from "react";

import { primaryImageUrl, type ClosetItem } from "@/closet/types";
import { ProductTile, Typography } from "@/design-system/components";

// Two-up grid of garments. The header and empty state scroll with the items.
export function ClosetGrid({
  items,
  header,
  footer,
  empty,
  scrollEnabled = true,
}: {
  items: ClosetItem[];
  header?: ReactElement;
  footer?: ReactElement;
  empty?: ReactElement;
  scrollEnabled?: boolean;
}) {
  const renderItem: ListRenderItem<ClosetItem> = ({ item }) => (
    <View className="mb-5 w-[48%]">
      <ProductTile
        image={{ uri: primaryImageUrl(item) ?? undefined }}
        label={`${item.name}${item.color ? `, ${item.color}` : ""}`}
      />
      <Typography className="mt-2 font-medium" numberOfLines={1}>
        {item.name}
      </Typography>
      <Typography variant="caption" numberOfLines={1}>
        {item.color}
      </Typography>
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      numColumns={2}
      columnWrapperStyle={{ justifyContent: "space-between" }}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      ListEmptyComponent={empty}
      scrollEnabled={scrollEnabled}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
    />
  );
}
