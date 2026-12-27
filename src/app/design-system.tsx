import {
  Bookmark,
  Camera,
  Ellipsis,
  Heart,
  House,
  Lock,
  Mail,
  Plus,
  Search,
  Share,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react-native";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Button,
  Chip,
  ColorSwatch,
  GarmentCard,
  ListRow,
  ProductTile,
  SearchField,
  Section,
  TabBar,
  TextField,
  Typography,
  type TabItem,
} from "@/design-system/components";
import colors from "@/colors";
import palette from "@/palette.json";

const products = [
  {
    name: "Blue sundress",
    image: require("@/assets/images/design-system/dress.png"),
  },
  {
    name: "Knit sweater",
    image: require("@/assets/images/design-system/sweater.png"),
  },
  {
    name: "White sneakers",
    image: require("@/assets/images/design-system/sneakers.png"),
  },
  {
    name: "Leather jacket",
    image: require("@/assets/images/design-system/jacket.png"),
  },
  {
    name: "Wide-leg jeans",
    image: require("@/assets/images/design-system/jeans.png"),
  },
  {
    name: "Shoulder bag",
    image: require("@/assets/images/design-system/bag.png"),
  },
];

const brandColors = [
  { name: "Violet", color: palette.violet },
  { name: "Lilac", color: palette.lilac },
  { name: "Ink", color: palette.ink },
  { name: "Slate", color: palette.slate },
  { name: "Line", color: palette.line },
  { name: "White", color: palette.white },
];

const swatches = [
  { name: "Cream", color: palette.cream },
  { name: "Brown", color: palette.brown },
  { name: "Denim", color: palette.denim },
  { name: "Sage", color: palette.sage },
];

const icons = [
  House,
  ShoppingBag,
  Shirt,
  Bookmark,
  Search,
  Plus,
  Heart,
  Camera,
  SlidersHorizontal,
  Share,
  Sparkles,
  Ellipsis,
];

type Tab = "home" | "closet" | "try-on" | "saved";
const tabs: readonly TabItem<Tab>[] = [
  { key: "home", label: "Home", icon: House },
  { key: "closet", label: "Closet", icon: ShoppingBag },
  { key: "try-on", label: "Try on", icon: Shirt },
  { key: "saved", label: "Saved", icon: Bookmark },
];

function TextFieldDemo() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <View className="gap-4">
      <TextField
        label="Email address"
        icon={Mail}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="you@example.com"
      />
      <TextField
        label="Password"
        icon={Lock}
        secure
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        hint="At least 8 characters"
      />
    </View>
  );
}

