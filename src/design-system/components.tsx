import { Image, type ImageSource } from "expo-image";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Heart,
  Search,
  type LucideIcon,
} from "lucide-react-native";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type PressableProps,
  type TextInputProps,
  type TextProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import colors from "@/colors";

const textStyles = {
  title: "font-semibold text-[24px] leading-[31px] text-foreground",
  heading: "font-semibold text-[18px] leading-[25px] text-foreground",
  body: "font-inter text-[15px] leading-[22px] text-foreground",
  subtitle: "font-inter text-[15px] leading-[22px] text-foreground-muted",
  label: "font-inter text-[13px] leading-[19px] text-foreground",
  caption: "font-inter text-[13px] leading-[19px] text-foreground-muted",
} as const;

export function Typography({
  variant = "body",
  className = "",
  ...props
}: TextProps & { variant?: keyof typeof textStyles; className?: string }) {
  return <Text className={`${textStyles[variant]} ${className}`} {...props} />;
}

type ButtonProps = Omit<PressableProps, "children"> & {
  label: string;
  variant?: "primary" | "secondary";
  arrow?: boolean;
};

export function Button({
  label,
  variant = "primary",
  arrow = false,
  disabled,
  ...props
}: ButtonProps) {
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      className={`min-h-[48px] flex-row items-center justify-center rounded-xl border px-5 ${
        disabled
          ? "border-disabled bg-disabled"
          : primary
            ? "border-primary bg-primary"
            : "border-border bg-surface"
      }`}
      {...props}
    >
      <Typography
        className={`font-medium ${
          disabled
            ? "text-disabled-foreground"
            : primary
              ? "text-primary-foreground"
              : "text-foreground"
        }`}
      >
        {label}
      </Typography>
      {arrow && (
        <ArrowRight
          size={18}
          color={
            disabled
              ? colors.disabledForeground
              : primary
                ? colors.primaryForeground
                : colors.foreground
          }
          style={{ marginLeft: 9 }}
        />
      )}
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-[40px] min-w-[72px] items-center justify-center rounded-full border px-5 ${
        selected ? "border-primary bg-primary" : "border-border bg-surface"
      }`}
    >
      <Typography
        className={selected ? "text-primary-foreground" : "text-foreground"}
      >
        {label}
      </Typography>
    </Pressable>
  );
}

export function CheckBadge({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <View
      className={`items-center justify-center rounded-full border-2 border-surface bg-primary ${className}`}
      style={{ width: size, height: size }}
    >
      <Check
        size={size * 0.58}
        color={colors.primaryForeground}
        strokeWidth={2.5}
      />
    </View>
  );
}

export function ColorSwatch({
  label,
  color,
  image,
  selected,
  showLabel = false,
  onPress,
}: {
  label: string;
  /** Data color (garment color). Ignored when `image` is set. */
  color?: string;
  /** Fabric photo shown inside the circle. */
  image?: ImageSource;
  selected: boolean;
  showLabel?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="items-center"
    >
      <View
        className={`h-[76px] w-[76px] rounded-full border-2 p-[3px] ${
          selected ? "border-primary" : "border-transparent"
        }`}
      >
        <View
          className="flex-1 overflow-hidden rounded-full"
          style={color && !image ? { backgroundColor: color } : undefined}
        >
          {image && (
            <Image
              source={image}
              contentFit="cover"
              style={{ width: "100%", height: "100%" }}
            />
          )}
        </View>
        {selected && <CheckBadge className="absolute -right-1.5 -top-1.5" />}
      </View>
      {showLabel && (
        <Typography variant="label" className="mt-1.5">
          {label}
        </Typography>
      )}
    </Pressable>
  );
}

export function SearchField(props: TextInputProps) {
  return (
    <View className="min-h-[48px] flex-row items-center rounded-xl border border-border bg-surface px-4">
      <Search size={19} color={colors.foregroundMuted} strokeWidth={1.7} />
      <TextInput
        accessibilityLabel={props.accessibilityLabel ?? "Search"}
        placeholderTextColor={colors.foregroundMuted}
        className="ml-3 flex-1 py-3 font-inter text-[15px] text-foreground"
        {...props}
      />
    </View>
  );
}

export function GarmentCard({
  name,
  image,
  saved,
  onToggleSaved,
}: {
  name: string;
  image: ImageSource;
  saved: boolean;
  onToggleSaved: () => void;
}) {
  return (
    <View className="flex-1">
      <View className="relative aspect-square overflow-hidden rounded-2xl bg-media">
        <Image
          source={image}
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${saved ? "Remove" : "Save"} ${name}`}
          accessibilityState={{ selected: saved }}
          onPress={onToggleSaved}
          className="absolute right-1 top-1 h-11 w-11 items-center justify-center"
        >
          <Heart
            size={21}
            color={saved ? colors.primary : colors.foreground}
            fill={saved ? colors.primary : "transparent"}
            strokeWidth={1.7}
          />
        </Pressable>
      </View>
      <Typography className="mt-2" numberOfLines={1}>
        {name}
      </Typography>
    </View>
  );
}