export default function Index() {
  const [category, setCategory] = useState("All");
  const [swatch, setSwatch] = useState("Denim");
  const [tab, setTab] = useState<Tab>("home");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [preview, setPreview] = useState("");
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function toggleSaved(name: string) {
    setSaved((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 36 }}
      >
        <View className="mx-auto w-full max-w-[680px]">
          <View className="flex-row items-center justify-between pb-7 pt-5">
            <Text className="font-bold text-[28px] italic tracking-[-1px] text-primary">
              Drape
            </Text>
            <Typography variant="caption">Design system</Typography>
          </View>

          <View className="pb-6">
            <Typography variant="title">A little more put together.</Typography>
            <Typography variant="body" className="mt-2 text-foreground-muted">
              A wardrobe of reusable pieces, made for getting dressed.
            </Typography>
          </View>

          <Section title="Color palette">
            <View className="flex-row flex-wrap justify-between">
              {brandColors.map(({ name, color }) => (
                <View key={name} className="mb-4 w-[31%]">
                  <View
                    className="h-[72px] rounded-2xl border border-border"
                    style={{ backgroundColor: color }}
                  />
                  <Typography className="mt-2 font-medium">{name}</Typography>
                  <Typography variant="caption">
                    {color.toUpperCase()}
                  </Typography>
                </View>
              ))}
            </View>
            <Typography variant="caption" className="mb-3 mt-2">
              Semantic roles
            </Typography>
            <View className="flex-row flex-wrap justify-between">
              {Object.entries(colors).map(([role, color]) => (
                <View key={role} className="mb-3 w-[48%] flex-row items-center">
                  <View
                    className="h-8 w-8 rounded-lg border border-border"
                    style={{ backgroundColor: color }}
                  />
                  <Typography variant="caption" className="ml-2 flex-1">
                    {role}
                  </Typography>
                </View>
              ))}
            </View>
          </Section>

          <Section title="Typography">
            <View className="gap-3">
              <View className="flex-row items-center justify-between">
                <Typography variant="title">My wardrobe</Typography>
                <Typography variant="caption">24 pt</Typography>
              </View>
              <View className="flex-row items-center justify-between">
                <Typography variant="heading">Sunday brunch</Typography>
                <Typography variant="caption">18 pt</Typography>
              </View>
              <View className="flex-row items-center justify-between">
                <Typography>Pick your favorite pieces.</Typography>
                <Typography variant="caption">15 pt</Typography>
              </View>
              <View className="flex-row items-center justify-between">
                <Typography variant="caption">86 pieces</Typography>
                <Typography variant="caption">13 pt</Typography>
              </View>
            </View>
          </Section>

          <Section title="Buttons">
            <View className="gap-3">
              <Button
                label="Create my closet"
                arrow
                onPress={() => setPreview("Button preview: create my closet")}
              />
              <Button
                label="Choose photos"
                variant="secondary"
                onPress={() => setPreview("Button preview: choose photos")}
              />
              <Button label="Continue" disabled />
              {!!preview && (
                <Typography variant="caption">{preview}</Typography>
              )}
            </View>
          </Section>

          <Section title="Text fields">
            <TextFieldDemo />
          </Section>

          <Section title="Selection">
            <View className="flex-row flex-wrap gap-3">
              {["All", "Tops", "Dresses"].map((label) => (
                <Chip
                  key={label}
                  label={label}
                  selected={category === label}
                  onPress={() => setCategory(label)}
                />
              ))}
            </View>
            <View className="my-5 flex-row flex-wrap gap-4">
              {swatches.map(({ name, color }) => (
                <ColorSwatch
                  key={name}
                  label={name}
                  color={color}
                  selected={swatch === name}
                  onPress={() => setSwatch(name)}
                />
              ))}
            </View>
            <SearchField
              placeholder="Search closet"
              accessibilityLabel="Search closet"
              value={search}
              onChangeText={setSearch}
            />
          </Section>

          <Section title="Garment cards">
            <View className="flex-row gap-3">
              {products.slice(3, 5).map((product) => (
                <GarmentCard
                  key={product.name}
                  {...product}
                  saved={saved.includes(product.name)}
                  onToggleSaved={() => toggleSaved(product.name)}
                />
              ))}
            </View>
          </Section>

          <Section title="Icons">
            <View className="flex-row flex-wrap">
              {icons.map((Icon, index) => (
                <View key={index} className="mb-3 w-1/6 items-center py-1">
                  <Icon size={23} color={colors.foreground} strokeWidth={1.7} />
                </View>
              ))}
            </View>
          </Section>

          <Section title="Tab bar">
            <TabBar items={tabs} selected={tab} onSelect={setTab} />
          </Section>

          <Section title="List rows">
            {[products[0], products[5]].map((product) => (
              <ListRow
                key={product.name}
                {...product}
                onPress={() => setPreview(`Row preview: ${product.name}`)}
              />
            ))}
            {preview.startsWith("Row preview:") && (
              <Typography variant="caption" className="mt-2">
                {preview}
              </Typography>
            )}
          </Section>

          <Section title="Product grid">
            {filteredProducts.length ? (
              <View className="flex-row flex-wrap gap-[2%]">
                {filteredProducts.map((product) => (
                  <View key={product.name} className="mb-[2%] w-[32%]">
                    <ProductTile image={product.image} label={product.name} />
                  </View>
                ))}
              </View>
            ) : (
              <Typography variant="caption">
                No pieces match your search.
              </Typography>
            )}
          </Section>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