export function ListRow({
  name,
  image,
  onPress,
}: {
  name: string;
  image: ImageSource;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress}
      className="min-h-[64px] flex-row items-center border-b border-divider py-2"
    >
      <Image
        source={image}
        contentFit="cover"
        style={{ width: 48, height: 48, borderRadius: 9 }}
      />
      <Typography className="ml-4 flex-1 font-medium">{name}</Typography>
      <ChevronRight size={19} color={colors.foreground} strokeWidth={1.7} />
    </Pressable>
  );
}

export function ProductTile({
  image,
  label,
}: {
  image: ImageSource;
  label: string;
}) {
  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      className="aspect-square flex-1 overflow-hidden rounded-2xl bg-media"
    >
      <Image
        source={image}
        contentFit="cover"
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
}

export type TabItem<T extends string> = {
  key: T;
  label: string;
  icon: LucideIcon;
};

export function TabBar<T extends string>({
  items,
  selected,
  onSelect,
}: {
  items: readonly TabItem<T>[];
  selected: T;
  onSelect: (key: T) => void;
}) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row rounded-2xl border border-border bg-surface p-1"
    >
      {items.map(({ key, label, icon: Icon }) => {
        const active = selected === key;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(key)}
            className="min-h-[52px] flex-1 items-center justify-center"
          >
            <Icon
              size={20}
              color={active ? colors.primary : colors.foreground}
              strokeWidth={1.7}
            />
            <Typography
              variant="caption"
              className={`mt-0.5 text-[11px] leading-[15px] ${active ? "font-medium text-primary" : "text-foreground"}`}
            >
              {label}
            </Typography>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View className="border-t border-divider py-6">
      <Typography variant="heading" className="mb-4">
        {title}
      </Typography>
      {children}
    </View>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Text
      className={`font-bold text-[28px] italic tracking-[-1px] text-primary ${className}`}
    >
      Drape
    </Text>
  );
}

export function Screen({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View
        className={`w-full max-w-[480px] flex-1 self-center px-6 ${className}`}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

export function ProgressSteps({
  total,
  current,
}: {
  total: number;
  current: number;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current} of ${total}`}
      className="flex-row gap-1.5"
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          className={`h-1 w-[50px] rounded-full ${
            index < current ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </View>
  );
}

export function OnboardingHeader({
  step,
  total,
  onBack,
  onSkip,
}: {
  step: number;
  total: number;
  onBack: () => void;
  onSkip: () => void;
}) {
  return (
    <View className="h-12 flex-row items-center">
      <View className="w-16 items-start">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          className="h-11 w-11 items-start justify-center"
        >
          <ChevronLeft size={24} color={colors.foreground} strokeWidth={1.7} />
        </Pressable>
      </View>
      <View className="flex-1 items-center">
        <ProgressSteps total={total} current={step} />
      </View>
      <View className="w-16 items-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip"
          onPress={onSkip}
          className="h-11 items-end justify-center"
        >
          <Typography variant="subtitle">Skip</Typography>
        </Pressable>
      </View>
    </View>
  );
}

export function ImageChoiceCard({
  label,
  image,
  selected,
  onPress,
  className = "",
}: {
  label: string;
  image: ImageSource;
  selected: boolean;
  onPress: () => void;
  className?: string;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={className}
    >
      <View className="aspect-[1.16] overflow-hidden rounded-2xl bg-media">
        <Image
          source={image}
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
        {selected && <CheckBadge className="absolute right-2 top-2" />}
      </View>
      <Typography variant="label" className="mt-1.5">
        {label}
      </Typography>
    </Pressable>
  );
}

export function ChoiceRow({
  label,
  image,
  selected,
  onPress,
  divider = true,
}: {
  label: string;
  image: ImageSource;
  selected: boolean;
  onPress: () => void;
  divider?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={`min-h-[72px] flex-row items-center py-2 ${
        divider ? "border-b border-divider" : ""
      }`}
    >
      <View className="h-14 w-[73px] overflow-hidden rounded-lg bg-media">
        <Image
          source={image}
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <Typography className="ml-4 flex-1">{label}</Typography>
      {selected ? (
        <CheckBadge size={26} />
      ) : (
        <View className="h-[26px] w-[26px] rounded-full border-[1.5px] border-border-strong" />
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  icon: Icon,
  secure = false,
  hint,
  ...props
}: TextInputProps & {
  label: string;
  icon: LucideIcon;
  /** Masks the value and shows a show/hide toggle. */
  secure?: boolean;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <View className="gap-1.5">
      <Typography variant="label" className="font-medium">
        {label}
      </Typography>
      <View className="min-h-[48px] flex-row items-center rounded-xl border border-border bg-surface px-4">
        <Icon size={19} color={colors.foregroundMuted} strokeWidth={1.7} />
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.foregroundMuted}
          secureTextEntry={secure && !visible}
          className="ml-3 flex-1 py-3 font-inter text-[15px] text-foreground"
          {...props}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            onPress={() => setVisible((current) => !current)}
            className="h-11 w-11 items-center justify-center"
          >
            {visible ? (
              <EyeOff
                size={19}
                color={colors.foregroundMuted}
                strokeWidth={1.7}
              />
            ) : (
              <Eye size={19} color={colors.foregroundMuted} strokeWidth={1.7} />
            )}
          </Pressable>
        )}
      </View>
      {hint && <Typography variant="caption">{hint}</Typography>}
    </View>
  );
}
